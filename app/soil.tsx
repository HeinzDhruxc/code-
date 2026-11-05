import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import Svg, { Polyline } from 'react-native-svg';
import { Colors } from '../constants/Colors';
import { useTheme } from '../context/themecontext';
import { StepBar } from '../components/StepBar';
import { SectionCard } from '../components/SectionCard';
import { CTAButton } from '../components/CTAButton';
import { SoilType, getSoilVerdict,getSoilScore} from '../services/scoring';
import {useLocalSearchParams} from 'expo-router';

const RIBBON_TEST: {
  id: SoilType;
  label: string;
  desc: string;
  emoji: string;
}[] = [
  {
    id: 'sandy',
    label: 'No ribbon formed',
    desc: 'High sand content',
    emoji: '⚪',
  },
  {
    id: 'loam',
    label: 'Short ribbon (<2 cm)',
    desc: 'Balanced soil texture',
    emoji: '🟫',
  },
  {
    id: 'silt',
    label: 'Medium ribbon (2–5 cm)',
    desc: 'Moderate clay content',
    emoji: '🟡',
  },
  {
    id: 'clay',
    label: 'Long ribbon (>5 cm)',
    desc: 'High clay content',
    emoji: '🔵',
  },
];

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
  accent,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
  accent?: string;
}) {
  const { theme } = useTheme();
  const sliderAccent = accent ?? theme.primary;

  return (
    <View style={styles.sliderRow}>
      <View style={styles.sliderLabelRow}>
        <Text style={[styles.sliderLabel, { color: theme.textSecondary }]}>
          {label}
        </Text>

        <Text style={[styles.sliderValue, { color: sliderAccent }]}>
          {format(value)}
        </Text>
      </View>

      <Slider
        style={styles.slider}
        minimumValue={min}
        maximumValue={max}
        step={step}
        value={value}
        onValueChange={onChange}
        minimumTrackTintColor={sliderAccent}
        maximumTrackTintColor={theme.border}
        thumbTintColor={sliderAccent}
      />
    </View>
  );
}

