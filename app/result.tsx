import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle } from 'react-native-svg';
import { Colors } from '../constants/Colors';
import { CTAButton } from '../components/CTAButton';
import { computeFinalScore, getVerdict } from '../services/scoring';

const analyzeData = async () => {
  try {

    const response = await fetch("http://192.168.18.8:5000/analyze",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          soilType: "Loam",
          ph: 6.5,
          organicMatter: 7,
          drainage: 8,

          temperature: 28,
          humidity: 80,
          rainfall: 200,
          elevation: 50
        })
      }
    );

    const result = await response.json();

    console.log(result);

  } catch(error) {
    console.log(error);
  }
};

function BigGauge({ score }: { score: number }) {
  const size = 160;
  const strokeWidth = 12;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const center = size / 2;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle
          cx={center} cy={center} r={radius}
          fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth={strokeWidth}
        />
        <Circle
          cx={center} cy={center} r={radius}
          fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.gaugeCenter]}>
        <Text style={styles.gaugePct}>{score}%</Text>
        <Text style={styles.gaugeUnit}>Suitable</Text>
      </View>
    </View>
  );
}

function PillarCard({ score, label, color }: { score: number; label: string; color: string }) {
  return (
    <View style={styles.pillarCard}>
      <Text style={[styles.pillarScore, { color }]}>{score}%</Text>
      <Text style={styles.pillarLabel}>{label}</Text>
    </View>
  );
}

function GuidanceCard({
  dotColor, title, items,
}: {
  dotColor: string; title: string; items: string[];
}) {
  return (
    <View style={styles.guidanceCard}>
      <View style={styles.guidanceHeader}>
        <View style={[styles.guidanceDot, { backgroundColor: dotColor }]} />
        <Text style={styles.guidanceTitle}>{title}</Text>
      </View>
      <View style={styles.guidanceBody}>
        {items.map((item, i) => (
          <View key={i} style={styles.guidanceItem}>
            <View style={[styles.guidanceBullet, { backgroundColor: dotColor }]} />
            <Text style={styles.guidanceText}>{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function ResultScreen() {
  
  const router = useRouter();
  const params = useLocalSearchParams<{ 
    climateScore?: string
    leafScore?: string;
    soilScore?: string;
  }>();
  const leafScore = Number(params.leafScore ?? 0);
  const soilScore = Number(params.soilScore ?? 0);
  const climateScore = Number(params.climateScore ?? 0);
  const finalScore = computeFinalScore(leafScore, soilScore, climateScore);
 const verdict = getVerdict(finalScore);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.green600 }} edges={['top']}>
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

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
        {/* Pillar Breakdown */}
        <Text style={styles.sectionTitle}>Pillar Breakdown</Text>
        <View style={styles.pillarRow}>
          <PillarCard score={leafScore} label="Leaf Health" color={Colors.green400} />
          <PillarCard score={soilScore} label="Soil Class" color={Colors.teal400} />
          <PillarCard score={climateScore} label="Climate" color={Colors.amber400} />
        </View>

        {/* Guidance */}
        <Text style={styles.sectionTitle}>Guidance & Management</Text>

        <GuidanceCard
          dotColor={Colors.green400}
          title="Strengths"
          items={[
            'Foliage is vigorous with no disease markers detected — excellent baseline for transplanting.',
            'Sandy Loam soil provides ideal drainage and aeration for Kabuyaw root development.',
          ]}
        />

        <GuidanceCard
          dotColor={Colors.amber400}
          title="Recommendations"
          items={[
            'Humidity is slightly below the 75–85% optimal range. Consider micro-irrigation during dry months.',
            'Apply mulching to retain soil moisture and stabilize root-zone temperature during peak summer.',
          ]}
        />

        <GuidanceCard
          dotColor={Colors.danger}
          title="Risk Factors"
          items={[
            'Monitor for Citrus Greening (HLB) seasonally. Early detection is critical for long-term yield protection.',
          ]}
        />

        <CTAButton label="Save Report" onPress={() => router.push('/')} />
        <CTAButton label="Start New Analysis" secondary onPress={() => router.push('/leaf')} />
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingVertical: 28, paddingHorizontal: 20,
    alignItems: 'center', gap: 12,
  },
  resultLabel: {
    fontSize: 11, fontWeight: '500', color: 'rgba(255,255,255,0.7)',
    letterSpacing: 1.5,
  },
  gaugeCenter: { alignItems: 'center', justifyContent: 'center' },
  gaugePct: {
    fontFamily: 'serif', fontSize: 42, fontWeight: '700',
    color: Colors.white, lineHeight: 48,
  },
  gaugeUnit: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  verdict: {
    fontFamily: 'serif', fontSize: 20, fontWeight: '300',
    color: Colors.white, fontStyle: 'italic',
  },

  body: { flex: 1, backgroundColor: Colors.gray50, paddingHorizontal: 20, paddingTop: 20 },
  sectionTitle: {
    fontSize: 11, fontWeight: '500', color: Colors.gray400,
    letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 14,
  },

  pillarRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  pillarCard: {
    flex: 1, backgroundColor: Colors.white, borderRadius: 14,
    borderWidth: 1, borderColor: Colors.gray100,
    padding: 14, alignItems: 'center',
  },
  pillarScore: { fontSize: 20, fontWeight: '600', marginBottom: 4 },
  pillarLabel: { fontSize: 10, color: Colors.gray400, fontWeight: '500', letterSpacing: 0.5 },

  guidanceCard: {
    backgroundColor: Colors.white, borderRadius: 18,
    borderWidth: 1, borderColor: Colors.gray100,
    overflow: 'hidden', marginBottom: 14,
  },
  guidanceHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 14, borderBottomWidth: 1, borderBottomColor: Colors.gray100,
  },
  guidanceDot: { width: 10, height: 10, borderRadius: 5 },
  guidanceTitle: { fontSize: 14, fontWeight: '500', color: Colors.gray800 },
  guidanceBody: { padding: 14, gap: 12 },
  guidanceItem: { flexDirection: 'row', gap: 10 },
  guidanceBullet: { width: 6, height: 6, borderRadius: 3, marginTop: 7, flexShrink: 0 },
  guidanceText: { flex: 1, fontSize: 13, color: Colors.gray600, lineHeight: 20 },
});
