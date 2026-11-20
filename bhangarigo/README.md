# BhangariGo (ভাঙারিগো) – Doorstep Scrap Collection Platform for Bangladesh

> **Hackathon Track**: ClimateSphere AI → **Circular Future** (Circular-Economy & Recycling Optimization)  
> **Interface**: Bilingual (বাংলা Default / English Toggle), Mobile-First, Full-Stack Next.js 16 + Prisma + SQLite  
> **Core Mission**: Connect households with verified field collectors ("feriwalas") at fair, published rates with digital scale weighing and transparent carbon accounting.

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
   - The Gemini AI vision classifier inspects **Category, Condition (Quality Grade A/B/C), and Hazards ONLY**.
   - The AI response schema contains **NO price and NO weight fields**. Any price-like or weight-like output is strictly discarded.
2. **Deterministic Admin-Managed Rates**:
   - Prices come **ONLY** from the company owner/admin's published rate table ($Tk/kg$ by category and grade).
   - Field collectors **CAN NEVER** edit prices.
3. **Weight Exclusively from Digital Scales**:
   - The household's bag selection or kg entry is treated as an **ESTIMATE** to show an estimated price range (min–max).
   - Final payment is calculated **exclusively from the collector's digital-scale reading at the door**.
4. **Neighbor Bundling to Prevent Empty Trips**:
   - Dispatches trigger only when neighboring households reach a collective threshold (e.g. 3 stops or 50 kg).
5. **Rate Versioning & Immutability**:
   - Every published rate set receives an immutable version number (e.g. Version 1).
   - Confirmed bookings lock the published rate version so price fluctuations never retroactively affect customers.
6. **Transparent Carbon Accounting**:
   - Avoided greenhouse gas emissions are calculated using published **US EPA WARM (Waste Reduction Model)** factors and explicitly labeled as **approximate estimates**.

---

## 3. Technology Stack & Architecture

```
bhangarigo/
├── data/
│   ├── config.json            # Vehicle capacities, bundling thresholds, size bands
│   └── price_sources.json     # 10 categories, researched Dhaka price ranges, EPA WARM factors
├── docs/
│   ├── ASSUMPTIONS.md         # Multipliers, vehicle sizing logic, thresholds, EPA citations
│   ├── PRICE_SOURCES.md       # Provenance, dates, confidence levels, URLs (BanglaBin, Bhangari.com)
│   └── PRICE_GAPS.md          # Gaps, single-source categories, and admin guidelines
├── prisma/
│   ├── schema.prisma          # SQLite schema (Users, Rates, Pickups, Dispatches, Buildings)
│   └── seed.ts                # Realistic seed script (10 scrap categories, 6 hazards, demo bookings)
├── src/
│   ├── app/
│   │   ├── (pages)/
│   │   │   ├── household/     # Multi-step booking, bundling, building group, receipt view
│   │   │   ├── collector/     # Route map, doorstep weighing with OTP, day summary, ID card
│   │   │   ├── admin/         # Rate table management, fleet sizing, dispatches, collectors
│   │   │   ├── verify/[id]/   # Public QR collector verification page
│   │   │   └── about/         # Methodology, price research sources, disclosures
│   │   ├── api/               # 19 type-safe Next.js API endpoints
│   │   ├── layout.tsx         # Bilingual Noto Sans Bengali font + Dark mode
│   │   └── page.tsx           # Mobile-first landing page with live rates and impact counter
│   ├── components/            # Navbar, MapComponent (Leaflet), ReceiptView, ImpactCounter
│   ├── hooks/                 # useTranslation hook
│   └── lib/                   # Pricing math, routing algorithms, vehicle sizing, bundling logic
└── __tests__/                 # Vitest unit test suite (25 tests covering all core modules)
```

---

## 4. Researched Market Scrap Rates (Dhaka Basis, 2024–2025)

| Category | Bangla | Market Reference Range | Company Seeded Rate | Confidence | Verified Sources |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Newspaper** | সংবাদপত্র | ৳২৫ – ৳৪০ / কেজি | ৳৩০ / কেজি | High | BanglaBin, Bhangari.com |
| **Notebooks / Paper** | খাতা / অফিস কাগজ | ৳১৪ – ৳২৫ / কেজি | ৳১৮ / কেজি | High | BanglaBin, TBS News |
| **Cardboard / Carton**| কার্ডবোর্ড / কার্টুন | ৳৮ – ৳১৫ / কেজি | ৳১০ / কেজি | High | BanglaBin, Bhangari.com |
| **PET Plastic Bottles**| প্লাস্টিক বোতল (PET) | ৳১৫ – ৳৪০ / কেজি | ৳২৫ / কেজি | Medium | Bhangari.com, BanglaBin |
| **Hard Plastic (HDPE)**| শক্ত প্লাস্টিক | ৳১০ – ৳২২ / কেজি | ৳১৫ / কেজি | Medium | BanglaBin, ResearchGate |
| **Glass Bottles** | কাঁচের বোতল (Cullet) | ৳৩ – ৳১০ / কেজি | ৳৫ / কেজি | Medium | Bhangari.com |
| **Iron / Steel** | লোহা / স্টিল | ৳৩০ – ৳৫৫ / কেজি | ৳৩৮ / কেজি | High | BanglaBin, Bhangari.com |
| **Aluminium** | অ্যালুমিনিয়াম | ৳১৮০ – ৳২৫০ / কেজি | ৳২০০ / কেজি | High | BanglaBin, Bhangari.com |
| **Copper / Brass** | তামা / পিতল | ৳৫০০ – ৳১২০০ / কেজি | ৳৬০০ / কেজি | Medium | BanglaBin, Bhangari.com |
| **Tin / Sheet Metal** | টিন | ৳২৫ – ৳৩০ / কেজি | ৳২৭ / কেজি | Medium | BanglaBin |

