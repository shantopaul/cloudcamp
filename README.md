# HotZone BD – Early-Growth & Disaster-Risk Advisor for Middle-Class Property Buyers in Bangladesh

> **Hackathon Track**: FinSphere AI → **WealthPilot** (AI & Data Advisory for Everyday Savers)  
> **Coverage**: 100% of Bangladesh at Upazila Level (507 Upazilas, 64 Districts, 8 Divisions)  
> **Interface**: Bilingual (বাংলা Default / English Toggle), Mobile-First, 100% Static Web Architecture  

---

## 1. Overview & Problem Statement
For millions of middle-class Bangladeshis, buying a plot of land, a flat, or building a home represents the single largest financial commitment of their lifetime—often consuming decades of hard-earned savings.

However, buyers face two catastrophic blindspots:
1. **Entering Too Late**: Buying in mature, saturated metropolitan cores (like Dhanmondi, Gulshan, or Mirpur) where land prices have already peaked and growth is minimal.
2. **Environmental Blindness**: Buying cheap land in speculative peri-urban or riverine frontiers without realizing the plot is subject to severe **monsoon flood inundation**, active **riverbank erosion** (along the Padma, Jamuna, or Meghna), high **seismic ground acceleration (BNBC Zone 4)**, or coastal **cyclone storm surges**.

**HotZone BD** solves this problem by fusing ground-truth census data, high-resolution gridded population projections, and official national disaster hazard databases into an accessible, bilingual advisory platform.

---

## 2. Core Ethical Principles (Data Integrity & Honesty)
1. **Zero Price Fabrication**: Because Bangladesh has no open, authenticated land-transaction price registry, we **never show fabricated per-katha or per-sqft currency numbers**.
2. **Scenario Forecast Bands**: We project expected **relative price pressure percent change** (Low / Base / High) over **3, 5, 10, and 20-year horizons**, expressed in **inflation-adjusted real terms** (constant purchasing power).
3. **Transparent Uncertainty**: Every forecast displays a confidence label (**High / Medium / Low**) driven by validation error against the **BBS 2022 Census**.
4. **No Site Scraping**: We do not scrape property listing portals (avoiding Terms-of-Service and data manipulation risks).
5. **No AI Hallucinations**: All explanations and factor contributions are generated deterministically from underlying numerical features—never free-form ungrounded LLM text.
6. **Prominent Legal & Financial Disclaimers**: Every forecast is explicitly labeled: *"Scenario estimate from population, growth and risk signals – not a guaranteed prediction or financial advice."*

---

## 3. Architecture & Data Sources

```
hotzone-bd/
├── data/
│   ├── assumptions.json       # Deterministic weights, coefficients & thresholds
│   ├── metrics.json           # Precomputed metrics, sparklines, forecasts (507 upazilas)
│   └── upazilas.geojson       # Simplified vector boundaries (< 2.3 MB)
├── docs/
│   ├── DATA_SOURCES.md        # Authoritative provenance, licenses, resolution, limits
│   └── DATA_QUALITY.md        # Division-level BBS Census 2022 cross-validation
├── pipeline/
│   ├── raw/                   # Downloaded raw GeoTIFFs, shapefiles, census CSVs
│   ├── download_raw_data.py   # Automated data downloader & extractor
│   ├── scoring_model.py       # Pure mathematical scoring & forecast functions
│   ├── test_scoring.py        # Monotonicity & boundary unit tests
│   └── process_pipeline.py    # Offline zonal statistics & GeoJSON generator
└── web/
    ├── src/
    │   ├── components/        # Navbar, UpazilaCard, MapView, CompareView, Checklist, etc.
    │   ├── translations.ts    # Comprehensive Bengali & English localization
    │   ├── types.ts           # TypeScript interfaces & types
    │   └── utils.ts           # Colorblind palettes, formatting, Bengali numerals
    └── dist/                  # Static production build (deployable anywhere)
```

