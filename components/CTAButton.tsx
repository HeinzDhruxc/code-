import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '../constants/Colors';

interface Props {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  style?: ViewStyle;
}

export function CTAButton({ label, onPress, secondary = false, style }: Props) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.btn, secondary && styles.secondary, style]}
    >
      <Text style={[styles.text, secondary && styles.secondaryText]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: Colors.green600,
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  secondary: {
    backgroundColor: Colors.gray50,
    borderWidth: 1,
    borderColor: Colors.gray100,
    marginTop: 10,
  },
  text: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  secondaryText: {
    color: Colors.gray800,
  },
});
