# BhangariGo (ভাঙারিগো) – Doorstep Scrap Collection Platform for Bangladesh

> **Hackathon Track**: ClimateSphere AI → **Circular Future** (Circular-Economy & Recycling Optimization)  
> **Interface**: Bilingual (বাংলা / English Toggle), Mobile-First & Desktop Optimized, Full-Stack Next.js 16 + Tailwind CSS v4 + Prisma + SQLite  
> **Core Mission**: Connect urban households with verified, brand-uniformed field collectors ("feriwalas") at fair published rates with digital scale weighing and transparent US EPA WARM carbon accounting.

---

## 1. The Problems Being Solved

1. **For Field Collectors (Feriwalas)**:
   - Traditional scrap collectors wander streets aimlessly for hours shouting "ভাঙারি নেবেন", not knowing which homes have scrap.
   - Gated residential areas and modern apartment buildings often bar unknown collectors from entering.
   - Unpredictable volumes waste fuel, physical labor, and vehicle capacity.

2. **For Urban Households**:
   - Households have no trusted benchmark for scrap prices and fear being cheated by uncalibrated manual scales.
   - People often mix high-value paper with broken glass or dirty plastics, ruining recyclability.
   - Busy working families are rarely home during random street-hawker rounds.

3. **For Recycling Companies**:
   - Lack of route density causes inefficient dispatches and excessive transport emissions.
   - No structured digital paper trail exists for secondary market pricing and municipal compliance.

---

## 2. Core Ethical Principles (Absolute Rules)

1. **Zero Price/Weight Fabrication by AI**:
   - The Gemini AI vision classifier inspects **Category, Condition (Quality Grade A/B/C), Mixing Mistakes, and Hazards ONLY**.
   - The AI response schema contains **NO price and NO weight fields**. Any price-like or weight-like output is strictly discarded.
2. **Deterministic Admin-Managed Rates**:
   - Prices come **ONLY** from the company admin's published rate table (`Tk/kg` by category and grade).
   - Field collectors **CAN NEVER** edit prices.
3. **Weight Exclusively from Digital Scales**:
   - The household's bag selection or kg entry is treated as an **ESTIMATE** to show an estimated price range (min–max).
   - Final payment is calculated **exclusively from the collector's digital-scale reading at the door**.
4. **Brand-Colored Uniform & Unique Code Verification**:
   - Every collector is issued a brand-colored reflective uniform (`Brand Emerald Green`, `Fleet Teal Reflective`, or `High-Vis Safety Amber`) printed with a unique uniform code (e.g., `BG-UNI-001`) and verifiable public QR code (`/verify/BG-UNI-001`) so households and apartment security guards can visually verify identity before opening the door.
5. **Neighbor Bundling to Prevent Empty Trips**:
   - Dispatches trigger only when neighboring households reach a collective threshold (e.g., 3 stops or 50 kg).
6. **Rate Versioning & Immutability**:
   - Every published rate set receives an immutable version number (e.g., Version 1).
   - Confirmed bookings lock the published rate version so price fluctuations never retroactively affect customers.
7. **Transparent Carbon Accounting**:
   - Avoided greenhouse gas emissions are calculated using published **US EPA WARM (Waste Reduction Model)** factors and explicitly labeled as **approximate estimates**.

---

## 3. Repository Structure

```text
bhangarigo/
├── data/
│   ├── config.json            # Vehicle capacities, bundling thresholds, size bands
│   └── price_sources.json     # 10 categories, researched Dhaka price ranges, EPA WARM factors
├── docs/
│   ├── ASSUMPTIONS.md         # Multipliers, vehicle sizing logic, thresholds, EPA citations
│   ├── PRICE_SOURCES.md       # Provenance, dates, confidence levels, URLs (BanglaBin, Bhangari.com)
│   └── PRICE_GAPS.md          # Gaps, single-source categories, and admin guidelines
├── prisma/
│   ├── schema.prisma          # SQLite schema (Users, Collectors + Uniforms, Rates, Pickups, Dispatches, Buildings)
│   └── seed.ts                # Realistic seed script (10 scrap categories, 6 hazards, demo bookings)
├── src/
│   ├── app/
│   │   ├── household/         # Multi-step booking, neighbor bundling, building groups, receipts
│   │   ├── collector/         # Route map, doorstep weighing with OTP, day summary, Brand Uniform & ID Card
│   │   ├── admin/             # Rate table governance, fleet sizing, dispatches, collector uniform assignment
│   │   ├── verify/[id]/       # Public QR & Brand Uniform verification page
│   │   ├── about/             # Methodology, price research sources, disclosures
│   │   ├── api/               # 19 type-safe Next.js API endpoints
│   │   ├── layout.tsx         # Bilingual Noto Sans Bengali font, Dark/Light mode, global Footer
│   │   └── page.tsx           # Landing page with live rates and circular impact counter
│   ├── components/            # Navbar, Footer, UniformBadgePreview, MapComponent, ReceiptView, ImpactCounter
│   ├── hooks/                 # useTranslation hook
│   └── lib/                   # Pricing math, routing (2-opt), vehicle sizing, bundling, uniform presets
└── __tests__/                 # Vitest unit test suite (25 tests covering all core modules)
```

