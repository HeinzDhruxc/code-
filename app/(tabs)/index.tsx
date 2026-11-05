import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Colors } from '../../constants/Colors';
import { useTheme } from '../../context/themecontext';
import { ScoreRing } from '../../components/ScoreRing';

const { width } = Dimensions.get('window');

function ToolCard({
  iconBg,
  icon,
  number,
  name,
  desc,
}: {
  iconBg: string;
  icon: React.ReactNode;
  number: string;
  name: string;
  desc: string;
}) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.toolCard,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.toolTopRow}>
        <View style={[styles.toolIcon, { backgroundColor: iconBg }]}>
          {icon}
        </View>

        <Text style={[styles.stepNumber, { color: theme.textMuted }]}>
          {number}
        </Text>
      </View>

      <View>
        <Text style={[styles.toolName, { color: theme.textPrimary }]}>
          {name}
        </Text>

        <Text style={[styles.toolDesc, { color: theme.textMuted }]}>
          {desc}
        </Text>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { theme, isDarkMode } = useTheme();

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: theme.hero,
      }}
      edges={['top']}
    >
      {/* ===================================================== */}
      {/* HERO */}
      {/* ===================================================== */}

      <LinearGradient
        colors={
          isDarkMode
            ? [Colors.green800, Colors.teal800, Colors.green900]
            : [Colors.green600, Colors.teal600, Colors.green900]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <Text style={styles.appName}>
            Citru<Text style={styles.appNameItalic}>Specs</Text>
          </Text>

        </View>

        {/* Glass card */}
        <View style={styles.glassCard}>
          <Text style={styles.heroLabel}>
            KABUYAW DSS
          </Text>

          <Text style={styles.heroTitle}>
            Smart Growth{'\n'}
            <Text style={styles.heroTitleItalic}>
              Assessment
            </Text>
          </Text>

          <Text style={styles.heroSub}>
            Evaluate land suitability for Citrus hystrix using
            AI-powered analysis
          </Text>
        </View>
      </LinearGradient>

      {/* ===================================================== */}
      {/* CONTENT */}
      {/* ===================================================== */}

      <ScrollView
        style={[
          styles.content,
          {
            backgroundColor: theme.background,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Analysis Process */}
        <Text
          style={[
            styles.sectionTitle,
            {
              color: theme.textMuted,
            },
          ]}
        >
          Analysis Process
        </Text>

        <Text
          style={[
            styles.processDescription,
            {
              color: theme.textSecondary,
            },
          ]}
        >
          Start with the leaf assessment, then continue through
          the soil and climate assessments to generate your
          Kabuyaw survivability report.
        </Text>

        {/* =================================================== */}
        {/* PROCESS CARDS */}
        {/* =================================================== */}

        <View style={styles.toolGrid}>

          {/* 01 - LEAF */}
          <ToolCard
            number="01"
            iconBg={Colors.green50}
            name="Leaf Assessment"
            desc="Upper, middle & lower canopy"
            icon={
              <Svg
                width={22}
                height={22}
                viewBox="0 0 24 24"
                fill="none"
                stroke={Colors.green600}
                strokeWidth={1.8}
              >
                <Path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10C18 6 12 2 12 2z" />
                <Path d="M12 2c0 0 4 4 4 10s-4 10-4 10M8 12h8" />
              </Svg>
            }
          />

          {/* 02 - SOIL */}
          <ToolCard
            number="02"
            iconBg={Colors.teal50}
            name="Soil Assessment"
            desc="Soil condition & pH"
            icon={
              <Svg
                width={22}
                height={22}
                viewBox="0 0 24 24"
                fill="none"
                stroke={Colors.teal600}
                strokeWidth={1.8}
              >
                <Path d="M12 22V12M12 12C12 7 7 3 3 3c0 5 3 9 9 9zM12 12c0-5 5-9 9-9-1 5-4 9-9 9z" />
              </Svg>
            }
          />

          {/* 03 - CLIMATE */}
          <ToolCard
            number="03"
            iconBg={Colors.amber50}
            name="Climate Assessment"
            desc="Temperature & environment"
            icon={
              <Svg
                width={22}
                height={22}
                viewBox="0 0 24 24"
                fill="none"
                stroke={Colors.amber800}
                strokeWidth={1.8}
              >
                <Path d="M12 2v8m0 0a3 3 0 100 6 3 3 0 000-6z" />
                <Path d="M12 22v-6M19 5l-1.5 1.5M5 5l1.5 1.5M22 12h-2M4 12H2" />
              </Svg>
            }
          />

          {/* 04 - FINAL RECOMMENDATION */}
          <ToolCard
            number="04"
            iconBg={Colors.blue50}
            name="Final Recommendation"
            desc="Survivability & guidance"
            icon={
              <Svg
                width={22}
                height={22}
                viewBox="0 0 24 24"
                fill="none"
                stroke={Colors.blue400}
                strokeWidth={1.8}
              >
                <Path d="M3 3v18h18M7 14l4-4 4 4 4-4" />
              </Svg>
            }
          />

        </View>

        {/* =================================================== */}
        {/* START FULL ANALYSIS */}
        {/* =================================================== */}

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => router.push('/leaf')}
          style={[
            styles.startButton,
            {
              backgroundColor: theme.primary,
            },
          ]}
        >
          <Text style={styles.startButtonText}>
            Start Full Analysis →
          </Text>
        </TouchableOpacity>

        <Text
          style={[
            styles.startHint,
            {
              color: theme.textMuted,
            },
          ]}
        >
          The assessment will begin with Leaf Assessment and
          automatically continue through Soil → Climate
          → Final Recommendation.
        </Text>

        {/* =================================================== */}
        {/* RECENT ANALYSIS */}
        {/* =================================================== */}

        <Text
          style={[
            styles.sectionTitle,
            {
              color: theme.textPrimary,
            },
          ]}
        >
          Recent Analysis
        </Text>

        <TouchableOpacity
          activeOpacity={0.85}
          style={[
            styles.recentCard,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
          onPress={() => router.push('/result')}
        >
          <ScoreRing score={75} size={52} />

          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.recentLoc,
                {
                  color: theme.textPrimary,
                },
              ]}
            >
              Cabuyao, Laguna
            </Text>

            <Text
              style={[
                styles.recentDate,
                {
                  color: theme.textMuted,
                },
              ]}
            >
              March 20, 2026 · Farm Plot A
            </Text>

            <View
              style={[
                styles.recentTag,
                {
                  backgroundColor: theme.primaryLight,
                },
              ]}
            >
              <Text
                style={[
                  styles.recentTagText,
                  {
                    color: theme.primary,
                  },
                ]}
              >
                Highly Suitable
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  /* ======================================================= */
  /* HERO */
  /* ======================================================= */

  hero: {
    paddingHorizontal: 24,
    paddingBottom: 28,
  },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 20,
  },

  appName: {
    fontFamily: 'serif',
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -0.5,
  },

  appNameItalic: {
    fontStyle: 'italic',
    color: Colors.green100,
  },

  glassCard: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    padding: 20,
  },

  heroLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: Colors.green100,
    letterSpacing: 1.5,
    marginBottom: 8,
  },

  heroTitle: {
    fontFamily: 'serif',
    fontSize: 28,
    fontWeight: '300',
    color: '#fff',
    lineHeight: 34,
    marginBottom: 6,
  },

  heroTitleItalic: {
    fontStyle: 'italic',
    color: Colors.green100,
  },

  heroSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    lineHeight: 20,
  },

  /* ======================================================= */
  /* CONTENT */
  /* ======================================================= */

  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },

  sectionTitle: {
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },

  processDescription: {
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 16,
  },

  /* ======================================================= */
  /* PROCESS CARDS */
  /* ======================================================= */

  toolGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 18,
  },

  toolCard: {
    width: (width - 52) / 2,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    minHeight: 145,
    justifyContent: 'space-between',
  },

  toolTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  toolIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stepNumber: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
  },

  toolName: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },

  toolDesc: {
    fontSize: 11,
    marginTop: 3,
    lineHeight: 16,
  },

  /* ======================================================= */
  /* START BUTTON */
  /* ======================================================= */

  startButton: {
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  startButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  startHint: {
    textAlign: 'center',
    fontSize: 11,
    lineHeight: 17,
    paddingHorizontal: 12,
    marginBottom: 28,
  },

  /* ======================================================= */
  /* RECENT ANALYSIS */
  /* ======================================================= */

  recentCard: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },

  recentLoc: {
    fontSize: 14,
    fontWeight: '500',
  },

  recentDate: {
    fontSize: 12,
    marginTop: 2,
  },

  recentTag: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 6,
    alignSelf: 'flex-start',
  },

  recentTagText: {
    fontSize: 11,
    fontWeight: '500',
  },
});

