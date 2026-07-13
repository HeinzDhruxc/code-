// ─── MCDA Engine ───────────────────────────────────────────────
// Computes climate survivability score using Weighted Sum Model

export interface ClimateInput {
  temperature: number; // °C
  humidity: number;    // %
  rainfall: number;    // mm/yr
  elevation: number;   // meters
}

const WEIGHTS = {
  temperature: 0.30,
  humidity: 0.25,
  rainfall: 0.25,
  elevation: 0.20,
};

const OPTIMAL: Record<string, { min: number; max: number; ideal: number; limitLow: number; limitHigh: number }> = {
  temperature: { min: 23, max: 30, ideal: 26.5, limitLow: 10, limitHigh: 42 },
  humidity:    { min: 75, max: 85, ideal: 80,   limitLow: 20, limitHigh: 100 },
  rainfall:    { min: 1500, max: 2500, ideal: 2000, limitLow: 200, limitHigh: 4000 },
  elevation:   { min: 0, max: 800, ideal: 200, limitLow: 0, limitHigh: 1600 },
};

function normalize(value: number, key: string): number {
  const { min, max, ideal, limitLow, limitHigh } = OPTIMAL[key];
  if (value >= min && value <= max) {
    const range = Math.max(ideal - min, max - ideal);
    return Math.max(80, 100 - (Math.abs(value - ideal) / range) * 20);
  }
  if (value < min) {
    return Math.max(0, 80 * ((value - limitLow) / (min - limitLow)));
  }
  return Math.max(0, 80 * (1 - (value - max) / (limitHigh - max)));
}

export function computeClimateScore(input: ClimateInput): number {
  const score =
    WEIGHTS.temperature * normalize(input.temperature, 'temperature') +
    WEIGHTS.humidity    * normalize(input.humidity, 'humidity') +
    WEIGHTS.rainfall    * normalize(input.rainfall, 'rainfall') +
    WEIGHTS.elevation   * normalize(input.elevation, 'elevation');
  return Math.round(score);
}

export function getGrade(score: number): string {
  if (score >= 85) return 'A';
  if (score >= 75) return 'B+';
  if (score >= 65) return 'B';
  if (score >= 55) return 'C+';
  return 'C';
}

export function getRiskLevel(score: number): string {``
  if (score >= 75) return 'Low';
  if (score >= 55) return 'Med';
  return 'High';
}

// ─── Soil Scoring ──────────────────────────────────────────────
export type SoilType = 'loam' | 'clay' | 'silt' | 'sandy';

const SOIL_BASE_SCORES: Record<SoilType, number> = {
  loam: 90,
  clay: 50,
  silt: 65,
  sandy: 35,
};

const SOIL_VERDICTS: Record<SoilType, string> = {
  loam: 'Sandy Loam is highly suitable for Kabuyaw. Excellent drainage prevents root rot, and the loamy texture supports optimal nutrient uptake critical for fruit development.',
  clay: 'Clay Loam has moderate suitability. High water retention may cause waterlogging — elevated beds or drainage channels are strongly recommended.',
  silt: 'Silt Loam offers moderate compatibility. Good nutrient holding capacity but may compact over time. Regular tillage is advised.',
  sandy: 'Sandy soil has low suitability for Kabuyaw. Poor nutrient retention requires frequent fertilization and organic matter amendment.',
};

export function getSoilScore(type: SoilType, ph: number, organicMatter: number, drainage: number): number {
  let base = SOIL_BASE_SCORES[type];
  // pH penalty
  if (ph < 5.5 || ph > 6.5) base -= 10;
  if (ph < 5.0 || ph > 7.5) base -= 15;
  // Organic matter penalty
  if (organicMatter < 2) base -= 10;
  if (organicMatter > 7) base -= 5;
  // Drainage bonus/penalty
  base += (drainage - 5) * 2;
  return Math.min(100, Math.max(0, Math.round(base)));
}


export function getSoilVerdict(type: SoilType, ph: number, organicMatter: number, drainage: number): string {

  const score = getSoilScore(
    type,
    ph,
    organicMatter,
    drainage
  );
 if (score >= 85) {
    return "Excellent soil conditions for citrus growth.";
  }

  if (score >= 70) {
    return "Good soil conditions with minor improvements needed.";
  }

  if (score >= 55) {
    return "Moderately suitable soil. Soil improvements recommended.";
  }

  return "Poor soil conditions. Significant improvement is needed.";
}

// ─── Leaf Scoring ──────────────────────────────────────────────
export type LeafCondition = 'h' | 'd' | 'n';

export const LEAF_DATA: Record<LeafCondition, { status: string; confidence: string; score: number; rec: string }> = {
  h: {
    status: 'Healthy Foliage',
    confidence: '94.2%',
    score: 88,
    rec: 'Foliage appears vigorous with no visible signs of pest damage or disease. Leaf color and texture consistent with optimal Kabuyaw health indicators.',
  },
  d: {
    status: 'Disease Detected',
    confidence: '87.6%',
    score: 42,
    rec: 'Possible Citrus Canker lesions detected. Recommend isolation and application of copper-based bactericide. Consult a local agricultural officer immediately.',
  },
  n: {
    status: 'Nutrient Deficiency',
    confidence: '91.1%',
    score: 61,
    rec: 'Chlorosis pattern consistent with iron or manganese deficiency. Soil pH correction and foliar micronutrient spray recommended.',
  },
};

// ─── Final Score Aggregation ───────────────────────────────────
export function computeFinalScore(leafScore: number, soilScore: number, climateScore: number): number {
  return Math.round(leafScore * 0.30 + soilScore * 0.35 + climateScore * 0.35);
}

export function getVerdict(score: number): string {
  if (score >= 85) return 'Excellent — Ideal for Kabuyaw';
  if (score >= 70) return 'Highly Suitable for Kabuyaw';
  if (score >= 55) return 'Moderately Suitable';
  if (score >= 40) return 'Marginally Suitable';
  return 'Not Recommended';
}


