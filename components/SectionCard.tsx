import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '../constants/Colors';

interface Props {
  label?: string;
  children: React.ReactNode;
  style?: ViewStyle;
  bg?: string;
  borderColor?: string;
}

export function SectionCard({ label, children, style, bg = Colors.white, borderColor = Colors.gray100 }: Props) {
  return (
    <View style={[styles.card, { backgroundColor: bg, borderColor }, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    marginBottom: 16,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    color: Colors.gray400,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 14,
  },
});
