# Designit: free organic SEO, AEO & GEO execution report
**Date:** 2026-12-01  
**Primary market:** United States, English. Existing first-party table below contains all countries; the US slice is called out separately.  
**Data:** Connected Google Search Console and GA4, public competitor pages, existing GitHub/Vercel infrastructure. **Paid SEO tool spend:** $0.

## Executive finding
- Designit has technical SEO gates, relevant commercial service pages, and original interactive tools. The strongest near-term opportunity is to make those tools more diagnostic, connect them naturally to paid services, and use GSC to choose refinements.
- The latest completed GSC 28-day range is **2026-11-01–2026-11-28**. GSC average position is not a fixed spot ranking. Query impressions can be tiny and may vary significantly.
- The US query slice separately showed **42** impressions for "saas onboarding checklist" (average position 85.1), **22** for "ux audit checklist" (88.4), **15** for "saas onboarding ux" (43.8), **12** for "saas ux audit" (28.8), and **7** for "fix saas onboarding drop offs ux" (10.6). All recorded zero clicks in that 28-day slice. Do not interpret this as a forecast.
- GA4 organic landing page report (Nov 3–Nov 30) reported **7 organic sessions across five visible landing-page rows**, with **0 key events**. This is too small a sample to infer a true conversion-rate trend; proper lead key-event registration remains an external GA4-admin dependency.
- The OpenSEO AI tracker has 20 configured prompts but no completed paid runs. **Actual AI mention/citation rate is unmeasured.** Existing GitHub CSV is a measurement questionnaire, not AI evidence.

## Top 20 first-party observed keyword opportunities (all countries)
The following are the most useful observed queries from the queried rows given relevance, impressions and whether position is within exploratory reach. This is not an exhaustive keyword universe, absolute ranking or paid difficulty ranking.

| First-party query | Impressions | Clicks | Avg. position | Observed page |
|---|---:|---:|---:|---|
| saas ux audit | 28 | 0 | 25.3 | /blog/ux-audit-checklist/ |
| cro tactics for b2b saas enterprise | 22 | 0 | 10.2 | /blog/cro-strategies-for-b2b-saas-india/ |
| saas ui/ux design services | 7 | 0 | 21.1 | /blog/b2b-saas-ui-ux-design-services-india/ |
| b2b saas ui ux designer | 6 | 0 | 13.2 | /blog/b2b-saas-ui-ux-design-services-india/ |
| best cro testing software for a saas site | 10 | 0 | 28.0 | /blog/cro-strategies-for-b2b-saas-india/ |
| cro for saas | 10 | 0 | 25.6 | /blog/cro-strategies-for-b2b-saas-india/ |
| fix saas onboarding drop offs ux | 10 | 0 | 9.0 | /blog/saas-onboarding-ux-best-practices-india/ |
| best ux redesign agency in india for b2b saas platforms? | 5 | 0 | 6.6 | /blog/b2b-saas-ui-ux-design-services-india/ |
| cro saas | 9 | 0 | 21.1 | /blog/cro-strategies-for-b2b-saas-india/ |
| kyc onboarding drop-off rates | 8 | 0 | 19.0 | /blog/fintech-onboarding-kyc-ux-india/ |
| saas cro | 8 | 0 | 23.8 | /blog/cro-strategies-for-b2b-saas-india/ |
| saas cro audit | 4 | 0 | 22.3 | /blog/cro-strategies-for-b2b-saas-india/ |
| ux audit checkliste | 4 | 0 | 24.5 | /blog/ux-audit-checklist/ |
| which cro tools are best for b2b saas websites? | 6 | 0 | 20.0 | /blog/cro-strategies-for-b2b-saas-india/ |
| best branding agencies in india for b2b tech companies | 46 | 0 | 2.5 | /services/branding/ |
| b2b saas conversion rate optimisation | 5 | 0 | 25.2 | /blog/cro-strategies-for-b2b-saas-india/ |
| cro for saas startups | 5 | 0 | 14.8 | /blog/cro-strategies-for-b2b-saas-india/ |
| ux audit checklist | 29 | 0 | 83.8 | /resources/ux-audit-checklist/ |
| saas onboarding checklist | 81 | 0 | 81.4 | /resources/saas-onboarding-friction-checklist/ |
| ui ux design services for saas | 2 | 0 | 14.5 | /blog/b2b-saas-ui-ux-design-services-india/ |

## What is being implemented in this release
1. **25-check SaaS onboarding tool:** Added a first-value-led diagnostic method (define activation, instrument journey, test the earliest drop-off), a clear example, and contextual links to the UX audit and SaaS design service pages.
2. **48-check UX audit tool:** Added a transparent evidence-to-priority methodology, validation guidance and a link to the onboarding resource for SaaS-specific friction.
3. **120 keyword opportunities:** Versioned in `seo-research/keyword-opportunities-2026-12.csv`, with 21 exact first-party GSC matches and 99 **unvalidated hypotheses**. Missing volume and rankings are left empty. No keyword stuffing or new doorway pages.
4. **50 AI buyer prompts:** Versioned in `seo-research/ai-buyer-prompts-2026-12.csv`; each marked **NOT_SAMPLED**, without fabricated citations.
5. **10 competitor pages and free earned-media targets:** Versioned in `seo-research/competitor-evidence-and-earned-media-2026-12.md`. Public URL evidence only, no unsourced ranking claims.
6. **Existing weekly automation revised:** Strict $0 tools, only first-party GSC/GA4 and public research; no paid OpenSEO checks or duplicates. Runs Mondays 9 AM Asia/Kolkata.

