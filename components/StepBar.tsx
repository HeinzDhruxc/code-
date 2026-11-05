import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors } from '../constants/Colors';
import { useTheme } from '../context/themecontext';

interface Props {
  total: number;
  current: number; // 1-indexed
}

export function StepBar({ total, current }: Props) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.surface,
        },
      ]}
    >
      {Array.from({ length: total }).map((_, i) => {
        const isDone = i + 1 < current;
        const isActive = i + 1 === current;

        return (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor: theme.border,
              },
              isDone && {
                backgroundColor: Colors.green200,
              },
              isActive && {
                backgroundColor: theme.primary,
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },

  dot: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
});