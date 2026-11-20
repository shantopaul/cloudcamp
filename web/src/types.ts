export interface RiskBreakdown {
  combined: number;
  flood: number;
  flood_label: string;
  earthquake: number;
  bnbc_zone: string;
  cyclone: number;
  river_erosion: number;
}

export interface MatchScores {
  match_live: number;
  match_invest: number;
}

export interface ForecastBand {
  low: number;
  base: number;
  high: number;
}

export interface Forecasts {
  "3y": ForecastBand;
  "5y": ForecastBand;
  "10y": ForecastBand;
  "20y": ForecastBand;
}

export interface SparklinePoint {
  year: number;
  pop: number;
}

export interface FactorItem {
  factor_en: string;
  factor_bn: string;
  impact: "+" | "-";
  val_pct: number;
}

export interface ExplanationData {
  factors: FactorItem[];
  summary_en: string;
  summary_bn: string;
}

export interface UpazilaMetric {
  pcode: string;
  pcode_short: string;
  name_en: string;
  name_bn: string;
  district_en: string;
  district_bn: string;
  division_en: string;
  division_bn: string;
  area_sqkm: number;
  center: [number, number];
  density_2022: number;
  maturity_score: number;
  pop_2022: number;
  census_pop_2022: number | null;
  census_male_2022: number | null;
  census_female_2022: number | null;
  census_error_pct: number | null;
  confidence: "High" | "Medium" | "Low";
  cagr_10yr_pct: number;
  early_cagr_pct: number;
  late_cagr_pct: number;
  acceleration_pct: number;
  growth_percentile: number;
  momentum_score: number;
  amenity_score: number;
  risk: RiskBreakdown;
  scores: MatchScores;
  is_early_hot_zone: boolean;
  forecast: Forecasts;
  sparkline: SparklinePoint[];
  explanation: ExplanationData;
}

export type MetricsMap = Record<string, UpazilaMetric>;

export type GoalMode = "live_there" | "invest";

export type MapLayerMode = "match" | "momentum" | "risk" | "flood" | "earthquake" | "cyclone" | "erosion";
