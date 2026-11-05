import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

const ONBOARDING_KEY = 'citruspecs_onboarding_completed';

export default function GetStarted() {
  const router = useRouter();

  const handleStart = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      router.replace('/(tabs)');
    } catch (error) {
      console.log('Failed to save onboarding status:', error);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={['#071A12', '#0B2418', '#102E1F']}
        style={styles.container}
      >
        {/* Decorative glow */}
        <View style={styles.glow} />

        <View style={styles.content}>
          {/* Logo / icon */}
          <View style={styles.iconCircle}>
            <Text style={styles.icon}>🌿</Text>
          </View>

          <Text style={styles.title}>
            You're Ready to
          </Text>

          <Text style={styles.titleHighlight}>
            Get Started
          </Text>

          <Text style={styles.description}>
            Use Citruspecs to assess your Kabuyaw cultivation
            conditions and receive AI-powered recommendations
            for better plant growth.
          </Text>

          {/* Main information card */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              What you can do with Citruspecs
            </Text>

            <View style={styles.item}>
              <Text style={styles.itemIcon}>🍃</Text>
              <Text style={styles.itemText}>
                Assess Kabuyaw leaf conditions
              </Text>
            </View>

            <View style={styles.item}>
              <Text style={styles.itemIcon}>🌱</Text>
              <Text style={styles.itemText}>
                Check soil suitability
              </Text>
            </View>

            <View style={styles.item}>
              <Text style={styles.itemIcon}>☀️</Text>
              <Text style={styles.itemText}>
                Evaluate climate conditions
              </Text>
            </View>

            <View style={styles.item}>
              <Text style={styles.itemIcon}>📊</Text>
              <Text style={styles.itemText}>
                Get a final cultivation recommendation
              </Text>
            </View>
          </View>
        </View>

        {/* Bottom button */}
        <View style={styles.bottom}>
          <TouchableOpacity
            style={styles.button}
            activeOpacity={0.8}
            onPress={handleStart}
          >
            <Text style={styles.buttonText}>
              Start Using Citruspecs →
            </Text>
          </TouchableOpacity>

          <Text style={styles.footerText}>
            Smart assessment for Kabuyaw cultivation
          </Text>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  container: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },

  glow: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(76, 175, 80, 0.12)',
    top: -100,
    right: -80,
  },

  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  iconCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },

  icon: {
    fontSize: 38,
  },

  title: {
    fontSize: 30,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },

  titleHighlight: {
    fontSize: 32,
    fontWeight: '800',
    color: '#78D68A',
    textAlign: 'center',
    marginTop: 2,
  },

  description: {
    fontSize: 15,
    lineHeight: 23,
    color: '#B7C8BE',
    textAlign: 'center',
    marginTop: 16,
    maxWidth: 340,
  },

  card: {
    width: '100%',
    marginTop: 28,
    padding: 20,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
  },

  cardTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 14,
  },

  item: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  itemIcon: {
    fontSize: 18,
    width: 30,
  },

  itemText: {
    flex: 1,
    color: '#D2DED6',
    fontSize: 14,
    lineHeight: 20,
  },

  bottom: {
    paddingBottom: 18,
  },

  button: {
    height: 56,
    borderRadius: 16,
    backgroundColor: '#68C97B',
    justifyContent: 'center',
    alignItems: 'center',
  },

  buttonText: {
    color: '#082012',
    fontSize: 16,
    fontWeight: '800',
  },

  footerText: {
    textAlign: 'center',
    color: '#718378',
    fontSize: 12,
    marginTop: 12,
  },
});