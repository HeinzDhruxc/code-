import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import Svg, { Polyline } from 'react-native-svg';
import { Colors } from '../constants/Colors';
import { StepBar } from '../components/StepBar';
import { SectionCard } from '../components/SectionCard';
import { CTAButton } from '../components/CTAButton';
import {
  computeClimateScore, getGrade, getRiskLevel, ClimateInput
} from '../services/scoring';

function SliderRow({ label, value, min, max, step, format, onChange }: {
  label: string; value: number; min: number; max: number; step: number;
  format: (v: number) => string; onChange: (v: number) => void;
}) {
  return (
    <View style={styles.sliderRow}>
      <View style={styles.sliderLabelRow}>
        <Text style={styles.sliderLabel}>{label}</Text>
        <Text style={styles.sliderValue}>{format(value)}</Text>
      </View>
      <Slider
        style={styles.slider}
        minimumValue={min} maximumValue={max} step={step} value={value}
        onValueChange={onChange}
        minimumTrackTintColor={Colors.green400}
        maximumTrackTintColor={Colors.gray100}
        thumbTintColor={Colors.green600}
      />
    </View>
  );
}

function MetricCard({ value, label, bg, color }: {
  value: string; label: string; bg: string; color: string;
}) {
  return (
    <View style={[styles.metricCard, { backgroundColor: bg }]}>
      <Text style={[styles.metricValue, { color }]}>{value}</Text>
      <Text style={[styles.metricLabel, { color }]}>{label}</Text>
    </View>
  );
}

export default function ClimateScreen() {
  const router = useRouter();
  const [temperature, setTemperature] = useState(27);
  const [humidity, setHumidity] = useState(72);
  const [rainfall, setRainfall] = useState(1800);
  const [elevation, setElevation] = useState(45);

  const params = useLocalSearchParams<{
    leafScore?: string;
    soilScore?: string;
  }>();
  const leafScore = Number(params.leafScore ?? 0);
  const soilScore = Number(params.soilScore ?? 0);
  const input: ClimateInput = { temperature, humidity, rainfall, elevation };
  const score = computeClimateScore(input);
  const grade = getGrade(score);
  const risk = getRiskLevel(score);

  function handleContinue() {
    router.push({
      pathname: '/result',
      params: {
        leafScore: String(leafScore), 
        soilScore : String(soilScore),
        climateScore: String (score), },
    });
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={Colors.gray800} strokeWidth={2} strokeLinecap="round">
            <Polyline points="15,18 9,12 15,6" />
          </Svg>
        </TouchableOpacity>
        <View>
          <Text style={styles.pageTitle}>Environmental Variables</Text>
          <Text style={styles.pageSub}>Step 3 of 3</Text>
        </View>
      </View>

      <StepBar total={3} current={3} />

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {/* Climate sliders */}
        <SectionCard label="Climate Parameters">
          <SliderRow
            label="Temperature (°C)" value={temperature} min={15} max={40} step={0.5}
            format={v => v.toFixed(1) + '°C'}
            onChange={v => setTemperature(Math.round(v * 2) / 2)}
          />
          <SliderRow
            label="Humidity (%)" value={humidity} min={30} max={100} step={1}
            format={v => Math.round(v) + '%'}
            onChange={v => setHumidity(Math.round(v))}
          />
          <SliderRow
            label="Rainfall (mm/yr)" value={rainfall} min={500} max={3500} step={50}
            format={v => Math.round(v) + 'mm'}
            onChange={v => setRainfall(Math.round(v / 50) * 50)}
          />
          <SliderRow
            label="Elevation (m)" value={elevation} min={0} max={1500} step={5}
            format={v => Math.round(v) + 'm'}
            onChange={v => setElevation(Math.round(v / 5) * 5)}
          />
       </SectionCard>

        {/* Live MCDA Score */}
        <SectionCard label="Live MCDA Score">
           <View style={styles.metricsRow}>
                <MetricCard value={`${score}/100`}
                  label="Climate Score" bg={Colors.green50} color={Colors.green600}
            />

         <MetricCard value={grade} label="Grade" bg={Colors.teal50} color={Colors.teal600} />

         <MetricCard value={risk} label="Risk" bg={Colors.amber50} color={Colors.amber400}/>
          </View>
       </SectionCard>

        {/* Optimal reference */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Optimal Ranges for Kabuyaw</Text>
          <Text style={styles.infoRow}>🌡️  Temperature: 23°C – 30°C</Text>
          <Text style={styles.infoRow}>💧  Humidity: 75% – 85%</Text>
          <Text style={styles.infoRow}>🌧️  Rainfall: 1,500 – 2,500 mm/yr</Text>
          <Text style={styles.infoRow}>⛰️  Elevation: 0 – 800 m ASL</Text>
        </View>

        <CTAButton label="Generate Full Report →" onPress={handleContinue} />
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
  pageSub: { fontSize: 12, color: Colors.gray400 },
  body: { flex: 1, backgroundColor: Colors.gray50, padding: 20 },

  sliderRow: { marginBottom: 18 },
  sliderLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  sliderLabel: { fontSize: 13, fontWeight: '500', color: Colors.gray600 },
  sliderValue: { fontSize: 13, fontWeight: '600', color: Colors.green600 },
  slider: { width: '100%', height: 36 },

  metricsRow: { flexDirection: 'row', gap: 10 },
  metricCard: {
    flex: 1, borderRadius: 12, padding: 12, alignItems: 'center',
  },
  metricValue: { fontSize: 22, fontWeight: '600', marginBottom: 4 },
  metricLabel: { fontSize: 10, fontWeight: '500', opacity: 0.8 },

  infoCard: {
    backgroundColor: Colors.white, borderRadius: 18,
    borderWidth: 1, borderColor: Colors.gray100,
    padding: 16, marginBottom: 16,
  },
  infoTitle: { fontSize: 12, fontWeight: '600', color: Colors.gray800, marginBottom: 10 },
  infoRow: { fontSize: 13, color: Colors.gray600, lineHeight: 24 },
});
