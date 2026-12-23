# LeadLens — B2B Company & Domain Enrichment (Tech Stack + Email Infra)

Enrich up to **100 company domains per run** with structured B2B intelligence — **zero third-party LLM/AI API calls**, processed deterministically on Creasework's dedicated server (OVHcloud Canada).

Operated by **Creasework** (`hello@creasework.com`).

## What You Get Per Domain
- **Company Metadata:** Name, tagline, description, logo URL, OG image, theme color, language
- **40+ Tech Stack Signals:** `Stripe`, `Paddle`, `Shopify`, `Webflow`, `Next.js`, `React`, `Cloudflare`, `Vercel`, `HubSpot`, `Intercom`, `Zendesk`, `Segment`, `PostHog`, `Sentry`, `Auth0`, `Clerk`, `Supabase`, and more
- **Email Infrastructure & DNS:** Provider (`Google Workspace`, `Microsoft 365`, `Proton Mail`, `OVHcloud`, `Zoho`, `Fastmail`, `Cloudflare`), `SPF`, `DMARC`, `MX` hosts
- **Key Pages:** `pricing`, `careers`, `docs`, `blog`, `contact`, `about`, `security`, `changelog`, `terms`, `privacy`
- **Social Links:** Official `linkedin`, `x`, `github`, `youtube`, `discord`, `instagram`
- **GDPR-Clean Role Emails Only:** Only generic company addresses explicitly published on the site (`hello@`, `sales@`, `support@`, `contact@`, `info@`, `press@`, `security@`, `partners@`, `billing@` — personal names filtered out)
- **Buying Signals:** `has_pricing_page`, `is_hiring`, `uses_stripe`, `is_b2b_saas_likely`, `response_ms`

## Example Input

```json
{
  "domains": ["stripe.com", "linear.app", "posthog.com"]
}
```

## Pricing & Direct Recurring Plans (Zero Apify Compute Overhead)

Leave `apiKey` empty to auto-mint a **free key (25 domains/mo, no signup)**, or connect a direct LeadLens plan for predictable flat monthly volume (save **2 months on annual**), **Batch API + CSV export**, and **4-tool remote MCP access**:

| Plan | Monthly *(FOUNDING20 × 3 mo)* | Annual *(2 mo free)* | Included / mo |
| :--- | ---: | ---: | :--- |
| **Free** | €0 | €0 | **25 domains** (no signup) |
| **Solo** | **€7.20/mo** *(reg. €9)* | €90/yr | **500 domains** |
| **Starter** | **€31.20/mo** *(reg. €39)* | €390/yr | **2,500 domains** |
| **Pro** *(Most Popular)* | **€79.20/mo** *(reg. €99)* | €990/yr | **10,000 domains** + Batch API & CSV export |
| **Agency** | **€199.20/mo** *(reg. €249)* | €2,490/yr | **40,000 domains** + Batch API & CSV export |

- **Solo (`€7.20/mo`, reg. €9):** https://leadlens.creasework.com/pricing?ref=apify
- **Pro (`€79.20/mo`, reg. €99):** https://leadlens.creasework.com/pricing?ref=apify
- **Starter (`€31.20/mo`, reg. €39):** https://leadlens.creasework.com/pricing?ref=apify
- **Compare plans & live 5-second demo:** https://leadlens.creasework.com/pricing
- **CLI:** [`creasework/leadlens-cli`](https://github.com/creasework/leadlens-cli) · **MCP Server:** https://leadlens.creasework.com/mcp-server
- **Support:** `hello@creasework.com`

> **Founding Member rate:** 20% off first 3 months auto-applied at checkout via `FOUNDING20`.
