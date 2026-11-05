import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from "react-native";
import { useTheme } from "../context/themecontext";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle } from "react-native-svg";
import { Colors } from "../constants/Colors";
import { CTAButton } from "../components/CTAButton";
import { saveReport } from "../services/reports";

type RouteValue = string | string[] | undefined;

function firstParam(value: RouteValue): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

/**
 * Accepts either a percentage (e.g. 86.5) or a normalized value (e.g. 0.865).
 * Returns null for absent, non-finite, or out-of-range values.
 */
function parsePercentage(value: RouteValue): number | null {
  const raw = firstParam(value).trim();
  if (!raw) return null;

  let parsed = Number(raw);
  if (!Number.isFinite(parsed)) return null;

  // Backward compatibility: 0..1 values are treated as normalized fractions.
  if (parsed >= 0 && parsed <= 1) parsed *= 100;

  if (parsed < 0 || parsed > 100) return null;
  return parsed;
}

function parseStringArray(value: RouteValue): string[] {
  const raw = firstParam(value).trim();
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean);
    }
    if (typeof parsed === "string" && parsed.trim()) return [parsed.trim()];
    return [];
  } catch {
    // Graceful fallback for a single recommendation passed as plain text.
    return [raw];
  }
}

function formatPercent(score: number | null): string {
  if (score === null || !Number.isFinite(score)) return "—";
  return `${Number(score.toFixed(1))}%`;
}

function BigGauge({ score }: { score: number | null }) {
  const size = 160;
  const strokeWidth = 12;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  const hasValidScore = score !== null && Number.isFinite(score) && score >= 0 && score <= 100;
  // Clamp the visual arc so invalid data can never create a negative SVG offset.
  const visualScore = hasValidScore ? Math.max(0, Math.min(score, 100)) : 0;
  const offset = circumference - (visualScore / 100) * circumference;

  return (
    <View style={{ width: size, height: size }}>
      <Svg
        width={size}
        height={size}
        style={{ transform: [{ rotate: "-90deg" }] }}
      >
        <Circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth={strokeWidth}
        />
        <Circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.9)"
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </Svg>

      <View style={[StyleSheet.absoluteFill, styles.gaugeCenter]}>
        <Text style={styles.gaugePct}>
          {hasValidScore ? formatPercent(score).replace("%", "") : "—"}
        </Text>
        <Text style={styles.gaugeUnit}>Suitable</Text>
      </View>
    </View>
  );
}

function PillarCard({
  score,
  label,
  color,
}: {
  score: number | null;
  label: string;
  color: string;
}) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.pillarCard,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <Text style={[styles.pillarScore, { color }]}>{formatPercent(score)}</Text>
      <Text style={[styles.pillarLabel, { color: theme.textMuted }]}>
        {label}
      </Text>
    </View>
  );
}

function RecommendationCard({
  verdict,
  recommendations,
}: {
  verdict: string;
  recommendations: string[];
}) {
  const { theme } = useTheme();
  const normalizedVerdict = verdict.toLowerCase();

  let accentColor = Colors.green600;
  let icon = "✓";
  let title = "Good Conditions";

  if (normalizedVerdict === "unknown" || normalizedVerdict.trim() === "") {
    accentColor = Colors.amber400;
    icon = "!";
    title = "Results Unknown";
  } else if (
    normalizedVerdict.includes("warning") ||
    normalizedVerdict.includes("moderate")
  ) {
    accentColor = Colors.amber400;
    icon = "!";
    title = "Conditions Need Attention";
  } else if (
    normalizedVerdict.includes("action") ||
    normalizedVerdict.includes("low")
  ) {
    accentColor = Colors.danger;
    icon = "!";
    title = "Action Recommended";
  }

  return (
    <View style={styles.recommendationCard}>
      <View style={[styles.recommendationHeader, { backgroundColor: accentColor }]}>
        <View style={styles.recommendationIcon}>
          <Text style={styles.recommendationIconText}>{icon}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.recommendationTitle}>Recommendations</Text>
          <Text style={styles.recommendationSubtitle}>{title}</Text>
        </View>
      </View>

      <View style={[styles.recommendationBody, { backgroundColor: theme.surfaceSecondary }]}>
        {recommendations.length > 0 ? (
          recommendations.map((item, index) => (
            <View key={`${index}-${item.slice(0, 24)}`} style={styles.recommendationItem}>
              <View style={[styles.recommendationBullet, { backgroundColor: accentColor }]} />
              <Text style={[styles.recommendationText, { color: theme.textPrimary }]}>
                {item}
              </Text>
            </View>
          ))
        ) : (
          <Text style={[styles.recommendationText, { color: theme.textSecondary }]}>
            No specific corrective action was returned. Continue monitoring leaf
            condition, soil moisture, drainage, and local weather.
          </Text>
        )}
      </View>
    </View>
  );
}

