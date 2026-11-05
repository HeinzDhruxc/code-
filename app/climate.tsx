import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
  AppState,
} from 'react-native';
import * as Location from 'expo-location';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Polyline } from 'react-native-svg';
import { Colors } from '../constants/Colors';
import { useTheme } from '../context/themecontext';
import { StepBar } from '../components/StepBar';
import { SectionCard } from '../components/SectionCard';
import { CTAButton } from '../components/CTAButton';
import { getCurrentWeather } from '../services/weather';
import { getSoilClimateConditionRecommendations } from '../services/scoring';
import type { SoilType } from '../services/scoring';

type WeatherData = {
  city: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  wind: number;
  description: string;
  /** Current-condition precipitation from the weather service; not annual rainfall. */
  rainfall: number;
};

type RouteValue = string | string[] | undefined;

type ClimateParams = {
  leafScore?: RouteValue;
  leafLabel?: RouteValue;
  leafAssessments?: RouteValue;
  soilScore?: RouteValue;
  soilType?: RouteValue;
  ph?: RouteValue;
};

// Keep this URL in sync with the currently running backend tunnel.
// Temporary ngrok URLs can change when the tunnel is restarted.
const API_BASE_URL = 'https://facecloth-famine-unjustly.ngrok-free.dev';

function firstParam(value: RouteValue): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

function parseFiniteNumber(value: RouteValue, fallback: number): number {
  const raw = firstParam(value).trim();
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function parseLeafAssessments(value: RouteValue): unknown[] {
  const raw = firstParam(value).trim();
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && typeof parsed === 'object') return [parsed];
    return [];
  } catch (error) {
    console.warn('Could not parse leafAssessments route parameter:', error);
    return [];
  }
}

/**
 * The local guidance helper uses the four broad UI categories. Keep this
 * separate from the canonical label sent to the Python scoring API.
 */
function soilTypeForLocalRules(value: RouteValue): SoilType {
  const normalized = firstParam(value)
    .toLowerCase()
    .replace(/[_-]/g, ' ')
    .trim();

  if (normalized === 'sandy' || normalized === 'sand' || normalized === 'sandy loam') {
    return 'sandy';
  }
  if (normalized === 'silt' || normalized === 'silt loam') {
    return 'silt';
  }
  if (normalized === 'clay' || normalized === 'clay loam') {
    return 'clay';
  }
  if (normalized === 'loam') return 'loam';

  // This fallback is only for the local guidance helper. The API payload
  // uses the original value below and does not silently assume loam.
  return 'loam';
}

