import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import Svg, { Path, Polyline, Circle, Rect } from 'react-native-svg';
import { Colors } from '../constants/Colors';
import { StepBar } from '../components/StepBar';
import { SectionCard } from '../components/SectionCard';
import { CTAButton } from '../components/CTAButton';
import CameraScanner, { CaptureResult } from '../components/CameraScanner';
import { SoilType, getSoilVerdict} from '../services/scoring';
import {useLocalSearchParams} from 'expo-router';
type ScreenMode = 'form' | 'camera';

const SOILS: { id: SoilType; label: string; desc: string; emoji: string }[] = [
  { id: 'loam',  label: 'Sandy Loam', desc: 'Best drainage',  emoji: '🟫' },
  { id: 'clay',  label: 'Clay Loam',  desc: 'High retention', emoji: '🔵' },
  { id: 'silt',  label: 'Silt Loam',  desc: 'Moderate fit',   emoji: '🟡' },
  { id: 'sandy', label: 'Sandy',      desc: 'Low retention',  emoji: '⚪' },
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
  const [mode, setMode]               = useState<ScreenMode>('form');
  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  const [wrongSubject, setWrongSubject] = useState(false);
  const [soilType, setSoilType]       = useState<SoilType>('loam');
  const [ph, setPh]                   = useState(6.5);
  const [organicMatter, setOrganicMatter] = useState(4.2);
  const [drainage, setDrainage]       = useState(8);

  const params = useLocalSearchParams<{
  leafScore?: string;
  soilScore?: string;
 }>();
const leafScore = Number(params.leafScore ?? 0); // Default to 80 if not provided or invalid

  

  function handleCapture(result: CaptureResult) {
    setCapturedUri(result.uri);
    setWrongSubject(result.detectedSubject === 'leaf');
    // In production: run soil texture classifier on result.uri
    // For demo: auto-select loam as detected type
    if (result.detectedSubject !== 'leaf') {
      setSoilType('loam');
    }
    setMode('form');
  }

  if (mode === 'camera') {
    return (
      <CameraScanner
        mode="soil"
        onCapture={handleCapture}
        onCancel={() => setMode('form')}
      />
    );
  }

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

        {/* Wrong subject warning */}
        {wrongSubject && (
          <View style={styles.warningBanner}>
            <Text style={styles.warningText}>
              ⚠️  Leaf detected in the soil scanner. Please rescan with a soil sample.
            </Text>
          </View>
        )}

        {/* Soil camera scan zone */}
        <SectionCard label="Scan Soil Sample with Camera">
          <TouchableOpacity
            style={[styles.scanZone, wrongSubject && styles.scanZoneWarn]}
            activeOpacity={0.85}
            onPress={() => setMode('camera')}
          >
            {capturedUri ? (
              <>
                <Image source={{ uri: capturedUri }} style={styles.capturedThumb} />
                <View style={styles.capturedOverlay}>
                  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none"
                    stroke="#fff" strokeWidth={2} strokeLinecap="round">
                    <Path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                    <Circle cx={12} cy={13} r={4} />
                  </Svg>
                  <Text style={styles.rescanText}>Tap to Rescan</Text>
                </View>
              </>
            ) : (
              <>
                <View style={styles.viewfinderBox}>
                  <Svg width={80} height={80} viewBox="0 0 80 80">
                    {/* Corner brackets — teal */}
                    <Path d="M 14 4 L 6 4 Q 4 4 4 6 L 4 14" fill="none" stroke={Colors.teal400} strokeWidth={3} strokeLinecap="round" />
                    <Path d="M 66 4 L 74 4 Q 76 4 76 6 L 76 14" fill="none" stroke={Colors.teal400} strokeWidth={3} strokeLinecap="round" />
                    <Path d="M 4 66 L 4 74 Q 4 76 6 76 L 14 76" fill="none" stroke={Colors.teal400} strokeWidth={3} strokeLinecap="round" />
                    <Path d="M 76 66 L 76 74 Q 76 76 74 76 L 66 76" fill="none" stroke={Colors.teal400} strokeWidth={3} strokeLinecap="round" />
                    {/* Rule-of-thirds mini preview */}
                    <Rect x={14} y={14} width={52} height={52} fill="none" stroke="rgba(29,158,117,0.3)" strokeWidth={1} />
                    <Path d="M31.3 14 L31.3 66" stroke="rgba(29,158,117,0.5)" strokeWidth={0.8} />
                    <Path d="M48.7 14 L48.7 66" stroke="rgba(29,158,117,0.5)" strokeWidth={0.8} />
                    <Path d="M14 31.3 L66 31.3" stroke="rgba(29,158,117,0.5)" strokeWidth={0.8} />
                    <Path d="M14 48.7 L66 48.7" stroke="rgba(29,158,117,0.5)" strokeWidth={0.8} />
                    {/* Soil layers */}
                    <Rect x={20} y={24} width={40} height={8} rx={2} fill={Colors.teal50} opacity={0.8} />
                    <Rect x={20} y={34} width={40} height={8} rx={2} fill={Colors.teal100} opacity={0.8} />
                    <Rect x={20} y={44} width={40} height={8} rx={2} fill={Colors.teal200} opacity={0.8} />
                  </Svg>
                </View>
                <Text style={styles.scanTitle}>Open Soil Scanner</Text>
                <Text style={styles.scanHint}>Rule-of-thirds grid helps align and measure your soil sample</Text>
              </>
            )}
          </TouchableOpacity>

          {capturedUri && !wrongSubject && (
            <View style={styles.scannedBadge}>
              <View style={[styles.scannedDot, { backgroundColor: Colors.teal400 }]} />
              <Text style={[styles.scannedText, { color: Colors.teal800 }]}>
                Soil scanned — type auto-selected below
              </Text>
            </View>
          )}

          {/* Rule-of-thirds tip */}
          <View style={styles.gridTip}>
            <Text style={styles.gridTipTitle}>📐  Rule-of-Thirds Grid</Text>
            <Text style={styles.gridTipBody}>
              The grid divides the camera into 9 equal sections. Align your soil sample along the grid lines for consistent, comparable captures across different plot locations.
            </Text>
          </View>
        </SectionCard>

        {/* Soil type selector */}
        <SectionCard label="Soil Type">
          <Text style={styles.demoNote}>
            {capturedUri && !wrongSubject
              ? 'Type detected from scan. Adjust if needed.'
              : 'Select your soil type manually or scan above.'}
          </Text>
          <View style={styles.soilGrid}>
            {SOILS.map((s) => (
              <TouchableOpacity
                key={s.id}
                activeOpacity={0.8}
                onPress={() => setSoilType(s.id)}
                style={[styles.soilChip, soilType === s.id && styles.soilChipSelected]}
              >
                <Text style={styles.soilEmoji}>{s.emoji}</Text>
                <Text style={[styles.soilName, soilType === s.id && styles.soilNameSelected]}>
                  {s.label}
                </Text>
                <Text style={styles.soilDesc}>{s.desc}</Text>
                {soilType === s.id && capturedUri && !wrongSubject && (
                  <View style={styles.detectedBadge}>
                    <Text style={styles.detectedText}>Detected</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </SectionCard>

        {/* Metrics sliders */}
        <SectionCard label="Soil Metrics">
          <SliderRow
            label="Soil pH" value={ph} min={4} max={9} step={0.1}
            format={v => v.toFixed(1)} onChange={setPh}
          />
          <SliderRow
            label="Organic Matter" value={organicMatter} min={0} max={10} step={0.1}
            format={v => v.toFixed(1) + '%'} onChange={setOrganicMatter}
          />
          <SliderRow
            label="Drainage Score" value={drainage} min={1} max={10} step={1}
            format={v => Math.round(v) + '/10'} onChange={setDrainage}
          />
        </SectionCard>

        {/* Dynamic verdict */}
        <View style={styles.verdictCard}>
          <View style={styles.verdictHeader}>
            <View style={styles.verdictDot} />
            <Text style={styles.verdictTitle}>Suitability Assessment</Text>
          </View>
          <Text style={styles.verdictText}>{getSoilVerdict(soilType)}</Text>
        </View>

        <CTAButton label="Continue to Climate Data →" onPress={() =>
          router.push({ 
          pathname: '/climate', 
          params: { 
            leafScore: String(leafScore),
             }, 
        })} />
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

  warningBanner: {
    backgroundColor: '#FFF3E0', borderRadius: 12,
    borderLeftWidth: 4, borderLeftColor: Colors.coral400,
    padding: 12, marginBottom: 16,
  },
  warningText: { fontSize: 13, color: Colors.coral400, fontWeight: '500', lineHeight: 18 },

  scanZone: {
    borderRadius: 16, overflow: 'hidden', minHeight: 160,
    backgroundColor: Colors.teal50,
    borderWidth: 2, borderStyle: 'dashed', borderColor: Colors.teal200,
    alignItems: 'center', justifyContent: 'center', gap: 10, padding: 24,
  },
  scanZoneWarn: { borderColor: Colors.coral400, backgroundColor: Colors.coral50 },
  viewfinderBox: { width: 80, height: 80, alignItems: 'center', justifyContent: 'center' },
  scanTitle: { fontSize: 15, fontWeight: '600', color: Colors.teal800 },
  scanHint:  { fontSize: 12, color: Colors.teal600, textAlign: 'center' },

  capturedThumb: { ...StyleSheet.absoluteFillObject, borderRadius: 14 },
  capturedOverlay: {
    ...StyleSheet.absoluteFillObject, borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  rescanText: { color: '#fff', fontSize: 14, fontWeight: '600' },

  scannedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginTop: 12, padding: 10,
    backgroundColor: Colors.teal50, borderRadius: 10,
  },
  scannedDot:  { width: 8, height: 8, borderRadius: 4 },
  scannedText: { fontSize: 12, fontWeight: '500' },

  gridTip: {
    marginTop: 14, backgroundColor: Colors.gray50,
    borderRadius: 12, padding: 12,
    borderLeftWidth: 3, borderLeftColor: Colors.teal400,
  },
  gridTipTitle: { fontSize: 12, fontWeight: '600', color: Colors.gray800, marginBottom: 4 },
  gridTipBody:  { fontSize: 12, color: Colors.gray600, lineHeight: 18 },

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
  detectedBadge: {
    marginTop: 6, backgroundColor: Colors.teal400,
    paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10,
  },
  detectedText: { fontSize: 10, color: Colors.white, fontWeight: '600' },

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
