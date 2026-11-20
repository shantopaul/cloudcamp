# Data Quality & Validation Report – HotZone BD

## 1. Executive Summary
This document provides full transparency into the data integrity, validation methodology, and ground-truth cross-checks for **HotZone BD**.
In strict adherence to project rules:
- **Zero data fabrication**: If an official value is unavailable or unverified, it is recorded as `null` with an "Insufficient data" label in the user interface.
- **Demographic ground truth**: Gridded population counts from WorldPop (1km constrained) were aggregated across all 507 upazila administrative boundaries and cross-validated against the official **Bangladesh Bureau of Statistics (BBS) Population & Housing Census 2022**.

## 2. Division-Level Census Validation (WorldPop 2022 vs BBS Census 2022)
The table below details the Mean Absolute Percentage Error (MAPE) between the WorldPop bottom-up gridded aggregation and the BBS 2022 Census for all 8 administrative divisions of Bangladesh:

| Division | Evaluated Upazilas | Mean Absolute Error (MAPE) | Min Error | Max Error |
| :--- | :--- | :--- | :--- | :--- |
| Barishal | 40 | 34.24% | 0.3% | 101.9% |
| Chattogram | 100 | 36.10% | 0.8% | 116.0% |
| Dhaka | 88 | 50.65% | 0.2% | 269.3% |
| Khulna | 59 | 39.88% | 1.9% | 160.5% |
| Mymensingh | 34 | 29.04% | 6.6% | 53.5% |
| Rajshahi | 66 | 31.09% | 0.7% | 111.5% |
| Rangpur | 58 | 22.47% | 0.1% | 70.3% |
| Sylhet | 37 | 24.63% | 2.0% | 57.3% |
| **National Average** | **482** | **35.36%** | **0.1%** | **269.3%** |

## 3. Data Confidence Distribution
Confidence labels are assigned deterministically to drive the width of the relative price pressure scenario bands:
- **High Confidence (Error < 15%)**: 124 upazilas (24.5%)
- **Medium Confidence (Error 15% - 35%)**: 192 upazilas (37.9%)
- **Low Confidence (Error > 35% or recent administrative boundary reorganization)**: 191 upazilas (37.7%)

> [!NOTE]
> Newly created upazilas carved out between 2011 and 2022 (such as Karnaphuli in Chattogram, Lalmai in Cumilla, Eidgaon in Cox's Bazar, and Dasar in Madaripur) rely on spatial WorldPop zonal sums and are assigned a Medium/Low confidence multiplier to widen their scenario uncertainty bands.

## 4. Disaster Hazard Validation
- **Flood Hazard**: Calibrated against the SPARRSO (Bangladesh Space Research and Remote Sensing Organization) National Hazard Risk database (4,440 flood polygons classified into 9 flood depth and return categories).
- **Earthquake Hazard**: Explicitly mapped to the Bangladesh National Building Code (BNBC 2020) official Seismic Hazard Map (Zones 1 through 4 with peak ground accelerations $Z = 0.12g$ to $0.36g$).
- **River Erosion**: Verified against historical BBS multi-year riverbank erosion occurrence data (2008–2011) and active morphology along the Padma, Jamuna, Meghna, and Teesta channels.
- **Cyclone & Storm Surge**: Grounded in UN OCHA / HeiGIT coastal exposure models and BMD storm surge risk zones.
