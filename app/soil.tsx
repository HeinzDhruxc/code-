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

function SliderRow({ label, value, min, max, step, format, onChange, accent = Colors.teal400 }: {
  label: string; value: number; min: number; max: number; step: number;
  format: (v: number) => string; onChange: (v: number) => void; accent?: string;
}) {
  return (
    <View style={styles.sliderRow}>
      <View style={styles.sliderLabelRow}>
        <Text style={styles.sliderLabel}>{label}</Text>
        <Text style={[styles.sliderValue, { color: accent }]}>{format(value)}</Text>
      </View>
      <Slider
        style={styles.slider}
        minimumValue={min} maximumValue={max} step={step} value={value}
        onValueChange={onChange}
        minimumTrackTintColor={accent}
        maximumTrackTintColor={Colors.gray100}
        thumbTintColor={Colors.teal600}
      />
    </View>
  );
}
export default function SoilScreen() {
  const router = useRouter();
  const [soilType, setSoilType]       = useState<SoilType>('loam');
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
  const [organicMatter, setOrganicMatter] = useState(4.2);
  const [drainage, setDrainage]       = useState(8);

  const params = useLocalSearchParams<{
  leafScore?: string;
  soilScore?: string;
 }>();
const leafScore = Number(params.leafScore ?? 0); // Default to 80 if not provided or invalid

const soilScore = getSoilScore(
  soilType,
  ph,
  organicMatter,
  drainage
);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none"
            stroke={Colors.gray800} strokeWidth={2} strokeLinecap="round">
            <Polyline points="15,18 9,12 15,6" />
          </Svg>
        </TouchableOpacity>
        <View>
          <Text style={styles.pageTitle}>Soil Classification</Text>
          <Text style={styles.pageSub}>Step 2 of 3</Text>
        </View>
      </View>

      <StepBar total={3} current={2} />

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>

    <SectionCard label="Soil Type">
      <View style={styles.soilGrid}>
        {RIBBON_TEST.map((soil) => (
          <TouchableOpacity
            key={soil.id}
            style={[
            styles.soilChip,
            soilType === soil.id && styles.soilChipSelected,
           ]}
            onPress={() => setSoilType(soil.id)}
          >
           <Text style={styles.soilEmoji}>{soil.emoji}</Text>
           <Text style={styles.soilName}>{soil.label}</Text>
           <Text style={styles.soilDesc}>{soil.desc}</Text>
         </TouchableOpacity>
        ))}
      </View>
   </SectionCard>

        {/* Metrics sliders */}
        <SectionCard label="Additional Soil Information">
    

    <View style={{ marginBottom: 18 }}>
  <Text style={styles.sliderLabel}>Soil pH Test</Text>
  <Text style={styles.soilDesc}>
    Add vinegar to the soil. If it bubbles, select Vinegar.
    Otherwise, add baking soda. If it bubbles, select Baking Soda.
    If neither reacts, select Neutral.
  </Text>

  {PH_OPTIONS.map((option) => (
    <TouchableOpacity
      key={option.label}
      style={[
        styles.soilChip,
        ph === option.value && styles.soilChipSelected,
        { width: "100%", marginTop: 10 },
      ]}
      onPress={() => setPh(option.value)}
    >
      <Text style={styles.soilName}>{option.label}</Text>
      <Text style={styles.soilDesc}>{option.description}</Text>
    </TouchableOpacity>
  ))}
</View>

</SectionCard>

        {/* Dynamic verdict */}
        <View style={styles.verdictCard}>
          <View style={styles.verdictHeader}>
            <View style={styles.verdictDot} />
            <Text style={styles.verdictTitle}>Suitability Assessment</Text>
          </View>
          <Text style={styles.verdictText}>{getSoilVerdict(soilType,ph,organicMatter,drainage)}</Text>
        </View>

        <CTAButton label="Continue to Climate Data →" onPress={() =>
          router.push({ 
          pathname: '/climate', 
          params: { 
            leafScore: String(leafScore),
            soilScore: String(soilScore),
            soilType, 
            ph: String(ph),
            organicMatter: String(organicMatter),
            drainage: String(drainage),
          }
             }, 
        )} />
        <View style={{ height: 40 }} />
      </ScrollView>
     </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.gray100,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.gray50, alignItems: 'center', justifyContent: 'center',
  },
  pageTitle: { fontSize: 17, fontWeight: '500', color: Colors.gray800 },
  pageSub:   { fontSize: 12, color: Colors.gray400 },
  body: { flex: 1, backgroundColor: Colors.gray50, padding: 20 },

  demoNote: { fontSize: 12, color: Colors.gray400, marginBottom: 12, lineHeight: 18 },

  soilGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  soilChip: {
    width: '48%', padding: 12, borderRadius: 12,
    borderWidth: 1.5, borderColor: Colors.gray100,
    backgroundColor: Colors.white, alignItems: 'center',
  },
  soilChipSelected: { borderColor: Colors.teal400, backgroundColor: Colors.teal50 },
  soilEmoji:        { fontSize: 20, marginBottom: 4 },
  soilName:         { fontSize: 13, fontWeight: '500', color: Colors.gray800 },
  soilNameSelected: { color: Colors.teal600 },
  soilDesc:         { fontSize: 10, color: Colors.gray400, marginTop: 2 },
  
  sliderRow: { marginBottom: 18 },
  sliderLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  sliderLabel: { fontSize: 13, fontWeight: '500', color: Colors.gray600 },
  sliderValue: { fontSize: 13, fontWeight: '600' },
  slider: { width: '100%', height: 36 },

  verdictCard: {
    backgroundColor: Colors.teal50, borderWidth: 1, borderColor: Colors.teal200,
    borderRadius: 18, padding: 16, marginBottom: 16,
  },
  verdictHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  verdictDot:    { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.teal400 },
  verdictTitle:  { fontSize: 13, fontWeight: '500', color: Colors.teal800 },
  verdictText:   { fontSize: 13, color: Colors.teal600, lineHeight: 20 },
});
