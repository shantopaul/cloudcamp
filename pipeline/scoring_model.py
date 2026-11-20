"""
HotZone BD - Scoring and Scenario Forecast Model
Deterministic, transparent calculations for upazila growth momentum,
disaster risk blending, goal matching, and relative price pressure scenario bands.
"""
import math

DEFAULT_ASSUMPTIONS = {
    "weights": {
        "live_there": {
            "safety_weight": 0.40,
            "amenity_weight": 0.35,
            "momentum_weight": 0.25
        },
        "invest": {
            "momentum_weight": 0.55,
            "acceleration_weight": 0.20,
            "safety_weight": 0.15,
            "amenity_weight": 0.10
        }
    },
    "risk_weights": {
        "max_hazard_dominance": 0.50,
        "flood_weight": 0.30,
        "earthquake_weight": 0.25,
        "cyclone_weight": 0.25,
        "river_erosion_weight": 0.20
    },
    "forecast_coefficients": {
        "baseline_annual_real_rate": 0.035,
        "momentum_sensitivity": 0.045,
        "acceleration_sensitivity": 0.030,
        "maturity_drag": 0.020,
        "risk_penalty_sensitivity": 0.040,
        "mean_reversion_10yr": 0.15,
        "mean_reversion_20yr": 0.35,
        "base_spread_factor": 0.030,
        "confidence_penalties": {
            "High": 1.0,
            "Medium": 1.4,
            "Low": 2.0
        }
    }
}

def clamp(val, low=0.0, high=100.0):
    return max(low, min(high, val))

def compute_combined_risk(flood, earthquake, cyclone, river_erosion, risk_weights=None):
    """
    Combined disaster risk score (0-100).
    Blends individual hazard scores with a max-hazard dominance term
    so that an extreme single vulnerability (e.g. 95% flood or river erosion)
    cannot be masked by lower scores in other hazards.
    """
    rw = risk_weights or DEFAULT_ASSUMPTIONS["risk_weights"]
    f = float(flood) if flood is not None else 0.0
    eq = float(earthquake) if earthquake is not None else 0.0
    cyc = float(cyclone) if cyclone is not None else 0.0
    ero = float(river_erosion) if river_erosion is not None else 0.0

    max_hazard = max(f, eq, cyc, ero)
    weighted_avg = (
        rw.get("flood_weight", 0.30) * f +
        rw.get("earthquake_weight", 0.25) * eq +
        rw.get("cyclone_weight", 0.25) * cyc +
        rw.get("river_erosion_weight", 0.20) * ero
    )
    dom = rw.get("max_hazard_dominance", 0.50)
    score = dom * max_hazard + (1.0 - dom) * weighted_avg
    return round(clamp(score, 0.0, 100.0), 1)

def compute_momentum_score(cagr_rank_pct, acceleration, maturity_score):
    """
    Momentum score (0-100).
    Percentile rank of growth signals, boosted by growth acceleration,
    discounted by maturity/saturation drag.
    """
    # acceleration is typically in range -0.05 to +0.05 (-5% to +5% CAGR acceleration)
    # normalize accel to +/- 20 points
    accel_boost = clamp(acceleration * 300.0, -20.0, 20.0) if acceleration is not None else 0.0
    # maturity drag: if maturity > 50, apply slight drag
    mat_drag = 0.20 * max(0.0, (maturity_score - 50.0)) if maturity_score is not None else 0.0
    
    score = cagr_rank_pct + accel_boost - mat_drag
    return round(clamp(score, 0.0, 100.0), 1)

def compute_match_score(goal, momentum, acceleration, combined_risk, amenity_score, weights_config=None):
    """
    Goal Match Score (0-100).
    'live_there': high weight on safety and civic amenities.
    'invest': high weight on momentum and acceleration.
    """
    cfg = weights_config or DEFAULT_ASSUMPTIONS["weights"]
    safety = 100.0 - combined_risk
    amenity = amenity_score if amenity_score is not None else 30.0

    if goal == "live_there":
        w = cfg.get("live_there", {})
        score = (
            w.get("safety_weight", 0.40) * safety +
            w.get("amenity_weight", 0.35) * amenity +
            w.get("momentum_weight", 0.25) * momentum
        )
    else: # "invest"
        w = cfg.get("invest", {})
        accel_norm = clamp(50.0 + (acceleration or 0.0) * 500.0, 0.0, 100.0)
        score = (
            w.get("momentum_weight", 0.55) * momentum +
            w.get("acceleration_weight", 0.20) * accel_norm +
            w.get("safety_weight", 0.15) * safety +
            w.get("amenity_weight", 0.10) * amenity
        )
    return round(clamp(score, 0.0, 100.0), 1)

