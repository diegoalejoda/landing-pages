# Sources

All URLs consulted during research compilation (May 2026).

## Primary Sources

| Source | URL | Notes |
| --- | --- | --- |
| How we compare | https://everfit.io/how-we-compare/ | Primary trigger; feature matrix vs TrueCoach, Trainerize, MyPTHub |
| Homepage | https://everfit.io/ | Product pillars, 210K coaches claim, marketplace |
| Pricing | https://everfit.io/pricing/ | Plans; partial fetch (dynamic pricing in HTML) |
| Training | https://everfit.io/training/ | Workout builder features |
| Automation | https://everfit.io/automation/ | Autoflow, group coaching |
| Task & Habit | https://everfit.io/task-habit/ | Habit coaching module |
| Marketplace | https://everfit.io/pro | Coach acquisition / lead gen |

## App Store Listings

| Source | URL | Notes |
| --- | --- | --- |
| Everfit (client) — iOS | https://apps.apple.com/us/app/everfit-train-smart/id1438926364 | Everfit Technologies Inc. |
| Everfit (client) — Android | https://play.google.com/store/apps/details?id=com.everfit | Everfit Technologies Inc. |
| Everfit for Coach — iOS | https://apps.apple.com/us/app/everfit-for-coach/id1485827117 | Coach portal app |
| Everfit for Coach — Android | https://play.google.com/store/apps/details?id=com.everfit.coach | Coach portal app |

## Company & Funding

| Source | URL | Notes |
| --- | --- | --- |
| Tracxn profile | https://tracxn.com/d/companies/everfit/__idftRdaUj0OXG0CqJ3yW2Iw4lMPL9f2AkrcDYiO5GfA | $900K seed, founders, 2017 |
| The Company Check | https://www.thecompanycheck.com/company/b/everfit/yb2w7parlg6zrpq9m | Funding, HQ |
| BizProfile (CA filing) | https://www.bizprofile.net/ca/san-francisco/everfit-technologies-inc | CEO Jonathan Wang, entity details |
| CB Insights financials | https://www.cbinsights.com/company/everfit/financials | Convertible note Oct 2019 |

## Third-Party Comparisons

| Source | URL | Notes |
| --- | --- | --- |
| FitBudd — Everfit vs Trainerize vs TrueCoach | https://www.fitbudd.com/insights/everfit-vs-trainerize-vs-truecoach | Pricing, feature gaps, true cost |
| Gymkee — TrueCoach vs Everfit | https://gymkee.com/yo/compare/truecoach-vs-everfit/ | Add-on cost breakdown |
| Trainerize blog — vs Everfit | https://www.trainerize.com/blog/trainerize-vs-everfit-personal-trainers/ | Plan tiers, add-on comparison |
| Assistant Coach — hidden fees | https://assistantcoach.fit/blog/hidden-fees-fitness-coaching-software/ | True cost analysis |
| SaaS Battle — Trainerize vs Everfit | https://trysaasbattle.com/everfit-vs-trainerize/ | Feature table (quality varies) |

## Everfit Content / Blog

| Source | URL | Notes |
| --- | --- | --- |
| In-person to remote transition | https://blog.everfit.io/4-steps-to-transition-your-in-person-clients-to-remote-training | Hybrid coaching |
| On-demand training webinar | https://everfit.io/webinar/webinar-everfit-on-demand-training-solutions/ | Hybrid model positioning |
| Marketplace webinar | https://everfit.io/webinar/everfit-marketplace-build-a-coaching-brand/ | US/UK/AU beta |

## Help Center (Referenced from Comparison Page)

| Topic | URL |
| --- | --- |
| On-demand training | https://help.everfit.io/en/collections/2571710-on-demand-training-features |
| Forums & leaderboards | https://help.everfit.io/en/collections/2724256-forums-and-leaderboards |
| Payment packages | https://help.everfit.io/en/collections/3210719-payment-packages |
| Forms & questionnaires | https://help.everfit.io/en/articles/6633667-how-to-create-forms-questionnaires |
| White label | https://help.everfit.io/en/collections/3154659-white-label-solution |

## Retrieval Notes

- `everfit.io/pricing/` fetch timed out once; pricing extracted via curl + HTML parse and third-party sources.
- Comparison matrix parsed from page HTML (competitor-list columns: truecoach, trainerize, mypthub).
- Pro tier client-count pricing loaded dynamically; approximate tiers captured from page source strings.
- Toronto "Everfit" (2023) is a different unfunded entity — excluded from this research.

## Research Method

1. Fetched how-we-compare and homepage
2. Parsed HTML for feature matrix vs named competitors
3. Cross-referenced pricing via pricing page HTML + independent comparison articles
4. Mapped product modules from feature subpages (training, automation, task-habit)
5. Documented Biio relevance as software-layer competitor distinct from Silofit
