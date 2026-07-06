# Biio Business Knowledge Base

This folder is the working knowledge base for the Biio business model, operating model, product strategy, and eventual software implementation.

The purpose is to keep business context separate from implementation decisions. Before building software, each document should make the assumptions, open questions, risks, and validated decisions explicit.

## Documentation Map

| File | Purpose |
| --- | --- |
| [00-source-brief.md](./00-source-brief.md) | Captures the original business brief translated into structured English. |
| [01-business-model.md](./01-business-model.md) | Defines the business model, value proposition, customers, and revenue logic. |
| [02-stakeholders-and-personas.md](./02-stakeholders-and-personas.md) | Defines trainers, students, clubs, admins, and other participants. |
| [03-revenue-and-pricing.md](./03-revenue-and-pricing.md) | Tracks rental pricing, membership fees, monetization options, and unit economics. |
| [04-operating-model.md](./04-operating-model.md) | Documents how the physical service should run: access, cleaning, support, damage, cancellations, and disputes. |
| [05-product-scope-and-mvp.md](./05-product-scope-and-mvp.md) | Defines what the platform should and should not include in the MVP. |
| [06-user-workflows.md](./06-user-workflows.md) | Documents trainer, student, and admin flows from registration to booking and class confirmation. |
| [07-risks-and-assumptions.md](./07-risks-and-assumptions.md) | Tracks business, operational, legal, financial, and technical risks. |
| [08-open-questions.md](./08-open-questions.md) | Central list of questions to answer before product planning and implementation. |
| [09-validation-plan.md](./09-validation-plan.md) | Defines experiments to validate demand, pricing, operations, and software needs. |
| [10-software-implementation-context.md](./10-software-implementation-context.md) | Stores technical context once the business model has been clarified enough to plan software. |
| [11-decision-log.md](./11-decision-log.md) | Records business and product decisions with dates and rationale. |
| [12-glossary.md](./12-glossary.md) | Defines shared terms such as cube, trainer, student, class, booking, and storefront. |
| [13-trainer-conduct-and-reviews.md](./13-trainer-conduct-and-reviews.md) | Defines trainer account flags, booking restrictions, expulsion reasons, fault levels, and student reviews. |
| [14-mvp-prototype-functionality-spec.md](./14-mvp-prototype-functionality-spec.md) | Converts documented business rules into a first-pass functional prototype specification. |

## Current Working Principle

Biio should not be treated first as a generic class marketplace. Based on the current brief, the core business is a **trainer-first rental infrastructure business** that monetizes equipped training spaces called cubes. The marketplace layer exists to help trainers monetize their bookings and help students discover classes.

## Documentation Rules

- Keep known facts separate from assumptions.
- Mark unresolved items as open questions instead of hiding uncertainty.
- Do not define software features before the business rule is clear.
- Record major decisions in the decision log.
- Update the MVP scope only after the underlying business model has been clarified.