### Quality Grade Multipliers
- **Grade A (পরিষ্কার ও শুকনো)**: $1.00\times$ base rate
- **Grade B (মোটামুটি)**: $0.85\times$ base rate
- **Grade C (ভেজা / নোংরা / ক্ষতিগ্রস্ত)**: $0.65\times$ base rate

---

## 5. How to Run Locally

### Prerequisites
- Node.js 18+ (tested on Node v20/v26)
- npm or npx

### Setup & Run
```bash
# 1. Navigate to project directory
cd bhangarigo

# 2. Install dependencies (if not already installed)
npm install --legacy-peer-deps

# 3. Synchronize database and seed demo data
npx prisma db push
npx tsx prisma/seed.ts

# 4. Run the Vitest unit test suite (25 tests)
npm test

# 5. Build and launch the production application
npm run build
npm start
```
Open **`http://localhost:3000`** in your browser.

---

## 6. Pre-Configured Demo Accounts

Use the **Role Switcher** pill in the top navbar or log in directly with these demo phone numbers (Demo OTP: `1234`):

| Role | Name | Phone Number | Description |
| :--- | :--- | :---: | :--- |
| **Household** | Sadia Begum (সাদিয়া বেগম) | `01911000001` | Books pickups, views estimated price ranges, invites neighbors |
| **Collector** | Karim Mia (করিম মিয়া) | `01711000001` | Official collector (BG-COL-001), enters scale weights with OTP |
| **Admin** | Anisur Rahman (অ্যাডমিন) | `01800000000` | Managing Director, controls rate tables, fleet dispatch, audit log |

---

## 7. Interactive Guided Demo Tour (Video Recording Flow)

Click the **"ভিডিও ডেমো ট্যুর" (Guided Tour)** button in the top navbar to walk through the 7 core steps:

1. **Step 1: Admin Price Management (`/admin/prices`)**  
   Review market reference ranges, adjust rates (e.g. bulk +5%), view the draft/publish safety check (>30% warnings), and explore the 1-click audit rollback.
2. **Step 2: Household Scrap Photo Inspection (`/household/new-pickup`)**  
   Upload a scrap photo. Gemini AI identifies categories, grades, and hazards (sharp glass). User adjusts categories and selects size bands.
3. **Step 3: Neighbor Bundling & Collective Threshold (`/household/invite`)**  
   View real-time neighborhood progress ("2 of 3 neighbors booked"), shareable QR code, and apartment building group coordination.
4. **Step 4: Dynamic Vehicle Sizing (`/admin/dispatch`)**  
   See the automated vehicle selection decision ("12 stops, ~260 kg → Small Pickup") and view the 2-opt optimized route on OpenStreetMap.
5. **Step 5: Doorstep Digital Scale Weighing (`/collector/stop/[id]`)**  
   Collector verifies customer's 6-digit OTP, enters physical scale weights, sees immutable calculated prices, and rejects hazardous items with a reason.
6. **Step 6: Digital Receipt (`/household/bookings/[id]`)**  
   Review the final collection receipt showing exact scale weights, locked Rate Version 1, and total payout.
7. **Step 7: Circular Environmental Impact (`/admin` & `/`)**  
   View the animated carbon accounting counter tracking total kg recycled and avoided GHG emissions using US EPA WARM factors.

---

## 8. Known Limitations to Mention in Demo Video

When recording your video, highlight these real-world constraints to demonstrate technical honesty:
1. **Placeholder Vehicle Capacities**: Vehicle limits (Rickshaw Van: 150 kg, Pickup: 500 kg, Covered Van: 1500 kg) are demo placeholders; in commercial deployment, fleet managers configure exact gross vehicle weight ratings (GVWR).
2. **EPA WARM vs Local Emission Factors**: Carbon savings use US EPA WARM lifecycle factors because Bangladesh currently lacks a localized empirical waste lifecycle inventory.
3. **Glass Bottle Recycling Models**: Intact reusable bottles are traded per piece (৳10–50) in wholesale markets, whereas broken glass (cullet) is weighed by kg (~৳5/kg). Both models are supported.