function InformationList({
  title,
  items,
  type,
}: {
  title: string;
  items: string[];
  type: "strength" | "risk";
}) {
  const { theme } = useTheme();
  if (items.length === 0) return null;

  const isRisk = type === "risk";
  const iconBackground = isRisk ? "#FDECEC" : "#EAF7EE";
  const iconColor = isRisk ? Colors.danger : Colors.green600;

  return (
    <View
      style={[
        styles.infoCard,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.infoHeader}>
        <View style={[styles.infoIcon, { backgroundColor: iconBackground }]}>
          <Text style={[styles.infoIconText, { color: iconColor }]}>
            {isRisk ? "!" : "✓"}
          </Text>
        </View>
        <Text style={[styles.infoTitle, { color: theme.textPrimary }]}>
          {title}
        </Text>
      </View>

      {items.map((item, index) => (
        <View key={`${index}-${item.slice(0, 24)}`} style={styles.infoItem}>
          <Text style={[styles.checkMark, { color: iconColor }]}>
            {isRisk ? "!" : "✓"}
          </Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
}

export default function ResultScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const [notificationVisible, setNotificationVisible] = useState(false);
  const [notificationType, setNotificationType] = useState<"success" | "error">("success");
  const [notificationTitle, setNotificationTitle] = useState("");
  const [notificationMessage, setNotificationMessage] = useState("");

  const params = useLocalSearchParams<{
    climateScore?: string | string[];
    climateScoreNormalized?: string | string[];
    leafScore?: string | string[];
    leafScoreNormalized?: string | string[];
    soilScore?: string | string[];
    soilScoreNormalized?: string | string[];
    finalScore?: string | string[];
    score?: string | string[];
    scoreNormalized?: string | string[];
    verdict?: string | string[];
    decision?: string | string[];
    strengths?: string | string[];
    recommendations?: string | string[];
    risks?: string | string[];
    location?: string | string[];
  }>();

  // Prefer explicit normalized fields when supplied; otherwise support both
  // legacy 0-1 values and the API's percentage values.
  const normalizedFinalParam = firstParam(params.scoreNormalized);
  const finalScore = normalizedFinalParam
    ? parsePercentage(String(Number(normalizedFinalParam) * 100))
    : parsePercentage(params.finalScore ?? params.score);

  const normalizedLeafParam = firstParam(params.leafScoreNormalized);
  const leafScore = normalizedLeafParam
    ? parsePercentage(String(Number(normalizedLeafParam) * 100))
    : parsePercentage(params.leafScore);

  const normalizedSoilParam = firstParam(params.soilScoreNormalized);
  const soilScore = normalizedSoilParam
    ? parsePercentage(String(Number(normalizedSoilParam) * 100))
    : parsePercentage(params.soilScore);

  const normalizedClimateParam = firstParam(params.climateScoreNormalized);
  const climateScore = normalizedClimateParam
    ? parsePercentage(String(Number(normalizedClimateParam) * 100))
    : parsePercentage(params.climateScore);

  const receivedVerdict = firstParam(params.verdict ?? params.decision).trim();
  const verdict = finalScore === null
    ? "Score Unavailable"
    : receivedVerdict || "Assessment Complete";
  const location = firstParam(params.location);

  const strengths = parseStringArray(params.strengths);
  const recommendations = parseStringArray(params.recommendations);
  const risks = parseStringArray(params.risks);
  const scoreIsValid = finalScore !== null;

  console.log("Result Screen Loaded", {
    finalScore,
    leafScore,
    soilScore,
    climateScore,
    verdict,
    location,
    strengthsCount: strengths.length,
    recommendationsCount: recommendations.length,
    risksCount: risks.length,
  });

  const showNotification = (
    type: "success" | "error",
    title: string,
    message: string
  ) => {
    setNotificationType(type);
    setNotificationTitle(title);
    setNotificationMessage(message);
    setNotificationVisible(true);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.green600 }}>
      {/* Hero Gauge */}
      <LinearGradient
        colors={[Colors.green600, Colors.teal400]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <Text style={styles.resultLabel}>SURVIVABILITY SCORE</Text>
        <BigGauge score={finalScore} />
        <Text style={styles.verdict}>{verdict}</Text>
      </LinearGradient>

      {/* SUCCESS / ERROR MODAL */}
      <Modal
        visible={notificationVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setNotificationVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.notificationCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View
              style={[
                styles.notificationIcon,
                {
                  backgroundColor:
                    notificationType === "success"
                      ? "rgba(34, 197, 94, 0.15)"
                      : "rgba(239, 68, 68, 0.15)",
                },
              ]}
            >
              <Text
                style={[
                  styles.notificationIconText,
                  {
                    color:
                      notificationType === "success"
                        ? Colors.green600
                        : Colors.danger,
                  },
                ]}
              >
                {notificationType === "success" ? "✓" : "!"}
              </Text>
            </View>

            <Text style={[styles.notificationTitle, { color: theme.textPrimary }]}>
              {notificationTitle}
            </Text>
            <Text style={[styles.notificationMessage, { color: theme.textSecondary }]}>
              {notificationMessage}
            </Text>
            <TouchableOpacity
              style={[
                styles.notificationButton,
                {
                  backgroundColor:
                    notificationType === "success" ? Colors.green600 : Colors.danger,
                },
              ]}
              onPress={() => {
                setNotificationVisible(false);
                if (notificationType === "success") router.replace("/(tabs)");
              }}
            >
              <Text style={styles.notificationButtonText}>
                {notificationType === "success" ? "Continue" : "OK"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <ScrollView
        style={[styles.body, { backgroundColor: theme.background }]}
        contentContainerStyle={styles.bodyContent}
        showsVerticalScrollIndicator={false}
      >
        {!scoreIsValid && (
          <View
            style={[
              styles.scoreWarning,
              { backgroundColor: theme.surface, borderColor: Colors.danger },
            ]}
          >
            <Text style={[styles.scoreWarningTitle, { color: Colors.danger }]}>
              Assessment score is unavailable
            </Text>
            <Text style={[styles.scoreWarningText, { color: theme.textSecondary }]}>
              The result screen did not receive a valid overall score from 0 to 100.
              Please rerun the assessment. If this continues, check the score fields
              sent by the climate page to this screen.
            </Text>
          </View>
        )}

        {/* Plant Identification */}
        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
          Plant Identification
        </Text>
        <View
          style={[
            styles.plantCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={styles.plantIcon}>🌱</Text>
          <View style={styles.plantInfo}>
            <Text style={[styles.plantName, { color: theme.textPrimary }]}>
              Citrus Hystrix
            </Text>
            <Text style={[styles.plantCommonName, { color: theme.textSecondary }]}>
              Common Name: Kabuyaw
            </Text>
            <Text style={styles.plantStatus}>✓ Identified Plant</Text>
          </View>
        </View>

        {/* Pillar Breakdown */}
        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
          Pillar Breakdown
        </Text>
        <View style={styles.pillarRow}>
          <PillarCard score={leafScore} label="Leaf Health" color={Colors.green400} />
          <PillarCard score={soilScore} label="Soil Class" color={Colors.teal400} />
          <PillarCard score={climateScore} label="Climate" color={Colors.amber400} />
        </View>

        {/* Guidance & Management */}
        <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
          Guidance & Management
        </Text>
        <RecommendationCard verdict={verdict} recommendations={recommendations} />

        <InformationList title="Strengths" items={strengths} type="strength" />
        <InformationList
          title="Risk Factors & Possible Outcomes"
          items={risks}
          type="risk"
        />

        {location ? (
          <Text style={[styles.locationText, { color: theme.textSecondary }]}>
            Assessment location: {location}
          </Text>
        ) : null}

        {/* Save Report only if the overall score is valid */}
        {scoreIsValid ? (
          <CTAButton
            label="Save Report"
            onPress={async () => {
              try {
                console.log("Saving report...");
                await saveReport({
                  date: new Date().toLocaleString(),
                  finalScore,
                  verdict,
                  leafScore: leafScore ?? 0,
                  soilScore: soilScore ?? 0,
                  climateScore: climateScore ?? 0,
                  location,
                  recommendations,
                  strengths,
                  risks,
                });
                console.log("Report saved");
                showNotification(
                  "success",
                  "Report Saved",
                  "Your assessment report has been saved successfully."
                );
              } catch (err) {
                console.log("SAVE ERROR:", err);
                showNotification(
                  "error",
                  "Save Failed",
                  "We couldn't save your assessment report. Please try again."
                );
              }
            }}
          />
        ) : null}

        <CTAButton
          label="Start New Analysis"
          secondary
          onPress={() => router.push("/leaf")}
        />
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },
  notificationCard: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  notificationIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  notificationIconText: { fontSize: 34, fontWeight: "800" },
  notificationTitle: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 10,
  },
  notificationMessage: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 24,
  },
  notificationButton: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  notificationButtonText: { color: Colors.white, fontSize: 16, fontWeight: "700" },
  recommendationCard: {
    backgroundColor: Colors.white,
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.gray100,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 2,
  },
  recommendationHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  recommendationIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  recommendationIconText: { color: Colors.white, fontSize: 18, fontWeight: "700" },
  recommendationTitle: { color: Colors.white, fontSize: 15, fontWeight: "700" },
  recommendationSubtitle: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 11,
    marginTop: 2,
  },
  recommendationBody: { padding: 16, gap: 12 },
  recommendationItem: { flexDirection: "row", alignItems: "flex-start" },
  recommendationBullet: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginTop: 6,
    marginRight: 10,
  },
  recommendationText: { flex: 1, fontSize: 13, lineHeight: 20 },
  infoCard: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
  },
  infoHeader: { flexDirection: "row", alignItems: "center", marginBottom: 14 },
  infoIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  infoIconText: { fontSize: 16, fontWeight: "700" },
  infoTitle: { fontSize: 15, fontWeight: "700" },
  infoItem: { flexDirection: "row", alignItems: "flex-start", marginBottom: 9 },
  checkMark: { width: 22, fontSize: 14, fontWeight: "700" },
  infoText: { flex: 1, fontSize: 13, lineHeight: 20 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "500",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 14,
  },
  hero: {
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 12,
  },
  resultLabel: {
    fontSize: 11,
    fontWeight: "500",
    color: "rgba(255,255,255,0.7)",
    letterSpacing: 1.5,
  },
  gaugeCenter: { alignItems: "center", justifyContent: "center" },
  gaugePct: {
    fontFamily: "serif",
    fontSize: 32,
    fontWeight: "700",
    color: Colors.white,
    lineHeight: 38,
  },
  gaugeUnit: { fontSize: 12, color: "rgba(255,255,255,0.7)", marginTop: 2 },
  verdict: {
    fontFamily: "serif",
    fontSize: 20,
    fontWeight: "300",
    color: Colors.white,
    fontStyle: "italic",
  },
  body: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
  bodyContent: { paddingBottom: 12 },
  pillarRow: { flexDirection: "row", gap: 10, marginBottom: 24 },
  pillarCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
  },
  pillarScore: { fontSize: 20, fontWeight: "600", marginBottom: 4 },
  pillarLabel: { fontSize: 10, fontWeight: "500", letterSpacing: 0.5, textAlign: "center" },
  plantCard: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 24,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
  },
  plantIcon: { fontSize: 45, marginRight: 15 },
  plantInfo: { flex: 1 },
  plantName: { fontSize: 18, fontWeight: "700" },
  plantCommonName: { fontSize: 14, marginTop: 4 },
  plantStatus: { fontSize: 13, fontWeight: "600", color: Colors.green600, marginTop: 7 },
  scoreWarning: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
  },
  scoreWarningTitle: { fontSize: 14, fontWeight: "700", marginBottom: 6 },
  scoreWarningText: { fontSize: 13, lineHeight: 19 },
  locationText: { fontSize: 12, marginBottom: 16 },
});
