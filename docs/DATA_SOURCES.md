# Data Sources & Methodology – HotZone BD

Every dataset powering HotZone BD is publicly verifiable, authoritative, and documented below with its license, year range, resolution, and limitations.

## 1. Administrative Boundaries
- **Source**: UN OCHA / HDX Common Operational Datasets (COD-AB) for Bangladesh (sourced from Bangladesh Bureau of Statistics).
- **License**: Creative Commons Attribution for Intergovernmental Organisations (CC BY-IGO).
- **Resolution**: Vector polygon at Admin Level 3 (Upazila / Thana, 507 administrative units).
- **Processing**: Simplified using topology-preserving Ramer-Douglas-Peucker algorithm to 2.23 MB for instant mobile web rendering.
- **Rejected Alternatives**: GADM Bangladesh was evaluated but rejected because it lacks recent 2016–2022 upazila reorganizations (e.g., Karnaphuli, Lalmai).

## 2. Population & Demographics
- **Source 1 (Ground Truth)**: Bangladesh Population & Housing Census 2011 and 2022, Bangladesh Bureau of Statistics (BBS).
- **Source 2 (Gridded Time Series)**: WorldPop Global 2015–2030 Constrained Population Grids (R2025A release).
- **License**: Creative Commons Attribution 4.0 International (CC BY 4.0).
- **Resolution**: 1 km (30 arc-seconds) and 100 m constrained rasters.
- **Why Chosen**: Allows uniform zonal statistics for all years (2015, 2018, 2020, 2022, 2025, 2030) regardless of historical boundary splits.

## 3. Disaster Hazard Signals
- **Flood Inundation**: SPARRSO & BARC National Hazard Risk Dataset (HDX `bangladesh-hazards`). Detailed classification into Riverine Flooding, Flash Flooding, and Tidal Inundation categories.
- **Earthquake Seismic Hazard**: Bangladesh National Building Code (BNBC 2020) official seismic zoning (Z-factors: Zone 1 = 0.12g, Zone 2 = 0.20g, Zone 3 = 0.28g, Zone 4 = 0.36g).
- **River Erosion**: BBS Multi-Year Riverbank Erosion Survey & SPARRSO active morphodynamics along Padma, Jamuna, Meghna, Teesta.
- **Cyclone & Storm Surge**: HeiGIT / Humanitarian OpenStreetMap Team (HOT) Risk Assessment Indicators and BMD coastal surge return period models.

## 4. Civic Amenities & Infrastructure
- **Source**: BBS District Statistics & OpenStreetMap Bangladesh civic facilities (growth centres, hat/bazars, sub-registry deed offices, hospitals, schools).
- **License**: Open Database License (ODbL).

## 5. Absolute Integrity Guarantees
1. **No Land Price Fabrication**: We do not scrape real estate listing portals or invent fictitious per-katha prices.
2. **Scenario Bands Only**: Output is expressed strictly as inflation-adjusted relative price pressure percentage change for 3, 5, 10, and 20 years.
3. **Mandatory Disclaimer**: All outputs are scenario estimates for everyday savers, not guaranteed investment returns or financial advice.
