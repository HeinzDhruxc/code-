// ============================================================
// Citruspecs Scoring and Recommendation Service
// Keep the labels and score scales in this file aligned with Main.py.
// Displayed component scores are percentages (0-100).
// ============================================================

// ─── MCDA Engine ──────────────────────────────────────────────
// This function is for climate inputs with the units shown below.
// rainfall must be annual rainfall in mm/year, not current/hourly rain.

export interface ClimateInput {
  temperature: number; // °C
  humidity: number;    // % relative humidity
  rainfall: number;    // annual total, mm/year
  elevation: number;   // meters above sea level
}

const WEIGHTS = {
  temperature: 0.30,
  humidity: 0.25,
  rainfall: 0.25,
  elevation: 0.20,
};

const OPTIMAL: Record<
  string,
  { min: number; max: number; ideal: number; limitLow: number; limitHigh: number }
> = {
  temperature: { min: 23, max: 30, ideal: 26.5, limitLow: 10, limitHigh: 42 },
  humidity: { min: 75, max: 85, ideal: 80, limitLow: 20, limitHigh: 100 },
  rainfall: { min: 1500, max: 2500, ideal: 2000, limitLow: 200, limitHigh: 4000 },
  elevation: { min: 0, max: 800, ideal: 200, limitLow: 0, limitHigh: 1600 },
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalize(value: number, key: string): number {
  const rangeConfig = OPTIMAL[key];
  if (!rangeConfig || !Number.isFinite(value)) return 0;

  const { min, max, ideal, limitLow, limitHigh } = rangeConfig;

  if (value >= min && value <= max) {
    const range = Math.max(ideal - min, max - ideal);
    if (range <= 0) return 100;
    return clamp(100 - (Math.abs(value - ideal) / range) * 20, 80, 100);
  }

  if (value < min) {
    const denominator = min - limitLow;
    if (denominator <= 0) return 0;
    return clamp(80 * ((value - limitLow) / denominator), 0, 80);
  }

  const denominator = limitHigh - max;
  if (denominator <= 0) return 0;
  return clamp(80 * (1 - (value - max) / denominator), 0, 80);
}

export function computeClimateScore(input: ClimateInput): number {
  const values = [
    input.temperature,
    input.humidity,
    input.rainfall,
    input.elevation,
  ];

  if (!values.every((value) => Number.isFinite(value))) return 0;
  if (input.humidity < 0 || input.humidity > 100 || input.rainfall < 0) return 0;

  // Temperature uses the same OPTIMAL configuration as the other factors.
  // This replaces the previous separate 25-35°C rule that contradicted OPTIMAL.
  const score =
    WEIGHTS.temperature * normalize(input.temperature, 'temperature') +
    WEIGHTS.humidity * normalize(input.humidity, 'humidity') +
    WEIGHTS.rainfall * normalize(input.rainfall, 'rainfall') +
    WEIGHTS.elevation * normalize(input.elevation, 'elevation');

  return Math.round(clamp(score, 0, 100));
}

export function getGrade(score: number): string {
  if (score >= 85) return 'A';
  if (score >= 75) return 'B+';
  if (score >= 65) return 'B';
  if (score >= 55) return 'C+';
  return 'C';
}

export function getRiskLevel(score: number): string {
  if (score >= 75) return 'Low';
  if (score >= 55) return 'Med';
  return 'High';
}

// ─── Soil Scoring ─────────────────────────────────────────────
// These IDs represent the app's ribbon-test outcomes:
// sandy = no ribbon; loam = short ribbon; silt = medium ribbon;
// clay = long ribbon.
export type SoilType = 'loam' | 'clay' | 'silt' | 'sandy';

const SOIL_BASE_SCORES: Record<SoilType, number> = {
  loam: 90,
  clay: 50,
  silt: 65,
  sandy: 35,
};

export function getSoilScore(type: SoilType, ph: number): number {
  const base = SOIL_BASE_SCORES[type];
  if (base === undefined || !Number.isFinite(ph) || ph < 0 || ph > 14) return 0;

  // Keep the existing app scoring rule: pH 7 receives a +10 bonus;
  // other pH selections receive a -10 adjustment.
  const adjusted = base + (ph === 7 ? 10 : -10);
  return clamp(Math.round(adjusted), 0, 100);
}

export function getSoilVerdict(type: SoilType, ph: number): string {
  const score = getSoilScore(type, ph);

  if (score >= 85) return 'Excellent soil conditions for citrus growth.';
  if (score >= 70) return 'Good soil conditions with minor improvements needed.';
  if (score >= 55) return 'Moderately suitable soil. Soil improvements recommended.';
  return 'Poor soil conditions. Significant improvement is needed.';
}

// ─── Leaf Scoring ─────────────────────────────────────────────
// Values now match the normalized leaf classes used by the backend,
// expressed as percentages for the app UI.
export type LeafCondition =
  | 'healthy'
  | 'insect_bites'
  | 'nutrient_deficiency'
  | 'general_disease'
  | 'physical_damage';

export interface LeafAssessment {
  status: string;
  score: number;
  rec: string;
  actions: string[];
}

export const LEAF_DATA: Record<LeafCondition, LeafAssessment> = {
  healthy: {
    status: 'Healthy Foliage',
    score: 100,
    rec: 'The leaf was classified as healthy, with no major visible signs of disease, pest damage, or nutrient stress. This is a positive leaf-condition finding, but it does not by itself guarantee overall cultivation suitability.',
    actions: [
      'Continue regular monitoring of all canopy levels.',
      'Maintain suitable watering and drainage.',
      'Continue appropriate fertilization based on soil needs.',
      'Inspect new leaves regularly for early symptoms.',
    ],
  },
  insect_bites: {
    status: 'Possible Insect Damage',
    score: 65,
    rec: 'The leaf shows patterns that may be associated with insect or pest damage. Inspect the plant to confirm whether active pest feeding is occurring before treatment.',
    actions: [
      'Inspect both sides of the leaves for insects or eggs.',
      'Check stems and young shoots for pest activity.',
      'Look for webbing, sticky residue, or additional bite marks.',
      'Monitor whether new leaves develop similar damage.',
    ],
  },
  nutrient_deficiency: {
    status: 'Possible Nutrient Deficiency',
    score: 65,
    rec: 'Leaf discoloration may indicate nutrient stress. Soil pH, drainage, and nutrient availability should be checked before applying additional fertilizer.',
    actions: [
      'Check soil pH.',
      'Check whether the soil is waterlogged or poorly drained.',
      'Observe whether yellowing occurs mainly on older or newer leaves.',
      'Review recent fertilization practices.',
      'Monitor newly developed leaves for improvement.',
    ],
  },
  general_disease: {
    status: 'Possible Disease or Stress',
    score: 50,
    rec: 'The leaf shows symptoms that may be associated with disease or environmental stress. The visual classification is an initial indication and does not confirm a particular pathogen.',
    actions: [
      'Inspect nearby leaves for similar symptoms.',
      'Check for lesions, spots, discoloration, or abnormal growth.',
      'Inspect the underside of the leaf.',
      'Check watering and drainage conditions.',
      'Monitor whether symptoms are spreading.',
      'Consult an agricultural specialist if symptoms worsen.',
    ],
  },
  physical_damage: {
    status: 'Physical Damage',
    score: 50,
    rec: 'The leaf shows signs that may be caused by physical or structural damage rather than a confirmed biological disease.',
    actions: [
      'Inspect the plant for broken branches or damaged shoots.',
      'Check whether the damage is localized or spreading.',
      'Avoid further mechanical damage during maintenance.',
      'Continue monitoring new leaves for abnormal symptoms.',
    ],
  },
};

// ─── Leaf Confidence ──────────────────────────────────────────
// Confidence describes the model's certainty in a classification. It is not
// the same as the leaf health score.
export function getConfidenceLevel(confidence: number): string {
  if (confidence >= 80) return 'High';
  if (confidence >= 60) return 'Moderate';
  return 'Low';
}

export function getConfidenceMessage(confidence: number): string {
  if (confidence >= 80) return 'The model has high confidence in this prediction.';
  if (confidence >= 60) return 'The model has moderate confidence. Additional inspection is recommended.';
  return 'The model has low confidence. Treat this result as an initial indication only.';
}

// ─── Existing Smart Recommendation Engine ─────────────────────
export interface RecommendationInput {
  leafCondition: LeafCondition;
  confidence: number;
  soilType: SoilType;
  soilPh: number;
  climateScore: number;
}

export function getSmartRecommendation(input: RecommendationInput): string[] {
  const recommendations: string[] = [];
  const { leafCondition, confidence, soilType, soilPh, climateScore } = input;
  const leafData = LEAF_DATA[leafCondition];

  if (leafData) recommendations.push(leafData.rec);

  if (confidence < 60) {
    recommendations.push(
      'The model confidence is low. Inspect additional leaves before making corrective decisions.',
    );
  }

  if (leafCondition === 'nutrient_deficiency') {
    if (soilPh < 6 || soilPh > 7) {
      recommendations.push(
        'The soil pH is outside the preferred 6.0-7.0 assessment range. Confirm the reading with a reliable soil test before choosing an amendment.',
      );
    }

    if (soilType === 'sandy') {
      recommendations.push(
        'The no-ribbon result is consistent with sandy soil, which may retain less water and fewer nutrients. Suitable organic matter may help improve retention.',
      );
    }

    if (soilType === 'clay') {
      recommendations.push(
        'The long-ribbon result may indicate heavy clay soil. Check drainage because prolonged saturation can affect root conditions.',
      );
    }

    recommendations.push(
      'Review recent fertilization practices before applying additional nutrients.',
    );
  }

  if (leafCondition === 'insect_bites') {
    recommendations.push(
      'Inspect the underside of leaves, stems, and young shoots for insects, eggs, webbing, or sticky residue.',
    );
    recommendations.push(
      'Monitor newly developed leaves to determine whether the damage is continuing.',
    );
  }

  if (leafCondition === 'general_disease') {
    recommendations.push(
      'Inspect nearby leaves and new growth for similar symptoms to determine whether the condition is spreading.',
    );
    if (climateScore < 55) {
      recommendations.push(
        'The computed climate score is low. Review temperature, humidity, rainfall data period, and drainage before deciding on corrective actions.',
      );
    }
  }

  if (leafCondition === 'physical_damage') {
    recommendations.push(
      'Inspect the plant for broken branches, mechanical injury, or other sources of physical damage.',
    );
  }

  if (leafCondition === 'healthy') {
    recommendations.push(
      'Continue monitoring the plant regularly, especially newly developed leaves.',
    );
  }

  return [...new Set(recommendations)];
}

// ─── Soil + Temperature Rule Engine ───────────────────────────
// These are advisory condition rules, separate from the final weighted score.

export interface SoilClimateConditionInput {
  temperature: number; // °C, current observed weather temperature
  humidity: number;    // %, current relative humidity
  soilType: SoilType;  // app ribbon-test category
  soilPh: number;      // selected soil pH
}

export interface SoilClimateConditionResult {
  level: 'Critical' | 'Warning' | 'Favorable';
  title: string;
  risks: string[];
  recommendations: string[];
}

export function getSoilClimateConditionRecommendations(
  input: SoilClimateConditionInput,
): SoilClimateConditionResult {
  const { temperature, humidity, soilType, soilPh } = input;
  const risks: string[] = [];
  const recommendations: string[] = [];

  if (
    !Number.isFinite(temperature) ||
    !Number.isFinite(humidity) ||
    !Number.isFinite(soilPh) ||
    humidity < 0 || humidity > 100 ||
    soilPh < 0 || soilPh > 14
  ) {
    return {
      level: 'Warning',
      title: 'Assessment Inputs Need Checking',
      risks: ['One or more temperature, humidity, or soil pH inputs are invalid.'],
      recommendations: ['Verify the weather reading and soil pH before using this condition assessment.'],
    };
  }

  // Align preferred bands with the MCDA OPTIMAL settings above.
  const extremeTemperature = temperature < 20 || temperature > 40;
  const marginalTemperature =
    (temperature >= 20 && temperature < 23) ||
    (temperature > 30 && temperature <= 40);
  const favorableTemperature = temperature >= 23 && temperature <= 30;

  const acidic = soilPh < 6;
  const stronglyAcidic = soilPh <= 5.5;
  const alkaline = soilPh > 7;
  const favorablePh = soilPh >= 6 && soilPh <= 7;

  const noRibbonSandySoil = soilType === 'sandy';
  const shortRibbonSoil = soilType === 'loam';
  const mediumRibbonSoil = soilType === 'silt';
  const longRibbonClaySoil = soilType === 'clay';

  // Critical combination requested for the project:
  // extreme temperature + pH outside 6-7 + sandy/no-ribbon or clay/long ribbon.
  const criticalCombination =
    extremeTemperature &&
    (acidic || alkaline) &&
    (noRibbonSandySoil || longRibbonClaySoil);

  if (extremeTemperature) {
    risks.push(
      temperature > 40
        ? 'Extreme heat may increase water stress and may cause wilting, leaf scorch, or leaf drop.'
        : 'Temperature below 20°C may cause cold stress or slow growth.',
    );
    recommendations.push(
      'Assess whether the site can protect the plant from temperature extremes before planting or continuing cultivation.',
    );
  } else if (marginalTemperature) {
    risks.push(
      'Temperature is outside the preferred 23-30°C assessment range. Growth may be affected, especially if soil or moisture conditions are also unfavorable.',
    );
    recommendations.push(
      'Monitor new growth and root-zone moisture while temperatures remain outside the preferred assessment range.',
    );
  } else if (favorableTemperature) {
    recommendations.push(
      'Temperature is within the preferred 23-30°C assessment range. Continue routine plant and soil-moisture monitoring.',
    );
  }

  if (criticalCombination) {
    risks.push(
      'High-priority combined-stress risk: extreme temperature, soil pH outside 6.0-7.0, and a no-ribbon sandy or long-ribbon clay result were recorded together.',
    );
    recommendations.push(
      'Prioritize confirming soil pH, checking root-zone moisture and drainage, and addressing the most severe site limitations before relying on routine maintenance alone.',
    );
  }

  if (noRibbonSandySoil) {
    risks.push(
      'No ribbon formed: the result may indicate sandy soil with lower water and nutrient retention.',
    );
    recommendations.push(
      'Add suitable organic matter where appropriate, monitor soil moisture frequently, and base nutrient applications on soil-test results.',
    );
  }

  if (shortRibbonSoil) {
    recommendations.push(
      'Short ribbon result recorded: continue monitoring soil moisture and drainage, and confirm texture through a more complete soil test if the result is uncertain.',
    );
  }

  if (mediumRibbonSoil) {
    recommendations.push(
      'Medium ribbon result recorded: maintain balanced soil moisture and monitor drainage and plant response.',
    );
  }

  if (longRibbonClaySoil) {
    risks.push(
      'Long ribbon: the result may indicate heavy clay soil, which can drain slowly and limit oxygen around roots when compacted or waterlogged.',
    );
    recommendations.push(
      'Check drainage and root-zone aeration. Avoid excessive irrigation and prolonged waterlogging.',
    );
  }

  if (alkaline) {
    risks.push(
      'Soil pH is above the preferred 6.0-7.0 assessment range and may limit availability of some nutrients.',
    );
    recommendations.push(
      'Confirm pH with a reliable soil test and choose any amendment based on the test rather than applying corrective materials blindly.',
    );
  }

  if (acidic) {
    risks.push(
      stronglyAcidic
        ? 'Strongly acidic soil may contribute to nutrient imbalance and, depending on the soil, possible root-zone toxicity.'
        : 'Acidic soil is below the preferred 6.0-7.0 assessment range and may affect nutrient balance.',
    );
    recommendations.push(
      'Confirm pH with a reliable soil test before applying lime or another amendment. Avoid large pH corrections based only on a household vinegar/baking-soda test.',
    );
  }

  if (marginalTemperature && noRibbonSandySoil) {
    recommendations.push(
      'Temperature outside the preferred range combined with a no-ribbon sandy result may increase moisture stress. Check root-zone moisture more often during hot or dry periods.',
    );
  }

  if (marginalTemperature && longRibbonClaySoil) {
    recommendations.push(
      'Temperature outside the preferred range combined with a long-ribbon clay result makes drainage and careful watering especially important.',
    );
  }

  if (humidity < 75 || humidity > 85) {
    risks.push(
      humidity < 75
        ? 'Relative humidity is below the preferred 75-85% assessment range.'
        : 'Relative humidity is above the preferred 75-85% assessment range; monitor foliage and local disease pressure.',
    );
    recommendations.push(
      humidity > 85
        ? 'Maintain airflow around the canopy and avoid unnecessary leaf wetness.'
        : 'Monitor soil moisture during dry-air periods and irrigate according to actual soil moisture needs.',
    );
  }

  // Keep the project's favorable reference combination explicit.
  const favorableCombination =
    favorableTemperature &&
    humidity >= 75 &&
    humidity <= 85 &&
    favorablePh &&
    mediumRibbonSoil;

  if (favorableCombination) {
    recommendations.push(
      'This input combination matches the proposed favorable reference conditions: temperature 23-30°C, relative humidity 75-85%, pH 6.0-7.0, and a medium-ribbon result. Continue monitoring moisture, drainage, and plant condition.',
    );
  }

  const uniqueRisks = [...new Set(risks)];
  const uniqueRecommendations = [...new Set(recommendations)];

  let level: SoilClimateConditionResult['level'] = 'Warning';
  let title = 'Growing Conditions Need Attention';

  if (criticalCombination) {
    level = 'Critical';
    title = 'Critical Plant Stress Risk';
  } else if (favorableCombination && uniqueRisks.length === 0) {
    level = 'Favorable';
    title = 'Favorable Temperature and Soil Combination';
  }

  return {
    level,
    title,
    risks: uniqueRisks,
    recommendations: uniqueRecommendations,
  };
}
