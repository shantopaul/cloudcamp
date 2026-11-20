"""
Unit tests for HotZone BD Scoring and Scenario Forecast Model.
Validates mathematical integrity, boundary clamps, and monotonic behavior.
"""
import unittest
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

from scoring_model import (
    compute_combined_risk,
    compute_momentum_score,
    compute_match_score,
    compute_forecast,
    generate_explanation
)

class TestScoringModel(unittest.TestCase):

    def test_combined_risk_bounds_and_single_hazard_dominance(self):
        # 1. Zero risk test
        r_zero = compute_combined_risk(0, 0, 0, 0)
        self.assertEqual(r_zero, 0.0)

        # 2. Maximum risk test
        r_max = compute_combined_risk(100, 100, 100, 100)
        self.assertEqual(r_max, 100.0)

        # 3. Single extreme hazard dominance (e.g. 90 flood, 0 everything else)
        # Should NOT be diluted to a trivial number (e.g. 0.3 * 90 = 27)
        # Because of max_hazard dominance, score should be >= 50
        r_single = compute_combined_risk(90, 0, 0, 0)
        self.assertGreaterEqual(r_single, 55.0)

    def test_momentum_and_acceleration(self):
        # Monotonicity with acceleration: higher acceleration should yield higher momentum
        m_base = compute_momentum_score(50.0, 0.0, 40.0)
        m_higher_acc = compute_momentum_score(50.0, 0.03, 40.0)
        m_lower_acc = compute_momentum_score(50.0, -0.03, 40.0)

        self.assertGreater(m_higher_acc, m_base)
        self.assertLess(m_lower_acc, m_base)

        # Maturity drag: high maturity (e.g. 90) should penalize momentum relative to low maturity
        m_mature = compute_momentum_score(50.0, 0.0, 90.0)
        self.assertLess(m_mature, m_base)

    def test_match_score_goal_specialization(self):
        # Safe, high amenity, low growth area
        safe_area = {"momentum": 30.0, "accel": 0.0, "risk": 15.0, "amenity": 85.0}
        # High growth, high risk, low amenity area
        frontier_area = {"momentum": 85.0, "accel": 0.04, "risk": 75.0, "amenity": 35.0}

        # For "live_there", safe_area should score higher than frontier_area
        live_safe = compute_match_score("live_there", safe_area["momentum"], safe_area["accel"], safe_area["risk"], safe_area["amenity"])
        live_frontier = compute_match_score("live_there", frontier_area["momentum"], frontier_area["accel"], frontier_area["risk"], frontier_area["amenity"])
        self.assertGreater(live_safe, live_frontier)

        # For "invest", frontier_area should score higher than safe_area
        invest_safe = compute_match_score("invest", safe_area["momentum"], safe_area["accel"], safe_area["risk"], safe_area["amenity"])
        invest_frontier = compute_match_score("invest", frontier_area["momentum"], frontier_area["accel"], frontier_area["risk"], frontier_area["amenity"])
        self.assertGreater(invest_frontier, invest_safe)

    def test_forecast_monotonicity_risk(self):
        # Monotonicity requirement: More risk -> Lower Base forecast across all horizons
        f_low_risk = compute_forecast(momentum=60, acceleration=0.01, maturity=40, combined_risk=20, confidence="High")
        f_high_risk = compute_forecast(momentum=60, acceleration=0.01, maturity=40, combined_risk=70, confidence="High")

        for horizon in ["3y", "5y", "10y", "20y"]:
            self.assertGreater(
                f_low_risk[horizon]["base"],
                f_high_risk[horizon]["base"],
                f"Failed risk monotonicity for horizon {horizon}"
            )

    def test_forecast_monotonicity_acceleration(self):
        # Monotonicity requirement: More acceleration -> Higher Base forecast across all horizons
        f_low_acc = compute_forecast(momentum=60, acceleration=-0.02, maturity=40, combined_risk=30, confidence="High")
        f_high_acc = compute_forecast(momentum=60, acceleration=0.03, maturity=40, combined_risk=30, confidence="High")

        for horizon in ["3y", "5y", "10y", "20y"]:
            self.assertGreater(
                f_high_acc[horizon]["base"],
                f_low_acc[horizon]["base"],
                f"Failed acceleration monotonicity for horizon {horizon}"
            )

    def test_forecast_uncertainty_band_widening_with_confidence(self):
        # Monotonicity requirement: Lower confidence -> Wider uncertainty band (High - Low)
        f_high_conf = compute_forecast(momentum=60, acceleration=0.01, maturity=40, combined_risk=30, confidence="High")
        f_med_conf = compute_forecast(momentum=60, acceleration=0.01, maturity=40, combined_risk=30, confidence="Medium")
        f_low_conf = compute_forecast(momentum=60, acceleration=0.01, maturity=40, combined_risk=30, confidence="Low")

        for horizon in ["3y", "5y", "10y", "20y"]:
            band_high = f_high_conf[horizon]["high"] - f_high_conf[horizon]["low"]
            band_med = f_med_conf[horizon]["high"] - f_med_conf[horizon]["low"]
            band_low = f_low_conf[horizon]["high"] - f_low_conf[horizon]["low"]

            self.assertGreater(band_med, band_high, f"Medium confidence band not wider than High for {horizon}")
            self.assertGreater(band_low, band_med, f"Low confidence band not wider than Medium for {horizon}")

    def test_forecast_horizon_expansion(self):
        # Longer time horizon should have strictly wider uncertainty band (spread grows with sqrt(years))
        f = compute_forecast(momentum=60, acceleration=0.01, maturity=40, combined_risk=30, confidence="High")
        spread_3y = f["3y"]["high"] - f["3y"]["low"]
        spread_5y = f["5y"]["high"] - f["5y"]["low"]
        spread_10y = f["10y"]["high"] - f["10y"]["low"]
        spread_20y = f["20y"]["high"] - f["20y"]["low"]

        self.assertGreater(spread_5y, spread_3y)
        self.assertGreater(spread_10y, spread_5y)
        self.assertGreater(spread_20y, spread_10y)

    def test_explanation_bilingual_structure(self):
        metrics = {
            "name_en": "Savar",
            "name_bn": "সাভার",
            "momentum_score": 75.0,
            "combined_risk": 35.0,
            "amenity_score": 65.0,
            "acceleration": 0.02,
            "flood_risk": 30.0,
            "river_erosion_risk": 15.0,
            "cyclone_risk": 5.0,
            "earthquake_risk": 45.0,
            "density_2022": 1800,
            "is_early_hot_zone": True
        }
        res = generate_explanation(metrics)
        self.assertIn("factors", res)
        self.assertIn("summary_en", res)
        self.assertIn("summary_bn", res)
        self.assertTrue(len(res["summary_en"]) > 20)
        self.assertTrue(len(res["summary_bn"]) > 20)
        self.assertTrue(any(f["factor_en"] for f in res["factors"]))

if __name__ == "__main__":
    unittest.main()