## Technical SEO audit status and backlog
| Finding | Priority | Evidence | Action |
|---|---|---|---|
| Sitemap lastmod/URL consistency | Complete | GitHub strict CI and Vercel live from prior PR #10 | Retain passing strict check |
| Structured data / internal links | Complete with ongoing monitoring | CI checks pass; existing scripts/validate-site.mjs | Don't duplicate existing workflow |
| 25-check onboarding content lacks explicit diagnostic method | Addressed by this PR | Existing page's 25 self-assessment questions and GSC US onboarding queries | Insert evidence-led troubleshooting section |
| UX audit scorecard ranking explanation | Addressed by this PR | Existing 48-check tool, GSC user experience audit queries | Clarify evidence, prioritization and validation |
| Data for lead and meeting conversions | External dependency | GA4 key-events Admin report has no generate_lead/booking_confirmed | Authorized GA4 admin must register and verify actual events |
| Incomplete audit sampling | Research backlog | Prior OpenSEO technical audit covered only 50 pages | Free Lighthouse sampling and GitHub CI on priority URLs |
| AI answer citations | Unmeasured | No completed tracker runs, credits unavailable | Use permitted manual samples and Bing Webmaster AI Performance where verified connected |
| Competitor rank order for 20 queries | Unmeasured | Public competitor URLs, not region/device-consistent results | Sample exact query/location in public SERPs and record date; do not invent ranks |

## AEO and GEO: evidence-led answer strategy
- Question: **How do you diagnose SaaS onboarding drop-off?** Answer on /resources/saas-onboarding-friction-checklist/: first define a meaningful activation event; instrument the steps to first value; isolate the earliest drop-off and evaluate consented session evidence before changing the flow.
- Question: **Which UX audit issues should be fixed first?** Answer on /resources/ux-audit-checklist/: rank issues by core-task obstruction, user harm and business risk; capture evidence; validate the smallest fix using a meaningful outcome.
- Question: **Can we improve SaaS UX without a complete redesign?** Existing /services/saas-product-design/ and /services/ux-audit/ explain fixed-scope audits and focused surfaces; link them through contextual resource answers, not repetitive calls to action.
- Factual business identity: maintain accurate Designit/Designit Studio identity and distinctions from the unrelated larger Designit entity. Do not invent clients, results or reviews.
- No unique AI schema, llms.txt or FAQ trick is represented as a ranking guarantee. Use Google's published Search Central AI features guidance.

## Five original content/resource directions (NOT published in this release)
1. Enterprise dashboard tasks and role-based decision matrix (original observable task examples).
2. Design system governance scorecard: missing component states, ownership and engineering adoption.
3. AI product trust and recovery checklist with approval and human override examples.
4. Fintech/KYC evidence-based onboarding friction explainer grounded in public requirements and examples.
5. SaaS product-design partner evaluation worksheet: research, handoff, risk, accessibility and acceptance criteria.

Prefer one deeply useful and validated asset over scaled templated content.

## Free earned-media and community distribution
Potential platforms: Clutch, GoodFirms, DesignRush, Behance, Product Hunt, GitHub, Medium, Indie Hackers, Reddit, Hacker News. These are **candidates only**; verify current placement rules, whether profile already exists, relevance and free eligibility. No link submission, spam or outreach has been sent.

## AI sampling plan / limitations
- 50 exact prompts are available in a research CSV, grouped by discovery, problems, comparison, evaluation and buying.
- If a genuinely connected free AI search interface or Bing Webmaster AI Performance is available, manually record answer date, engine, region, whether Designit is mentioned, cited source URL, and competitor mentions.
- Report denominators per engine and sampled prompt; never claim global AI share of voice from a small manual sample. Until then, **UNMEASURED**.

## Seven / thirty / ninety day plan
**7 days:** Monitor this resource improvement once merged; verify page status, Search Console query/page mapping, one US competitor SERP sample per commercial cluster, and GA4 admin event-registration dependency.

**30 days:** Refresh one service page based on post-release GSC evidence; enrich a real case study with approved process/outcome proof; publish one original resource if clearly distinct; validate qualified conversions.

**90 days:** Build contextual case-study/industry cross-links, track which US clusters produce qualified conversations, assess editorial backlinks, and focus on services that actually generate leads.

## Release acceptance criteria
- Only feature-branch work can be called implemented before merging.
- Verify GitHub CI internal-link/JSON-LD/strict sitemap gates, Vercel preview deployment, source canonicals and on-page readability.
- After merge, verify production commit and live resource pages.
- Report query ranking changes only after later completed GSC periods, noting lag and small sample size.

## Source and competitor references
- Google AI guidance: https://developers.google.com/search/docs/appearance/ai-features
- Bing AI Performance: https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c
- Competitor URL evidence and limitations: see `seo-research/competitor-evidence-and-earned-media-2026-12.md`.
- Google query/page and GA4 figures from Designit's connected first-party OpenSEO project as accessed Dec 1, 2026.
