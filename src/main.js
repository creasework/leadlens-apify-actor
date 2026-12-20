import { Actor, log } from 'apify';

const BASE_URL = 'https://leadlens.creasework.com';
const UPGRADE_STARTER = `${BASE_URL}/buy/instant?pack=starter_monthly&ref=apify`;
const UPGRADE_PRO = `${BASE_URL}/buy/instant?pack=pro_monthly&ref=apify`;

async function mintFreeKey() {
  const res = await fetch(`${BASE_URL}/v1/keys/free`, {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch {}
  if (!res.ok || !data || !(data.api_key || data.key)) {
    throw new Error(`Could not mint free LeadLens key (HTTP ${res.status}): ${text.slice(0, 200)} | Starter €39/mo: ${UPGRADE_STARTER}`);
  }
  return data.api_key || data.key;
}

async function safeChargeDomainEnriched(usingOwnKey) {
  if (usingOwnKey) return;
  try {
    await Actor.charge({ eventName: 'domain_enriched', count: 1 });
  } catch (err) {
    // Gracefully skip if Pay-Per-Event pricing is not yet enabled on the Actor.
    log.debug(`Actor.charge skipped: ${err && err.message ? err.message : String(err)}`);
  }
}

await Actor.init();
let didFail = false;

try {
  const input = (await Actor.getInput()) || {};
  const rawDomains = Array.isArray(input.domains) ? input.domains : [];
  const domains = [...new Set(rawDomains.map(d => String(d || '').trim()).filter(Boolean))].slice(0, 100);

  if (!domains.length) {
    throw new Error('Input "domains" must be a non-empty array of company domains or URLs (e.g. ["stripe.com"]).');
  }

  let apiKey = typeof input.apiKey === 'string' ? input.apiKey.trim() : '';
  const usingOwnKey = Boolean(apiKey);
  if (!apiKey) {
    log.info('No apiKey provided — minting a free LeadLens key (25 domains/mo)...');
    apiKey = await mintFreeKey();
  }

  let okCount = 0;
  let failCount = 0;

  for (const domain of domains) {
    log.info(`Enriching ${domain} ...`);
    const res = await fetch(`${BASE_URL}/v1/enrich`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ domain }),
      signal: AbortSignal.timeout(30000),
    });

    const text = await res.text();
    let data = null;
    try { data = JSON.parse(text); } catch {}

    if (res.status === 402 || res.status === 429) {
      const msg = (data && (data.error || data.message)) || text.slice(0, 200);
      log.warning(`Quota reached on ${domain} (HTTP ${res.status}): ${msg}. Upgrade: ${UPGRADE_PRO}`);
      await Actor.pushData({ domain, ok: false, status: res.status, error: msg, upgrade_url: UPGRADE_PRO });
      failCount++;
      if (res.status === 402) break;
      continue;
    }

    if (!res.ok || !data || data.ok === false || data.error) {
      const msg = (data && (data.error || data.message)) || `HTTP ${res.status}: ${text.slice(0, 200)}`;
      log.warning(`Failed to enrich ${domain}: ${msg}`);
      await Actor.pushData({ domain, ok: false, status: res.status, error: msg });
      failCount++;
      continue;
    }

    const company = data.company || {};
    const emailInfra = data.email_infra || {};
    const techStack = Array.isArray(data.tech_stack) ? data.tech_stack : [];
    const signals = data.signals || {};

    await Actor.pushData({
      domain: company.domain || data.domain || domain,
      ok: true,
      company_name: company.name || null,
      tagline: company.tagline || null,
      description: company.description || null,
      logo_url: company.logo_url || null,
      lang: company.lang || null,
      tech_stack: techStack,
      tech_stack_count: techStack.length,
      email_provider: emailInfra.provider || null,
      has_spf: Boolean(emailInfra.has_spf),
      has_dmarc: Boolean(emailInfra.has_dmarc),
      mx_hosts: emailInfra.mx_hosts || [],
      key_pages: data.key_pages || {},
      socials: data.socials || {},
      public_emails: Array.isArray(data.public_emails) ? data.public_emails : [],
      has_pricing_page: Boolean(signals.has_pricing_page),
      is_hiring: Boolean(signals.is_hiring),
      uses_stripe: Boolean(signals.uses_stripe),
      is_b2b_saas_likely: Boolean(signals.is_b2b_saas_likely),
      response_ms: signals.response_ms ?? null,
    });

    await safeChargeDomainEnriched(usingOwnKey);
    okCount++;
  }

  log.info(`Done: ${okCount} enriched, ${failCount} failed.`);
  if (okCount === 0 && failCount > 0) {
    throw new Error(`All ${failCount} domain enrichment request(s) failed.`);
  }
} catch (err) {
  didFail = true;
  const msg = err && err.message ? err.message : String(err);
  log.error(msg);
  await Actor.fail(msg);
} finally {
  if (!didFail) await Actor.exit();
}