### Verified Authoritative Data Sources
| Signal | Dataset Source | Year / Coverage | Spatial Resolution |
| :--- | :--- | :--- | :--- |
| **Boundaries** | UN OCHA / BBS COD-AB Bangladesh | 2022–2023 | 507 Upazilas / Thanas |
| **Census Baseline** | BBS Population & Housing Census | 2011 & 2022 | Upazila Counts & Ratios |
| **Gridded Growth** | WorldPop Constrained (R2025A) | 2015–2030 (Annual) | 1 km (30 arc-sec) & 100 m |
| **Flood Hazard** | SPARRSO & BARC National Hazard Risk | Multi-year RS | 4,440 Polygons, 9 Classes |
| **Earthquake** | Bangladesh National Building Code (BNBC) | 2020 Standard | 4 Seismic Zones (0.12g–0.36g) |
| **River Erosion** | BBS Multi-Year Survey & SPARRSO | 2008–2011, RS | Padma, Jamuna, Meghna Channels |
| **Cyclone & Surge**| HeiGIT & HOT Risk Assessment Indicators | 2021–2023 | Coastal Exposure (Cat 1–3) |
| **Civic Amenities** | BBS District Statistics & OpenStreetMap | 2011–2022 | Growth Centres, Hat-Bazars |

---

## 4. Scoring & Forecast Mathematical Model

### A. Combined Disaster Risk Score ($0 - 100$)
$$Risk_{combined} = 0.50 \cdot \max(F, EQ, C, E) + 0.50 \cdot (0.30 F + 0.25 EQ + 0.25 C + 0.20 E)$$
*The 50% max-hazard dominance term guarantees that catastrophic single-hazard exposure (such as 90% river erosion or severe flood) cannot be masked by low vulnerability in other hazards.*

### B. Growth Momentum Score ($0 - 100$)
$$Momentum = \text{clamp}\left( \text{PercentileRank}(CAGR_{10yr}) + 300 \cdot \text{Accel} - 0.20 \cdot \max(0, \text{Maturity} - 50), 0, 100 \right)$$
*Where $\text{Accel} = CAGR_{2020-2025} - CAGR_{2015-2020}$.*

### C. Goal Match Score ($0 - 100$)
- **Live There (বাসস্থান)**:
  $$Match_{Live} = 0.40 \cdot (100 - Risk) + 0.35 \cdot \text{Amenities} + 0.25 \cdot Momentum$$
- **Invest (বিনিয়োগ)**:
  $$Match_{Invest} = 0.55 \cdot Momentum + 0.20 \cdot \text{Accel}_{norm} + 0.15 \cdot (100 - Risk) + 0.10 \cdot \text{Amenities}$$

### D. Relative Price Pressure Forecast (Real Terms)
$$r_{base} = r_0 + k_{mom} \left(\frac{Momentum - 50}{50}\right) + k_{acc} \cdot \text{Accel} - k_{mat} \left(\frac{\text{Maturity} - 50}{50}\right) - k_{risk} \left(\frac{\max(0, Risk - 25)}{50}\right)$$
- **Cumulative $T$-Year Forecast**: $(1 + r_{eff})^T - 1$, with mean-reversion shrinkage applied at $T=10$ (15%) and $T=20$ (35%).
- **Uncertainty Band Spread**: $\text{Spread}(T) = \text{SpreadFactor} \cdot \sqrt{T} \cdot \text{ConfidencePenalty}$
  - High Confidence: $1.0\times$
  - Medium Confidence: $1.4\times$
  - Low Confidence: $2.0\times$

---

## 5. How to Run & Verify

### Step 1: Run the Unit Tests
Validates mathematical integrity, boundary clamps, and monotonic behavior:
```bash
python -m unittest pipeline/test_scoring.py
```
*(All 8 tests verify: more risk → lower base; more acceleration → higher base; lower confidence → wider uncertainty band).*

### Step 2: (Optional) Re-Run Data Pipeline
To refresh the raw datasets and recompute all zonal statistics:
```bash
python pipeline/download_raw_data.py
python pipeline/process_pipeline.py
```

### Step 3: Run Frontend Locally
```bash
cd web
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

To produce an optimized production build:
```bash
npm run build
```

---

## 6. Key Demo Video Talking Points (Known Limitations to Mention)
When recording the hackathon demo video, mention these points to highlight your technical honesty and domain depth:
1. **Why No Land Prices**: Explain that Bangladesh lacks an open land-sale price registry and declared deed prices are distorted by tax rates. Point out HotZone BD's transparent, inflation-adjusted relative price pressure scenarios.
2. **Macro vs Micro Soil Tests**: The map reliably flags regional flood and BNBC earthquake zones, but recommend that buyers perform site-specific borehole tests on sand-filled marshland.
3. **Recent Boundary Splits**: Mention that newly formed upazilas (e.g., Karnaphuli in Chattogram, Lalmai in Cumilla) are flagged with Medium/Low confidence bands to widen their scenario uncertainty.
