# Product and Platform

## Product Architecture

| Product | Audience | Purpose |
| --- | --- | --- |
| **ClassPass app** (iOS/Android) | Members / consumers | Discover, book, review classes & wellness appointments |
| **ClassPass web** | Members | Same booking experience |
| **Partner Dashboard** | Studios, gyms, spas | Manage listings, availability, earnings, reporting |
| **Corporate wellness portal** | Employers | Employee ClassPass benefits |
| **Mindbody integration** | Mindbody customers | Deep booking sync, guarantee program, bi-weekly payouts |

**App Store ID:** 912947244 (`ClassPass: Fitness, Spa, Salon`)  
**Developer:** ClassPass, LLC / ClassPass Technologies

---

## Member-Side Product

### Credit System

- Members buy **monthly plans** allocating a fixed number of **credits**
- Each class/appointment costs a variable number of credits
- Credit cost depends on: demand, time of day, location, class type, studio popularity
- Unused credits **roll over** up to next month's plan limit

### Booking Flow

1. Search/filter by activity, location, time, reservation type
2. View studio profile, reviews, ratings, amenities
3. Book instantly (no separate studio account)
4. Attend class or appointment
5. Rate and review

### Member Segments (Per ClassPass Data)

| Trait | Description |
| --- | --- |
| Age | Typically 25–45 |
| Behavior | Variety-seekers; multi-studio rotation |
| Price sensitivity | Higher than direct members |
| Loyalty | Low brand loyalty; platform loyalty |
| Discovery | 72% wouldn't have found go-to studio without ClassPass |

### Trial Experience

- Free trial with credits for new users
- **First Class Free** at partner studios (fitness — required partner policy)
- Strict eligibility; fraud detection (ML, 48x faster as of May 2025)
- Reactivation trials: 1-year gap required for repeat free class at same venue

### Cancellation (Member)

- **$15 cancellation fee** if cancel within 12 hours of class (cited in business analyses)
- Policies vary by market and plan type

### Additional Member Features

- Friend invites and rewards
- Social graph (connect with friends on ClassPass)
- Achievement badges
- Favorites/bookmarks
- Travel booking in any ClassPass city
- HSA/FSA payment for membership (US)
- Virtual / on-demand content (historical; hybrid post-COVID)

---

## Partner-Side Product

### Partner Dashboard

| Capability | Detail |
| --- | --- |
| Profile management | Photos, descriptions, amenities |
| Schedule sync | 100+ booking system integrations |
| Availability control | Which classes listed; min spots for ClassPass |
| Rate floor setting | Confidential minimum per reservation |
| SmartTools config | SmartSpot + SmartRate |
| Earnings | Real-time reservation tracking |
| Payout reports | Monthly via Tipalti (bi-weekly NYC / Mindbody) |
| Fraud reporting | Flag suspected trial abuse |
| Franchise royalties | Auto-tracking for multi-location brands |

### SmartTools

#### SmartSpot (Inventory Management)

- ML predicts which class spots won't fill via direct bookings
- Only lists **excess capacity** on ClassPass
- High-demand classes (e.g., 6am sellouts) → **no ClassPass spots**
- Low-fill classes (e.g., 11am, 3/10 booked) → opens remaining spots
- Spots on ClassPass remain bookable by direct clients
- Trial users only get excess inventory spots

#### SmartRate (Revenue Optimization)

- Dynamically adjusts **credit cost** of listings (not partner payout below floor)
- Factors: popularity, time to class, booking patterns, seasonal trends
- Partner always receives ≥ **confidential rate floor**
- 2024 US data: ~20% higher payouts, 2x new visitors, ~14% higher fill vs non-SmartRate partners

**Together:** SmartSpot decides *which* spots to list; SmartRate optimizes *credit pricing* to maximize partner revenue above floor.

### Partner Controls

Partners voluntarily choose:

- Which classes to list
- Minimum spots available to ClassPass per class
- Minimum rate per spot (floor)
- Can adjust over time
- 90-day opt-out window; ~96% retention for partners earning >$50/mo

### Policies

| Policy | Detail |
| --- | --- |
| Late cancel payout | ClassPass matches partner policy up to 12 hours |
| One Spot, One Payment | No double pay if spot rebooked after late cancel |
| Marketing restrictions | Cannot specifically target ClassPass users with convert offers |
| Email list | Studios may ask CP users to join general email list |
| First Class Free | Mandatory for fitness partners |

### Mindbody Guarantee

Mindbody customers joining ClassPass: if no incremental revenue in 90 days, Mindbody pays **2x lost revenue**. 99%+ achieved positive incremental revenue (Dec 2024–Dec 2025).

---

## Integrations

- **100+ booking systems** globally
- **Mindbody / Booker** — primary integrated stack (same parent)
- **Tipalti** — partner payouts
- **Zapier** and marketing tools (via Mindbody ecosystem)

---

## Categories on Platform

| Category | Examples |
| --- | --- |
| Fitness classes | Yoga, Pilates, HIIT, boxing, cycling, barre, strength |
| Gym visits | Open gym access at partner facilities |
| Wellness | Massage, acupuncture |
| Beauty | Manicures, salon services |
| Virtual | On-demand / livestream (post-COVID hybrid) |

---

## Technology Signals

- Dynamic credit pricing engine (SmartRate)
- ML inventory prediction (SmartSpot)
- Real-time reservation and payout tracking
- Fraud detection for trial abuse
- Multi-language, multi-currency, multi-market ops
- Firebase / modern mobile stack (consumer app)

---

## What ClassPass Does NOT Provide

- Physical space ownership or rental infrastructure
- Trainer programming / coaching SaaS (that's Everfit/Trainerize)
- Direct trainer-first cube booking
- Guaranteed conversion of discovery users to direct members
- Public display of partner pricing (credits obfuscate rates)
