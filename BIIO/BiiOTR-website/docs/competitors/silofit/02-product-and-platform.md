# Product and Platform

## Product Architecture

Silofit operated a **dual-app ecosystem** plus web properties:

| Product | Audience | Purpose |
| --- | --- | --- |
| **Silofit** | Gym-goers / consumers | Book private Silo spaces by the hour; unlock via PIN; browse equipment |
| **Silofit Pro** | Personal trainers | Profile, scheduling, client management, early booking access, business tools |
| **silofit.com** | Marketing / acquisition | Explain value prop, drive app downloads, list locations |
| **pro.silofit.com** | Trainer acquisition | Silofit Pro subscription pitch, trainer success onboarding |

## Consumer App — Core Flow

1. **Discover** — View locations, equipment, and amenities before booking
2. **Book** — Select location, date, time, and duration (hourly)
3. **Unlock** — Receive unique PIN/access code prior to session
4. **Train** — Private space for solo workout, friends, or trainer session

### Consumer Value Props (from marketing)

- Total privacy — space reserved exclusively for booker
- No memberships or hidden fees
- Pay only for time needed
- First session free (promotional)
- View equipment before booking

## Trainer App (Silofit Pro) — Core Flow

1. Create business profile
2. Connect with clients
3. Manage schedule and reservations
4. Book Silo time (with early-access priority for Pro subscribers)
5. Set own session pricing; keep profits
6. Sell exercise and nutrition plans (marketplace phase)

### Silofit Pro Subscription Benefits

- **Exclusive early access** — Book best times/locations before regular users
- **Dedicated trainer success team** — Onboarding support
- **Premium private training environment** — Train clients in equipped Silos
- **Revenue control** — Set prices; run couple/group sessions to multiply revenue

*(Specific subscription pricing tiers were on pro.silofit.com but dollar amounts were not captured in available sources.)*

## Marketplace Features (Later Phase)

Evolved from space rental into a **two-sided fitness marketplace**:

| Side | Capabilities |
| --- | --- |
| Clients | Book spaces, trainers, and classes; purchase workout programs |
| Trainers | Acquire customers, manage schedules, sell plans, earn platform revenue |

### "Request to Train" Feature

| Aspect | Detail |
| --- | --- |
| Problem | Gym-goers struggle to find trainers; trainers poor at self-marketing; online booking feels uncertain |
| Flow | Client sends request → Trainer gets push + email → Accept/decline |
| Impact | 5% of all bookings; ~$18K/year per location |
| Design challenges | Tri-party booking, complex states, dual-app UX, payments |

### Design Learnings (from Rosell)

- Richer trainer profiles could increase bookings and acceptance rates
- Earlier trainer introduction in booking flow might improve engagement
- Better feature showcasing needed for discovery

## Access System

| Attribute | Detail |
| --- | --- |
| Staffing | **Unstaffed** locations |
| Entry method | PIN code sent before booking |
| Hardware | Digital lock / keypad at Silo entrance |
| Implication | Full reliance on app + access code reliability |

## Physical Product — "Silos"

| Attribute | Detail |
| --- | --- |
| Size | ~54 m² (580 sq ft) per early Silo |
| Build | Company converted and outfitted spaces in-house |
| Source spaces | Small unused office spaces |
| Privacy | Single-occupancy / single-booking per time slot |

### Typical Equipment

- Echo bike
- Rower
- Squat rack
- Cable machine
- Dumbbells, kettlebells, medicine balls
- TRX

## Platforms

- iOS (native)
- Android (native)
- Web (marketing + pro portal)

## Design Team Evolution

| Phase | Design leadership |
| --- | --- |
| Launch | Johan Rosell — sole product designer |
| Scale | Rosell as Head of Product Design; team of 2 designers |

## Technical Notes (from third-party data)

RocketReach listed technologies including JavaScript, HTML, PHP, and 35+ more (exact stack unverified).

## App Store Caveat

Current App Store / Google Play listings for **"Silo-Fit"** (`com.trainerize.silofit`, Silo-Fit LLC) are **not** the original Silofit consumer app. That is a separate Trainerize-based coaching product. Original Silofit app listings may be removed or inactive post-shutdown.