---

## 4. Researched Market Scrap Rates (Dhaka Basis, 2024–2025)

| Category | Bangla | Market Reference Range | Company Seeded Rate | Confidence | Verified Sources |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Newspaper** | সংবাদপত্র | ৳২৫ – ৳৪০ / কেজি | ৳৩০ / কেজি | High | BanglaBin, Bhangari.com |
| **Notebooks / Paper** | খাতা / অফিস কাগজ | ৳১৪ – ৳২৫ / কেজি | ৳১৮ / কেজি | High | BanglaBin, TBS News |
| **Cardboard / Carton** | কার্ডবোর্ড / কার্টুন | ৳৮ – ৳১৫ / কেজি | ৳১০ / কেজি | High | BanglaBin, Bhangari.com |
| **PET Plastic Bottles** | প্লাস্টিক বোতল (PET) | ৳১৫ – ৳৪০ / কেজি | ৳২৫ / কেজি | Medium | Bhangari.com, BanglaBin |
| **Hard Plastic (HDPE)** | শক্ত প্লাস্টিক | ৳১০ – ৳২২ / কেজি | ৳১৫ / কেজি | Medium | BanglaBin, ResearchGate |
| **Glass Bottles** | কাঁচের বোতল (Cullet) | ৳৩ – ৳১০ / কেজি | ৳৫ / কেজি | Medium | Bhangari.com |
| **Iron / Steel** | লোহা / স্টিল | ৳৩০ – ৳৫৫ / কেজি | ৳৩৮ / কেজি | High | BanglaBin, Bhangari.com |
| **Aluminium** | অ্যালুমিনিয়াম | ৳১৮০ – ৳২৫০ / কেজি | ৳২০০ / কেজি | High | BanglaBin, Bhangari.com |
| **Copper / Brass** | তামা / পিতল | ৳৫০০ – ৳১২০০ / কেজি | ৳৬০০ / কেজি | Medium | BanglaBin, Bhangari.com |
| **Tin / Sheet Metal** | টিন | ৳২৫ – ৳৩০ / কেজি | ৳২৭ / কেজি | Medium | BanglaBin |

### Quality Grade Multipliers
- **Grade A (পরিষ্কার ও শুকনো)**: `1.00×` base rate
- **Grade B (মোটামুটি)**: `0.85×` base rate
- **Grade C (ভেজা / নোংরা / ক্ষতিগ্রস্ত)**: `0.65×` base rate

---

## 5. How to Run Locally

### Prerequisites
- Node.js 18+
- npm / npx

### Setup & Run
```bash
# 1. Navigate to the BhangariGo app directory
cd bhangarigo

# 2. Install dependencies
npm install --legacy-peer-deps

# 3. Copy environment template (optional: add GEMINI_API_KEY, otherwise fallback classifier runs)
cp .env.example .env

# 4. Generate Prisma client, push SQLite schema, and seed demo data
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts

# 5. Run unit tests (25 tests)
npx vitest run

# 6. Start development server
npm run dev
```

Open **`http://localhost:3000`** in your browser.

---

## 6. Pre-Configured Demo Accounts

Use the **Role Switcher** pill in the top navbar (or inside the mobile menu), or log in with Demo OTP `1234`:

| Role | Name | Phone Number | Uniform & ID | Description |
| :--- | :--- | :---: | :---: | :--- |
| **Household** | Sadia Begum (সাদিয়া বেগম) | `01911000001` | — | Books pickups, views estimated ranges, invites neighbors |
| **Collector** | Karim Mia (করিম মিয়া) | `01711000001` | `BG-COL-001` / `BG-UNI-001` (Emerald Green) | Official collector, enters digital scale weights with OTP |
| **Admin** | Anisur Rahman (অ্যাডমিন) | `01800000000` | — | Controls rate tables, fleet dispatch, uniform assignment, audit log |

---

## 7. Interactive 7-Step Guided Demo Tour

Click **Demo Tour** in the top navbar to walk through:
1. **Admin Price Management (`/admin/prices`)** — Market reference ranges, draft/publish >30% safety checks, 1-click audit rollback.
2. **Household Scrap Photo Inspection (`/household/new-pickup`)** — Gemini AI classification for categories, quality grades, and hazards.
3. **Neighbor Bundling & Apartment Groups (`/household/invite`, `/household/building`)** — Collective zone thresholds & shareable QR.
4. **Dynamic Vehicle Sizing & 2-Opt Routing (`/admin/dispatch`)** — Automated fleet sizing & OpenStreetMap dispatch route.
5. **Brand-Colored Uniform & Doorstep Verification (`/collector/id-card`, `/verify/BG-UNI-001`)** — Visual dress color + unique code + QR badge check.
6. **Doorstep Digital Scale Weighing (`/collector/stop/[id]`)** — 6-digit OTP verification, digital scale entry, immutable rate payout.
7. **Digital Receipt & Carbon Impact (`/household/bookings/[id]`, `/`)** — Locked rate receipt & US EPA WARM avoided CO₂e accounting.