export default function SoilScreen() {
  const router = useRouter();
  const { theme } = useTheme();

  const [soilType, setSoilType] = useState<SoilType>('loam');
  const [ph, setPh] = useState(7);

  const PH_OPTIONS = [
    {
      label: "Vinegar",
      description: "Soil forms bubbles or foam after adding vinegar (Alkaline)",
      value: 8,
    },
    {
      label: "Baking Soda",
      description: "Soil forms bubbles or foam after adding baking soda (Acidic)",
      value: 5,
    },
    {
      label: "Neutral",
      description: "No reaction with either vinegar or baking soda",
      value: 7,
    },
  ];

  const params = useLocalSearchParams<{
  leafScore?: string;
  leafLabel?: string;
  leafAssessments?: string;
}>();

  const leafScore = Number(params.leafScore ?? 0);
const leafLabel = String(params.leafLabel ?? "");

const leafAssessments = String(
  params.leafAssessments ?? "[]"
);

const soilScore = getSoilScore(
  soilType,
  ph
);

  return (
    <SafeAreaView
      style={[
        styles.safe,
        {
          backgroundColor: theme.background,
        },
      ]}
    >
      <View
        style={[
          styles.header,
          {
            backgroundColor: theme.surface,
            borderBottomColor: theme.border,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={[
            styles.backBtn,
            {
              backgroundColor: theme.surfaceSecondary,
            },
          ]}
        >
          <Svg
            width={18}
            height={18}
            viewBox="0 0 24 24"
            fill="none"
            stroke={theme.textPrimary}
            strokeWidth={2}
            strokeLinecap="round"
          >
            <Polyline points="15,18 9,12 15,6" />
          </Svg>
        </TouchableOpacity>

        <View>
          <Text style={[styles.pageTitle, { color: theme.textPrimary }]}>
            Soil Classification
          </Text>

          <Text style={[styles.pageSub, { color: theme.textMuted }]}>
            Step 2 of 3
          </Text>
        </View>
      </View>

      <StepBar total={3} current={2} />

      <ScrollView
        style={[
          styles.body,
          {
            backgroundColor: theme.background,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <SectionCard label="Soil Type">
          <View style={styles.soilGrid}>
            {RIBBON_TEST.map((soil) => (
              <TouchableOpacity
                key={soil.id}
                style={[
                  styles.soilChip,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                  soilType === soil.id && {
                    borderColor: theme.primary,
                    backgroundColor: theme.primaryLight,
                  },
                ]}
                onPress={() => setSoilType(soil.id)}
              >
                <Text style={styles.soilEmoji}>{soil.emoji}</Text>

                <Text style={[styles.soilName, { color: theme.textPrimary }]}>
                  {soil.label}
                </Text>

                <Text style={[styles.soilDesc, { color: theme.textMuted }]}>
                  {soil.desc}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </SectionCard>

        <SectionCard label="Additional Soil Information">
          <View style={{ marginBottom: 18 }}>
            <Text style={[styles.sliderLabel, { color: theme.textPrimary }]}>
              Soil pH Test
            </Text>

            <Text style={[styles.soilDesc, { color: theme.textSecondary }]}>
              Add vinegar to the soil. If it bubbles, select Vinegar.
              Otherwise, add baking soda. If it bubbles, select Baking Soda.
              If neither reacts, select Neutral.
            </Text>

            {PH_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.label}
                style={[
                  styles.soilChip,
                  {
                    width: '100%',
                    marginTop: 10,
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                  ph === option.value && {
                    borderColor: theme.primary,
                    backgroundColor: theme.primaryLight,
                  },
                ]}
                onPress={() => setPh(option.value)}
              >
                <Text style={[styles.soilName, { color: theme.textPrimary }]}>
                  {option.label}
                </Text>

                <Text style={[styles.soilDesc, { color: theme.textMuted }]}>
                  {option.description}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </SectionCard>

        <View
          style={[
            styles.verdictCard,
            {
              backgroundColor: theme.primaryLight,
              borderColor: theme.border,
            },
          ]}
        >
          <View style={styles.verdictHeader}>
            <View
              style={[
                styles.verdictDot,
                {
                  backgroundColor: theme.primary,
                },
              ]}
            />

            <Text
              style={[
                styles.verdictTitle,
                {
                  color: theme.primary,
                },
              ]}
            >
              Suitability Assessment
            </Text>
          </View>

          <Text
            style={[
              styles.verdictText,
              {
                color: theme.textSecondary,
              },
            ]}
          >
            {getSoilVerdict(soilType, ph)}
          </Text>
        </View>

        <CTAButton
          label="Continue to Climate Data →"
          onPress={() => {
           router.push({
  pathname: "/climate",
  params: {
    leafScore: String(leafScore),
    leafLabel,

    // NEW: keep all 3 canopy leaf results
    leafAssessments,

    soilScore: String(soilScore),
    soilType,
    ph: String(ph),
  },
});

            console.log("SOIL -> CLIMATE");

            console.log({
              leafScore,
              leafLabel,
              soilScore,
              soilType,
              ph,
            });
          }}
        />

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },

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

  pageTitle: {
    fontSize: 17,
    fontWeight: '500',
  },

  pageSub: {
    fontSize: 12,
  },

  body: {
    flex: 1,
    padding: 20,
  },

  demoNote: {
    fontSize: 12,
    marginBottom: 12,
    lineHeight: 18,
  },

  soilGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  soilChip: {
    width: '48%',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },

  soilChipSelected: {
    // Selection colors are now handled dynamically with theme.primary
    // and theme.primaryLight.
  },

  soilEmoji: {
    fontSize: 20,
    marginBottom: 4,
  },

  soilName: {
    fontSize: 13,
    fontWeight: '500',
  },

  soilNameSelected: {
    fontWeight: '600',
  },

  soilDesc: {
    fontSize: 10,
    marginTop: 2,
  },

  sliderRow: {
    marginBottom: 18,
  },

  sliderLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },

  sliderLabel: {
    fontSize: 13,
    fontWeight: '500',
  },

  sliderValue: {
    fontSize: 13,
    fontWeight: '600',
  },

  slider: {
    width: '100%',
    height: 36,
  },

  verdictCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
  },

  verdictHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },

  verdictDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  verdictTitle: {
    fontSize: 13,
    fontWeight: '500',
  },

  verdictText: {
    fontSize: 13,
    lineHeight: 20,
  },
});