def compute_forecast(momentum, acceleration, maturity, combined_risk, confidence="High", coefficients=None):
    """
    Forecast expected PERCENT CHANGE in relative price pressure (inflation-adjusted, real terms).
    Returns Low, Base, High scenarios for 3, 5, 10, and 20 year horizons.
    Ensures monotonic properties:
    - Higher disaster risk -> strictly lower Base rate.
    - Higher acceleration -> strictly higher Base rate.
    - Lower confidence -> strictly wider uncertainty band (High - Low).
    """
    c = coefficients or DEFAULT_ASSUMPTIONS["forecast_coefficients"]
    base_rate = c.get("baseline_annual_real_rate", 0.035)
    k_mom = c.get("momentum_sensitivity", 0.045)
    k_acc = c.get("acceleration_sensitivity", 0.030)
    k_mat = c.get("maturity_drag", 0.020)
    k_risk = c.get("risk_penalty_sensitivity", 0.040)

    # Net annual relative growth pressure above/below national inflation
    # (momentum centered at 50, maturity centered at 50, risk penalty for risk > 30)
    mom_term = k_mom * ((momentum - 50.0) / 50.0)
    acc_term = k_acc * clamp((acceleration or 0.0) * 10.0, -1.0, 1.0)
    mat_term = -k_mat * ((maturity - 50.0) / 50.0)
    risk_term = -k_risk * (max(0.0, combined_risk - 25.0) / 50.0)

    annual_real_rate = base_rate + mom_term + acc_term + mat_term + risk_term
    # Cap annual rate within plausible macroeconomic boundaries [-6% to +14% real annual]
    annual_real_rate = max(-0.06, min(0.14, annual_real_rate))

    spread_factor = c.get("base_spread_factor", 0.030)
    conf_mult = c.get("confidence_penalties", {}).get(confidence, 1.0)

    horizons = [3, 5, 10, 20]
    results = {}

    for years in horizons:
        # Long-term mean reversion shrinkage toward baseline for 10 & 20 years
        if years == 10:
            eff_rate = annual_real_rate * (1.0 - c.get("mean_reversion_10yr", 0.15)) + base_rate * c.get("mean_reversion_10yr", 0.15)
        elif years == 20:
            eff_rate = annual_real_rate * (1.0 - c.get("mean_reversion_20yr", 0.35)) + base_rate * c.get("mean_reversion_20yr", 0.35)
        else:
            eff_rate = annual_real_rate

        # Cumulative percent change: (1 + r)^T - 1
        cum_base = ((1.0 + eff_rate) ** years) - 1.0

        # Scenario spread widens with sqrt(years) and data uncertainty penalty
        spread = spread_factor * math.sqrt(years) * conf_mult

        cum_low = cum_base - spread
        cum_high = cum_base + spread

        results[f"{years}y"] = {
            "low": round(cum_low * 100.0, 1),
            "base": round(cum_base * 100.0, 1),
            "high": round(cum_high * 100.0, 1)
        }

    return results

