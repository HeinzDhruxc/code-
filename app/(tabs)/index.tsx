import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Circle, Line, Polyline } from 'react-native-svg';
import { Colors } from '../../constants/Colors';
import { ScoreRing } from '../../components/ScoreRing';

const { width } = Dimensions.get('window');

function ToolCard({
  iconBg, icon, name, desc, onPress,
}: {
  iconBg: string; icon: React.ReactNode; name: string; desc: string; onPress: () => void;
}) {
  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.toolCard}>
      <View style={[styles.toolIcon, { backgroundColor: iconBg }]}>{icon}</View>
      <View>
        <Text style={styles.toolName}>{name}</Text>
        <Text style={styles.toolDesc}>{desc}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.green600 }} edges={['top']}>
      {/* Hero */}
      <LinearGradient
        colors={[Colors.green600, Colors.teal600, Colors.green900]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <Text style={styles.appName}>
            Citru<Text style={styles.appNameItalic}>Specs</Text>
          </Text>
          <TouchableOpacity style={styles.avatarBtn}>
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="#fff">
              <Path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
            </Svg>
          </TouchableOpacity>
        </View>

        {/* Glass card */}
        <View style={styles.glassCard}>
          <Text style={styles.heroLabel}>KABUYAW DSS</Text>
          <Text style={styles.heroTitle}>
            Smart Growth{'\n'}<Text style={styles.heroTitleItalic}>Assessment</Text>
          </Text>
          <Text style={styles.heroSub}>
            Evaluate land suitability for Citrus hystrix using AI-powered analysis
          </Text>
        </View>
      </LinearGradient>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Analysis Tools</Text>

        <View style={styles.toolGrid}>
          <ToolCard
            iconBg={Colors.green50}
            name="Leaf Health"
            desc="Image analysis"
            onPress={() => router.push('/leaf')}
            icon={
              <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={Colors.green600} strokeWidth={1.8}>
                <Path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10C18 6 12 2 12 2z" />
                <Path d="M12 2c0 0 4 4 4 10s-4 10-4 10M8 12h8" />
              </Svg>
            }
          />
          <ToolCard
            iconBg={Colors.teal50}
            name="Soil Class"
            desc="Geological fit"
            onPress={() => router.push('/soil')}
            icon={
              <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={Colors.teal600} strokeWidth={1.8}>
                <Path d="M12 22V12M12 12C12 7 7 3 3 3c0 5 3 9 9 9zM12 12c0-5 5-9 9-9-1 5-4 9-9 9z" />
              </Svg>
            }
          />
          <ToolCard
            iconBg={Colors.amber50}
            name="Climate Data"
            desc="Env. variables"
            onPress={() => router.push('/climate')}
            icon={
              <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={Colors.amber800} strokeWidth={1.8}>
                <Path d="M12 2v8m0 0a3 3 0 100 6 3 3 0 000-6z" />
                <Path d="M12 22v-6M19 5l-1.5 1.5M5 5l1.5 1.5M22 12h-2M4 12H2" />
              </Svg>
            }
          />
          <ToolCard
            iconBg={Colors.blue50}
            name="Full Report"
            desc="Survivability %"
            onPress={() => router.push('/result')}
            icon={
              <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={Colors.blue400} strokeWidth={1.8}>
                <Path d="M3 3v18h18M7 14l4-4 4 4 4-4" />
              </Svg>
            }
          />
        </View>

        <Text style={styles.sectionTitle}>Recent Analysis</Text>
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.recentCard}
          onPress={() => router.push('/result')}
        >
          <ScoreRing score={75} size={52} />
          <View style={{ flex: 1 }}>
            <Text style={styles.recentLoc}>Cabuyao, Laguna</Text>
            <Text style={styles.recentDate}>March 20, 2026 · Farm Plot A</Text>
            <View style={styles.recentTag}>
              <Text style={styles.recentTagText}>Highly Suitable</Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 24, paddingBottom: 28 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, paddingBottom: 20 },
  appName: { fontFamily: 'serif', fontSize: 22, fontWeight: '700', color: '#fff', letterSpacing: -0.5 },
  appNameItalic: { fontStyle: 'italic', color: Colors.green100 },
  avatarBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center', justifyContent: 'center',
  },
  glassCard: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20, padding: 20,
  },
  heroLabel: { fontSize: 11, fontWeight: '500', color: Colors.green100, letterSpacing: 1.5, marginBottom: 8 },
  heroTitle: { fontFamily: 'serif', fontSize: 28, fontWeight: '300', color: '#fff', lineHeight: 34, marginBottom: 6 },
  heroTitleItalic: { fontStyle: 'italic', color: Colors.green100 },
  heroSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)', lineHeight: 20 },

  content: { flex: 1, backgroundColor: Colors.gray50, paddingHorizontal: 20, paddingTop: 24 },
  sectionTitle: { fontSize: 11, fontWeight: '500', color: Colors.gray400, letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 14 },

  toolGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  toolCard: {
    width: (width - 52) / 2,
    backgroundColor: Colors.white,
    borderRadius: 18, padding: 18,
    borderWidth: 1, borderColor: Colors.gray100, gap: 10,
  },
  toolIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  toolName: { fontSize: 13, fontWeight: '500', color: Colors.gray800, lineHeight: 18 },
  toolDesc: { fontSize: 11, color: Colors.gray400 },

  recentCard: {
    backgroundColor: Colors.white, borderRadius: 18, padding: 16,
    borderWidth: 1, borderColor: Colors.gray100,
    flexDirection: 'row', alignItems: 'center', gap: 14,
  },
  recentLoc: { fontSize: 14, fontWeight: '500', color: Colors.gray800 },
  recentDate: { fontSize: 12, color: Colors.gray400, marginTop: 2 },
  recentTag: {
    backgroundColor: Colors.green50, borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 3, marginTop: 6, alignSelf: 'flex-start',
  },
  recentTagText: { fontSize: 11, fontWeight: '500', color: Colors.green600 },
});
