import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CTAButton } from '../../components/CTAButton';
import { Colors } from '../../constants/Colors';

export default function AnalyzeTab() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Start Analysis</Text>
      <Text style={styles.sub}>Complete all three steps to generate your Kabuyaw survivability report.</Text>
      <CTAButton label="Begin — Leaf Analysis →" onPress={() => router.push('/leaf')} style={{ marginTop: 24 }} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.gray50, padding: 24, justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '600', color: Colors.green600, marginBottom: 10, textAlign: 'center' },
  sub: { fontSize: 14, color: Colors.gray600, textAlign: 'center', lineHeight: 22 },
});
