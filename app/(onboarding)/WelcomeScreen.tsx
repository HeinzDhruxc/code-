import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

type WelcomeScreenProps = {
  onGetStarted: () => void;
  onSkip: () => void;
};

const features = [
  {
    title: 'Leaf, soil & climate analysis',
    desc: 'AI-powered checks across three growing pillars',
  },
  {
    title: 'Survivability score',
    desc: 'One clear number for how well your plot suits Kabuyaw',
  },
  {
    title: 'Guidance you can act on',
    desc: 'Plain-language recommendations after every report',
  },
];

export default function WelcomeScreen({
  onGetStarted,
  onSkip,
}: WelcomeScreenProps) {
  return (
    <SafeAreaView style={styles.page}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* ================= HERO ================= */}
        <LinearGradient
          colors={['#163C24', '#1F5C3A', '#2C8A5B']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          {/* Decorative glow */}
          <View style={styles.glow} />

          {/* Logo */}
          <View style={styles.logoRow}>
            <Text style={styles.logoBold}>Citru</Text>
            <Text style={styles.logoItalic}>Specs</Text>
          </View>

          {/* Leaf icon */}
          <View style={styles.leafIcon}>
            <Text style={styles.leafEmoji}>🌿</Text>
          </View>

          {/* Title */}
          <Text style={styles.headline}>
            Welcome to CitruSpecs!
          </Text>

          {/* Tagline */}
          <Text style={styles.tagline}>
            Your decision support system that will guide you for
            cultivating Citrus Hystrix
          </Text>
        </LinearGradient>

        {/* ================= BODY ================= */}
        <View style={styles.body}>
          {/* Features */}
          <View style={styles.featureList}>
            {features.map((feature) => (
              <View
                key={feature.title}
                style={styles.featureCard}
              >
                {/* Icon */}
                <View style={styles.featureDot}>
                  <Text style={styles.featureIcon}>🌿</Text>
                </View>

                {/* Text */}
                <View style={styles.featureTextContainer}>
                  <Text style={styles.featureTitle}>
                    {feature.title}
                  </Text>

                  <Text style={styles.featureDesc}>
                    {feature.desc}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Buttons */}
          <View style={styles.ctaWrap}>
            <TouchableOpacity
              style={styles.ctaButton}
              onPress={onGetStarted}
              activeOpacity={0.8}
            >
              <Text style={styles.ctaText}>
                Get Started
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={onSkip}
              activeOpacity={0.7}
            >
              <Text style={styles.secondaryText}>
                Skip for now
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // ================= PAGE =================

  page: {
    flex: 1,
    backgroundColor: '#EFECE3',
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingBottom: 45,
  },

  // ================= HERO =================

  hero: {
    paddingTop: 42,
    paddingBottom: 52,
    paddingHorizontal: 28,

    alignItems: 'center',
    justifyContent: 'center',

    overflow: 'hidden',
  },

  glow: {
    position: 'absolute',
    top: -80,
    right: -60,

    width: 220,
    height: 220,

    borderRadius: 110,

    backgroundColor: 'rgba(255,255,255,0.08)',
  },

  // ================= LOGO =================

  logoRow: {
    flexDirection: 'row',
    alignItems: 'baseline',

    marginBottom: 18,
  },

  logoBold: {
    fontSize: 34,
    fontWeight: '700',

    color: '#FFFFFF',

    letterSpacing: -0.5,
  },

  logoItalic: {
    fontSize: 34,

    fontFamily: 'serif',
    fontStyle: 'italic',
    fontWeight: '400',

    color: '#BFE6C9',

    marginLeft: 2,
  },

  // ================= LEAF ICON =================

  leafIcon: {
    width: 72,
    height: 72,

    borderRadius: 36,

    backgroundColor: 'rgba(255,255,255,0.12)',

    alignItems: 'center',
    justifyContent: 'center',

    marginBottom: 22,
  },

  leafEmoji: {
    fontSize: 34,
  },

  // ================= HEADLINE =================

  headline: {
    fontSize: 26,
    fontWeight: '600',

    color: '#FFFFFF',

    textAlign: 'center',

    marginBottom: 14,
  },

  tagline: {
    fontSize: 17,
    lineHeight: 26,

    fontFamily: 'serif',
    fontStyle: 'italic',

    color: '#DCEFE1',

    textAlign: 'center',

    maxWidth: 320,
  },

  // ================= BODY =================

  body: {
    alignItems: 'center',

    paddingTop: 30,
    paddingHorizontal: 28,
    paddingBottom: 10,
  },

  // ================= FEATURES =================

  featureList: {
    width: '100%',
    maxWidth: 380,

    gap: 14,
  },

  featureCard: {
    width: '100%',

    backgroundColor: '#FFFFFF',

    borderRadius: 16,

    paddingVertical: 16,
    paddingHorizontal: 18,

    flexDirection: 'row',
    alignItems: 'center',

    shadowColor: '#163C24',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 6,

    elevation: 2,
  },

  featureDot: {
    width: 36,
    height: 36,

    borderRadius: 10,

    backgroundColor: '#EAF5EC',

    alignItems: 'center',
    justifyContent: 'center',

    marginRight: 14,
  },

  featureIcon: {
    fontSize: 17,
  },

  featureTextContainer: {
    flex: 1,
  },

  featureTitle: {
    fontSize: 14.5,
    fontWeight: '600',

    color: '#1F2A22',
  },

  featureDesc: {
    fontSize: 12.5,

    color: '#6B7A6F',

    marginTop: 2,

    lineHeight: 18,
  },

  // ================= BUTTONS =================

  ctaWrap: {
    width: '100%',
    maxWidth: 380,

    marginTop: 30,
    marginBottom: 10,
  },

  ctaButton: {
    width: '100%',
    minHeight: 54,

    borderRadius: 28,

    backgroundColor: '#1F5C3A',

    alignItems: 'center',
    justifyContent: 'center',
  },

  ctaText: {
    fontSize: 16,

    fontWeight: '600',

    color: '#FFFFFF',

    letterSpacing: 0.2,
  },

  secondaryButton: {
    alignItems: 'center',
    justifyContent: 'center',

    marginTop: 16,

    paddingVertical: 8,
  },

  secondaryText: {
    fontSize: 13.5,

    color: '#5C6B5F',

    textDecorationLine: 'underline',
  },
});