/** Map known app labels to labels understood by the backend scorer. */
function soilTypeForBackend(value: RouteValue): string {
  const normalized = firstParam(value)
    .toLowerCase()
    .replace(/[_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const mapping: Record<string, string> = {
    sandy: 'sand',
    sand: 'sand',
    loam: 'loam',
    silt: 'silt',
    'sandy loam': 'sandy loam',
    'silt loam': 'silt loam',
    clay: 'clay',
    'clay loam': 'clay loam',
  };

  return mapping[normalized] ?? '';
}

function getWeatherIcon(description: string): string {
  switch (description.toLowerCase()) {
    case 'clear':
      return '☀️';
    case 'partly cloudy':
      return '🌤️';
    case 'cloudy':
      return '☁️';
    case 'rain':
      return '🌧️';
    case 'thunderstorm':
      return '⛈️';
    default:
      return '🌤️';
  }
}

function normalizeFraction(value: unknown, fallback: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  const fraction = parsed > 1 ? parsed / 100 : parsed;
  return Math.max(0, Math.min(fraction, 1));
}

export default function ClimateScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const params = useLocalSearchParams<ClimateParams>();

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [locationOff, setLocationOff] = useState(false);
  const [weatherError, setWeatherError] = useState('');
  const [weatherRefresh, setWeatherRefresh] = useState(0);
  const weatherRequestInProgress = useRef(false);
  const hasLoadedWeatherSuccessfully = useRef(false);

  const leafScore = parseFiniteNumber(params.leafScore, 0);
  const leafLabel = firstParam(params.leafLabel);
  const leafAssessments = parseLeafAssessments(params.leafAssessments);
  const soilType = soilTypeForLocalRules(params.soilType);
  const backendSoilType = soilTypeForBackend(params.soilType);
  const soilPhRaw = firstParam(params.ph).trim();
  const soilPh = soilPhRaw ? Number(soilPhRaw) : Number.NaN;

  const loadWeather = useCallback(async (isMounted: () => boolean) => {
    if (weatherRequestInProgress.current) return;
    weatherRequestInProgress.current = true;
    setWeatherError('');

    try {
      const locationEnabled = await Location.hasServicesEnabledAsync();

      if (!locationEnabled) {
        if (isMounted()) {
          setLocationOff(true);
          setWeather(null);
        }
        hasLoadedWeatherSuccessfully.current = false;
        return;
      }

      if (isMounted()) setLocationOff(false);

      const data = await getCurrentWeather();
      if (!isMounted()) return;

      if (data && Number.isFinite(Number(data.temperature)) && Number.isFinite(Number(data.humidity))) {
        setWeather(data);
        setWeatherError('');
        hasLoadedWeatherSuccessfully.current = true;
      } else {
        setWeather(null);
        setWeatherError('The weather service returned incomplete weather data. Please try again.');
      }
    } catch (error) {
      console.log('Location/Weather Error:', error);
      if (isMounted()) {
        setWeatherError(
          hasLoadedWeatherSuccessfully.current
            ? 'Unable to refresh weather. Please check your connection and try again.'
            : 'Citruspecs could not retrieve weather data. Please check location permission and your internet connection.',
        );
      }
    } finally {
      weatherRequestInProgress.current = false;
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const isMounted = () => mounted;

    void loadWeather(isMounted);
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') void loadWeather(isMounted);
    });

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, [loadWeather, weatherRefresh]);

  const retryWeather = () => {
    setWeatherError('');
    setWeatherRefresh((value) => value + 1);
  };

  if (locationOff) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
        <View style={styles.locationContainer}>
          <Text style={{ fontSize: 50 }}>⚠️</Text>
          <Text style={[styles.locationTitle, { color: theme.textPrimary }]}>Location is Off</Text>
          <Text style={[styles.locationDescription, { color: theme.textSecondary }]}>
            Please turn on your device location so Citruspecs can detect your environment and retrieve weather data.
          </Text>
          <TouchableOpacity onPress={() => Linking.openSettings()} style={styles.locationButton}>
            <Text style={styles.locationButtonText}>Turn On Location</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={retryWeather} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Check Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!weather) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
        <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
          <Text style={{ color: theme.textSecondary, textAlign: 'center' }}>
            {weatherError || 'Loading weather...'}
          </Text>
          {!!weatherError && (
            <TouchableOpacity onPress={retryWeather} style={styles.retryButton}>
              <Text style={styles.retryButtonText}>Try Again</Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    );
  }

  if (!backendSoilType || !Number.isFinite(soilPh) || soilPh < 0 || soilPh > 14) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
        <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
          <Text style={{ color: theme.textPrimary, textAlign: 'center', fontSize: 18, fontWeight: '700' }}>
            Soil assessment data is incomplete
          </Text>
          <Text style={{ color: theme.textSecondary, textAlign: 'center', marginTop: 10, lineHeight: 22 }}>
            Go back to the soil assessment and confirm that a supported soil type and a pH value from 0 to 14 were recorded. Citruspecs will not assume a default pH because that could change your suitability score.
          </Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Back to Soil Assessment</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // This is a separate, immediate rule-based summary for this page.
  // The final weighted score and full recommendations come from the backend.
  const conditionResult = getSoilClimateConditionRecommendations({
    temperature: weather.temperature,
    humidity: weather.humidity,
    soilType,
    soilPh,
  });

  async function handleContinue() {
    if (!weather) return;

    if (!backendSoilType) {
      Alert.alert(
        'Soil Type Missing or Unsupported',
        'Please go back to the soil assessment and choose a recognized soil texture before generating the report.',
        [{ text: 'OK' }],
      );
      return;
    }

    if (!Number.isFinite(soilPh) || soilPh < 0 || soilPh > 14) {
      Alert.alert('Invalid Soil pH', 'Please go back and check the recorded soil pH value.', [{ text: 'OK' }]);
      return;
    }

    const currentWeather = weather;
    try {
      // Accept either a percentage (e.g. 65) or a normalized value (e.g. 0.65).
      const leafScoreForBackend = normalizeFraction(leafScore, 0);

      // Elevation is optional. Do not invent an elevation when location lookup fails.
      let elevation: number | null = null;
      try {
        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (
          typeof position.coords.altitude === 'number' &&
          Number.isFinite(position.coords.altitude)
        ) {
          elevation = position.coords.altitude;
        }
      } catch (locationError) {
        console.log('Could not retrieve elevation:', locationError);
      }

      const payload = {
        leafScore: leafScoreForBackend,
        leafScoreNormalized: leafScoreForBackend,
        leafLabel,
        leafAssessments,
        soilType: backendSoilType,
        ph: soilPh,
        temperature: Number(currentWeather.temperature),
        humidity: Number(currentWeather.humidity),
        rainfall: Number(currentWeather.rainfall) || 0,
        // Current-weather precipitation is not annual rainfall. This label
        // prevents the backend from comparing a short-term reading with an
        // annual target such as 1,500–2,500 mm/year.
        rainfallPeriod: 'current',
        rainfallUnit: 'current',
        elevation,
      };

      console.log('Sending assessment to Python backend:', {
        ...payload,
        leafAssessmentsCount: leafAssessments.length,
      });

      const response = await fetch(`${API_BASE_URL}/analyze-soil-climate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(payload),
      });

      const responseText = await response.text();
      let data: any;
      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          `The backend did not return JSON (HTTP ${response.status}). Check that the backend URL is current and the server is running.`,
        );
      }

      if (!response.ok || data.status === 'error') {
        const missingFields = Array.isArray(data.missingFields)
          ? ` Missing fields: ${data.missingFields.join(', ')}.`
          : '';
        throw new Error(`${data.message || data.error || `Backend error: ${response.status}`}${missingFields}`);
      }

      const finalScore = Number(data.score);
      const backendLeafScore = Number(data.leafScore);
      const backendSoilScore = Number(data.soilScore);
      const backendClimateScore = Number(data.climateScore);

      const validScores = [finalScore, backendLeafScore, backendSoilScore, backendClimateScore]
        .every((score) => Number.isFinite(score) && score >= 0 && score <= 100);

      if (!validScores) {
        throw new Error('The backend returned a score outside the valid 0–100 range. Check the active Main.py version.');
      }

      const decision = String(
        data.decision ??
          (finalScore >= 80
            ? 'High Suitability'
            : finalScore >= 60
              ? 'Moderate Suitability'
              : 'Low Suitability'),
      );

      const asStringArray = (value: unknown): string[] =>
        Array.isArray(value)
          ? value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          : [];

      const strengths = asStringArray(data.strengths);
      const recommendations = asStringArray(data.recommendations);
      const risks = asStringArray(data.risks);

      // Pass both public percentage values and normalized fractions. The result
      // page can prefer the normalized fields for the gauge and percentage fields
      // for display, avoiding a 100x scale mismatch.
      const finalNormalized = normalizeFraction(data.scoreNormalized, finalScore / 100);
      const leafNormalized = normalizeFraction(data.leafScoreNormalized, backendLeafScore / 100);
      const soilNormalized = normalizeFraction(data.soilScoreNormalized, backendSoilScore / 100);
      const climateNormalized = normalizeFraction(data.climateScoreNormalized, backendClimateScore / 100);

      console.log('========== BACKEND ASSESSMENT ==========');
      console.log('Leaf score (%):', backendLeafScore);
      console.log('Soil score (%):', backendSoilScore);
      console.log('Climate score (%):', backendClimateScore);
      console.log('Final score (%):', finalScore);
      console.log('Decision:', decision);
      console.log('Strengths:', strengths.length);
      console.log('Recommendations:', recommendations.length);
      console.log('Risks:', risks.length);
      console.log('Score notes:', data.scoreNotes ?? []);
      console.log('========================================');

      router.push({
        pathname: '/result',
        params: {
          finalScore: String(finalScore),
          scoreNormalized: String(finalNormalized),
          verdict: decision,
          leafScore: String(backendLeafScore),
          leafScoreNormalized: String(leafNormalized),
          soilScore: String(backendSoilScore),
          soilScoreNormalized: String(soilNormalized),
          climateScore: String(backendClimateScore),
          climateScoreNormalized: String(climateNormalized),
          strengths: JSON.stringify(strengths),
          recommendations: JSON.stringify(recommendations),
          risks: JSON.stringify(risks),
          location: currentWeather.city,
          conditionLevel: conditionResult.level,
          conditionTitle: conditionResult.title,
          temperature: String(currentWeather.temperature),
          humidity: String(currentWeather.humidity),
          soilType: backendSoilType,
          ph: String(soilPh),
        },
      });
    } catch (error) {
      console.error('Backend assessment failed:', error);
      Alert.alert(
        'Assessment Failed',
        error instanceof Error
          ? `Citruspecs could not complete the assessment: ${error.message}`
          : 'Citruspecs could not connect to the backend. Check your internet connection and backend URL.',
        [{ text: 'OK' }],
      );
    }
  }

  const conditionColor = conditionResult.level === 'Critical'
    ? '#B42318'
    : conditionResult.level === 'Favorable'
      ? '#24743B'
      : '#925C0B';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: theme.surfaceSecondary }]}
        >
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={theme.textPrimary} strokeWidth={2} strokeLinecap="round">
            <Polyline points="15,18 9,12 15,6" />
          </Svg>
        </TouchableOpacity>
        <View>
          <Text style={[styles.pageTitle, { color: theme.textPrimary }]}>Environmental Variables</Text>
          <Text style={[styles.pageSub, { color: theme.textMuted }]}>Step 3 of 3</Text>
        </View>
      </View>

      <StepBar total={3} current={3} />

      <ScrollView style={[styles.body, { backgroundColor: theme.background }]} showsVerticalScrollIndicator={false}>
        <View style={[styles.weatherCard, { backgroundColor: theme.hero }]}>
          <Text style={styles.city}>📍 {weather.city}</Text>
          <Text style={styles.updated}>Updated just now</Text>
          <Text style={styles.weatherIcon}>{getWeatherIcon(weather.description)}</Text>
          <Text style={styles.temp}>{weather.temperature}°</Text>
          <Text style={styles.condition}>{weather.description}</Text>
          <Text style={styles.feels}>Feels like {weather.feelsLike}°</Text>
          <Text style={styles.wind}>💨 Wind {weather.wind} km/h</Text>
        </View>

        <SectionCard label="Citrus Suitability Conditions">
          <Text style={[styles.statusTitle, { color: conditionColor }]}>{conditionResult.title}</Text>
          <Text style={[styles.statusText, { color: theme.textSecondary }]}>
            Temperature: {weather.temperature}°C · Humidity: {weather.humidity}%{'\n'}
            Soil pH: {soilPh} · Soil category: {firstParam(params.soilType) || 'Not provided'}
          </Text>
          <Text style={[styles.statusText, { color: theme.textSecondary, marginTop: 8 }]}>
            This is a rule-based risk summary, separate from the final weighted suitability score.
          </Text>
        </SectionCard>

        <SectionCard label="Assessment Reference Ranges">
          <View style={styles.rangeRow}>
            <Text style={styles.rangeIcon}>🌡️</Text>
            <Text style={[styles.rangeText, { color: theme.textSecondary }]}>Preferred temperature used by the score: 23–30°C</Text>
          </View>
          <View style={styles.rangeRow}>
            <Text style={styles.rangeIcon}>💧</Text>
            <Text style={[styles.rangeText, { color: theme.textSecondary }]}>Preferred relative humidity used by the score: 75–85%</Text>
          </View>
          <View style={styles.rangeRow}>
            <Text style={styles.rangeIcon}>🧪</Text>
            <Text style={[styles.rangeText, { color: theme.textSecondary }]}>Preferred soil pH used by the score: 6.0–7.0. Soil texture is assessed separately.</Text>
          </View>
          <Text style={[styles.statusText, { color: theme.textSecondary, marginTop: 4 }]}>
            The displayed weather is current weather. It is not treated as annual rainfall in the suitability score.
          </Text>
        </SectionCard>

        {conditionResult.risks.length > 0 && (
          <SectionCard label="Detected Risks">
            {conditionResult.risks.map((risk, index) => (
              <View key={`risk-${index}`} style={[styles.listCard, { backgroundColor: theme.surfaceSecondary, borderColor: theme.border }]}>
                <Text style={[styles.listText, { color: conditionColor }]}>⚠️ {risk}</Text>
              </View>
            ))}
          </SectionCard>
        )}

        <SectionCard label="Recommendations">
          {conditionResult.recommendations.length > 0 ? (
            conditionResult.recommendations.map((recommendation, index) => (
              <View key={`recommendation-${index}`} style={[styles.listCard, { backgroundColor: theme.surfaceSecondary, borderColor: theme.border }]}>
                <Text style={[styles.listTitle, { color: theme.textPrimary }]}>Recommendation {index + 1}</Text>
                <Text style={[styles.listText, { color: theme.textSecondary }]}>{recommendation}</Text>
              </View>
            ))
          ) : (
            <Text style={[styles.statusText, { color: theme.textSecondary }]}>
              No specific rule was triggered. Continue monitoring plant health, soil moisture, and drainage.
            </Text>
          )}
        </SectionCard>

        <CTAButton label="Generate Full Report →" onPress={handleContinue} />
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageTitle: { fontSize: 17, fontWeight: '500' },
  pageSub: { fontSize: 12 },
  body: { flex: 1, padding: 20 },
  weatherCard: {
    borderRadius: 24,
    paddingVertical: 30,
    paddingHorizontal: 24,
    marginBottom: 24,
    alignItems: 'center',
  },
  weatherIcon: { fontSize: 70, marginBottom: 10 },
  city: { color: Colors.white, fontSize: 16, marginBottom: 10 },
  updated: { color: Colors.white, opacity: 0.8, fontSize: 13, marginBottom: 20 },
  temp: { fontSize: 72, fontWeight: '700', color: Colors.white },
  condition: { color: Colors.white, fontSize: 18, marginTop: 4 },
  feels: { color: Colors.white, opacity: 0.9, marginTop: 8 },
  wind: { color: Colors.white, marginTop: 8, fontSize: 15 },
  statusTitle: { fontSize: 18, fontWeight: '700', textAlign: 'center', marginTop: 8 },
  statusText: { textAlign: 'center', marginTop: 8, lineHeight: 22, fontSize: 14 },
  listCard: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 10 },
  listTitle: { fontSize: 14, fontWeight: '700', marginBottom: 6 },
  listText: { fontSize: 14, lineHeight: 22 },
  locationContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 30 },
  locationTitle: { fontSize: 20, fontWeight: '700', textAlign: 'center', marginTop: 15 },
  locationDescription: { fontSize: 15, textAlign: 'center', marginTop: 10 },
  locationButton: { backgroundColor: Colors.green600, paddingHorizontal: 25, paddingVertical: 14, borderRadius: 12, marginTop: 20 },
  locationButtonText: { color: '#FFFFFF', fontWeight: '600' },
  retryButton: { backgroundColor: Colors.green600, paddingHorizontal: 25, paddingVertical: 12, borderRadius: 12, marginTop: 16 },
  retryButtonText: { color: '#FFFFFF', fontWeight: '600' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  rangeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  rangeIcon: { width: 34, fontSize: 22, textAlign: 'center', marginRight: 8 },
  rangeText: { flex: 1, fontSize: 15, lineHeight: 24 },
});
