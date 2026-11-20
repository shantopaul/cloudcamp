# Assumptions & Configuration – BhangariGo

> All values below are **demo defaults**. The company admin can change them in the admin panel.

## Quality Grade Multipliers

Applied to the base rate per category to determine the actual per-kg price:

| Grade | Multiplier | Meaning |
|---|---:|---|
| A (পরিষ্কার ও শুকনো) | 1.00× | Clean, dry, well-sorted |
| B (মোটামুটি) | 0.85× | Average condition |
| C (ভেজা / নোংরা / ক্ষতিগ্রস্ত) | 0.65× | Wet, dirty, or damaged |

**Rationale**: Grade multipliers reflect the typical price discount applied by bhangari shops in Dhaka for lower-quality scrap. The 0.85× and 0.65× values are conservative estimates based on observed practices.

## Vehicle Capacities (DEMO DATA)

| Vehicle | Capacity (kg) | Max Stops | Use Case |
|---|---:|---:|---|
| Rickshaw Van (রিকশা ভ্যান) | 150 kg | 8 | Small neighborhood runs |
| Small Pickup (ছোট পিকআপ) | 500 kg | 15 | Medium density areas |
| Covered Van (কাভার্ড ভ্যান) | 1,500 kg | 25 | High volume or bulk runs |

> [!WARNING]
> Vehicle capacities are **placeholder values** for the demo. The admin must set actual capacities based on the company's real vehicles.

## Vehicle Selection Logic

The system selects the smallest vehicle that fits:
1. If total estimated kg ≤ 150 AND stops ≤ 8 → Rickshaw Van
2. If total estimated kg ≤ 500 AND stops ≤ 15 → Small Pickup
3. Otherwise → Covered Van

## Neighbor Bundling Thresholds

| Parameter | Default | Configurable |
|---|---|---|
| Minimum stops per slot | 3 | Per zone |
| Minimum estimated kg | 50 kg | Per zone |
| Cutoff time (hours before slot) | 12 hours | Global |

## CO₂e Emission Factors

**Source**: US EPA WARM Model (Waste Reduction Model)  
**URL**: https://www.epa.gov/warm  
**Version**: Latest (2024)  
**Unit**: kg CO₂e avoided per kg of material recycled (vs landfilling)

| Category | Factor (kg CO₂e / kg) |
|---|---:|
| Newspaper | 3.064 |
| Notebooks / Paper | 3.141 |
| Cardboard | 3.428 |
| PET Plastic | 1.146 |
| Hard Plastic | 0.838 |
| Glass | 0.320 |
| Iron / Steel | 2.018 |
| Aluminium | 10.063 |
| Copper / Brass | 5.181 |
| Tin / Sheet Metal | 2.018 |

> [!NOTE]
> These factors are from the US EPA model and represent **approximate estimates**. Bangladesh-specific recycling emission factors are not currently available from public sources. Actual carbon savings depend on the local recycling process chain.

## Price Change Safety

| Parameter | Default |
|---|---|
| Warning threshold for large change | 30% |
| Require confirmation for out-of-range | Yes |
| Rate lock on booking confirmation | Yes |

## Photo Retention

| Parameter | Default |
|---|---|
| Retention period | 30 days |
| Auto-delete after | Configurable |

## Size Band Estimates

| Size | Estimated kg |
|---|---:|
| One small bag | ~2 kg |
| Half sack | ~5 kg |
| One sack | ~10 kg |
| More than one sack | ~20+ kg |

> These are rough household-friendly estimates. The collector's digital scale provides the final, authoritative weight.

## Disclaimer

> This app provides **estimated price ranges** based on the company's published rate table. Final payment is always based on the collector's digital scale reading and the locked rate version at the time of booking confirmation. BhangariGo does not guarantee any specific price or weight. All CO₂e impact figures are **approximate estimates** and should not be used for carbon credit or regulatory reporting purposes.
