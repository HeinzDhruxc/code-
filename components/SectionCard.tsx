import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { useTheme } from '../context/themecontext';

interface Props {
  label?: string;
  children: React.ReactNode;
  style?: ViewStyle;

  // Optional overrides.
  // Existing screens can still provide their own colors.
  bg?: string;
  borderColor?: string;
}

export function SectionCard({
  label,
  children,
  style,
  bg,
  borderColor,
}: Props) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: bg ?? theme.surface,
          borderColor: borderColor ?? theme.border,
        },
        style,
      ]}
    >
      {label && (
        <Text
          style={[
            styles.label,
            {
              color: theme.textMuted,
            },
          ]}
        >
          {label}
        </Text>
      )}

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
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 14,
  },
});