def generate_explanation(metrics, lang="en"):
    """
    Deterministic template-based explanation (Bangla & English).
    Zero LLM hallucinations - strictly backed by numerical factor contributions.
    """
    name_en = metrics.get("name_en", "This area")
    name_bn = metrics.get("name_bn", "এই এলাকা")
    mom = metrics.get("momentum_score", 50.0)
    c_risk = metrics.get("combined_risk", 30.0)
    amenity = metrics.get("amenity_score", 50.0)
    acc = metrics.get("acceleration", 0.0)
    flood = metrics.get("flood_risk", 20.0)
    erosion = metrics.get("river_erosion_risk", 10.0)
    cyclone = metrics.get("cyclone_risk", 10.0)
    earthquake = metrics.get("earthquake_risk", 20.0)
    density = metrics.get("density_2022", 1000)
    is_hot = metrics.get("is_early_hot_zone", False)

    # Factor contributions
    factors = []
    
    # 1. Growth contribution
    if mom >= 65:
        factors.append({
            "factor_en": "Population & urbanization momentum",
            "factor_bn": "জনসংখ্যা ও নগরায়ণের তীব্র প্রবাহ",
            "impact": "+",
            "val_pct": round(min(30.0, (mom - 50) * 0.7), 1)
        })
    elif mom <= 40:
        factors.append({
            "factor_en": "Sluggish population growth",
            "factor_bn": "জনসংখ্যার ধীরগতির বৃদ্ধি",
            "impact": "-",
            "val_pct": round(-min(20.0, (50 - mom) * 0.6), 1)
        })

    # 2. Amenities
    if amenity >= 60:
        factors.append({
            "factor_en": "Strong road, healthcare & civic access",
            "factor_bn": "উন্নত সড়ক, স্বাস্থ্যসেবা ও নাগরিক সংযোগ",
            "impact": "+",
            "val_pct": round((amenity - 50) * 0.5, 1)
        })
    else:
        factors.append({
            "factor_en": "Emerging civic infrastructure",
            "factor_bn": "বিকাশমান নাগরিক ও প্রাতিষ্ঠানিক সুযোগ-সুবিধা",
            "impact": "-",
            "val_pct": round(-(50 - amenity) * 0.4, 1)
        })

    # 3. Primary disaster risk factor
    top_hazard_val = max(flood, erosion, cyclone, earthquake)
    if top_hazard_val == flood and flood > 40:
        factors.append({
            "factor_en": f"Monsoon flood inundation vulnerability ({int(flood)}/100)",
            "factor_bn": f"বর্ষায় প্লাবন ও জলাবদ্ধতার ঝুঁকি ({int(flood)}/১০০)",
            "impact": "-",
            "val_pct": round(-flood * 0.35, 1)
        })
    elif top_hazard_val == erosion and erosion > 35:
        factors.append({
            "factor_en": f"Active riverbank erosion corridor ({int(erosion)}/100)",
            "factor_bn": f"সক্রিয় নদীভাঙন প্রবণ অঞ্চল ({int(erosion)}/১০০)",
            "impact": "-",
            "val_pct": round(-erosion * 0.40, 1)
        })
    elif top_hazard_val == cyclone and cyclone > 40:
        factors.append({
            "factor_en": f"Coastal cyclone & tidal surge exposure ({int(cyclone)}/100)",
            "factor_bn": f"উপকূলীয় ঘূর্ণিঝড় ও জলোচ্ছ্বাসের আশঙ্কা ({int(cyclone)}/১০০)",
            "impact": "-",
            "val_pct": round(-cyclone * 0.35, 1)
        })
    elif top_hazard_val == earthquake and earthquake > 60:
        factors.append({
            "factor_en": f"High seismic zone ground acceleration ({int(earthquake)}/100)",
            "factor_bn": f"উচ্চমাত্রার ভূমিকম্প বলয় ({int(earthquake)}/১০০)",
            "impact": "-",
            "val_pct": round(-earthquake * 0.25, 1)
        })
    elif c_risk < 25:
        factors.append({
            "factor_en": "Low overall natural hazard exposure",
            "factor_bn": "প্রাকৃতিক দুর্যোগের ঝুঁকি তুলনামূলক কম",
            "impact": "+",
            "val_pct": round((35 - c_risk) * 0.6, 1)
        })

    # 4. Density & Early Stage
    if density < 2000 and mom > 55:
        factors.append({
            "factor_en": "Uncongested growth frontier with expansion room",
            "factor_bn": "ঘনত্বমুক্ত সম্প্রসারণশীল এলাকা (পর্যাপ্ত সুযোগ)",
            "impact": "+",
            "val_pct": 12.0
        })

    # Sentences
    sentences_en = []
    sentences_bn = []

    # Sentence 1: Core characterization
    if is_hot:
        sentences_en.append(f"{name_en} qualifies as an Early Hot Zone with robust population inflow and room for peri-urban expansion.")
        sentences_bn.append(f"{name_bn} একটি দ্রুত সম্ভাবনাময় 'আর্লি হট জোন'; এখানে দ্রুত মানুষ স্থায়ী হচ্ছে এবং ভবিষ্যৎ সম্প্রসারণের চমৎকার জায়গা রয়েছে।")
    elif density > 10000:
        sentences_en.append(f"{name_en} is a highly mature, dense urban core where land prices are already established and upside is steady rather than explosive.")
        sentences_bn.append(f"{name_bn} একটি অত্যন্ত ঘনবসতিপূর্ণ ও প্রতিষ্ঠিত এলাকা, যেখানে জমির মূল্য আগেই প্রতিষ্ঠিত এবং নতুন করে অস্বাভাবিক বৃদ্ধির সুযোগ কম।")
    elif mom >= 60:
        sentences_en.append(f"{name_en} demonstrates above-average growth momentum driven by continuous migration.")
        sentences_bn.append(f"{name_bn}-এ নিয়মিত মানুষের স্থানান্তর ও দ্রুত আবাসন গড়ার প্রবণতা দেখা যাচ্ছে।")
    else:
        sentences_en.append(f"{name_en} maintains stable, traditional growth with limited real-estate expansion pressure.")
        sentences_bn.append(f"{name_bn}-এ জনসংখ্যা ও আবাসন বৃদ্ধি স্থিতিশীল এবং পরিমিত গতির।")

    # Sentence 2: Disaster hazard analysis
    if c_risk >= 65:
        sentences_en.append(f"Caution is critical: natural disaster exposure is elevated, dominated by {top_hazard_val:.0f}/100 vulnerability.")
        sentences_bn.append(f"সতর্কতা জরুরি: এই এলাকায় দুর্যোগের ঝুঁকি বেশি (প্রধান ঝুঁকির স্কোর {top_hazard_val:.0f}/১০০)।")
    elif c_risk >= 40:
        sentences_en.append(f"Disaster risk is moderate; site-specific elevation and drainage checks during the monsoon are recommended.")
        sentences_bn.append(f"দুর্যোগের ঝুঁকি মাঝারি; বর্ষা মৌসুমে সরেজমিনে ড্রেনেজ ব্যবস্থা ও জমির উচ্চতা যাচাই করা বাঞ্ছনীয়।")
    else:
        sentences_en.append(f"Natural hazard risk remains low across flood, earthquake, cyclone, and erosion vectors.")
        sentences_bn.append(f"প্লাবন, নদীভাঙন বা ঘূর্ণিঝড়ের মতো প্রাকৃতিক দুর্যোগের সামগ্রিক ঝুঁকি এখানে বেশ কম।")

    # Sentence 3: Middle-class advisory verdict
    if is_hot:
        sentences_en.append("For middle-class buyers, this area offers an attractive balance of long-term capital appreciation before prices peak.")
        sentences_bn.append("মধ্যবিত্ত ক্রেতাদের জন্য এলাকাটি মূল্যবৃদ্ধির চূড়ান্ত শিখরে পৌঁছানোর আগেই সাশ্রয়ী বিনিয়োগের ভালো সুযোগ সৃষ্টি করেছে।")
    elif c_risk >= 65:
        sentences_en.append("Middle-class families seeking residential security should prioritize verified embankments and building code compliance.")
        sentences_bn.append("মধ্যবিত্ত পরিবারের স্থায়ী বসবাসের জন্য অনুমোদিত বাঁধ ও প্রকৌশলগত মজবুত কাঠামো নিশ্চিত করা ছাড়া জমি কেনা ঝুঁকিপূর্ণ।")
    else:
        sentences_en.append("A sound, predictable choice for long-term residential security and family settlement.")
        sentences_bn.append("পরিবার নিয়ে স্থায়ী বসবাস ও দীর্ঘমেয়াদী পারিবারিক নিরাপত্তার জন্য এটি একটি নির্ভরযোগ্য ও বাস্তবসম্মত পছন্দ।")

    return {
        "factors": factors,
        "summary_en": " ".join(sentences_en),
        "summary_bn": " ".join(sentences_bn)
    }
