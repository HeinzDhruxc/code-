import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors } from '../constants/Colors';

interface Props {
  total: number;
  current: number; // 1-indexed
}

export function StepBar({ total, current }: Props) {
  return (
    <View style={styles.container}>
      {Array.from({ length: total }).map((_, i) => {
        const isDone = i + 1 < current;
        const isActive = i + 1 === current;
        return (
          <View
            key={i}
            style={[
              styles.dot,
              isDone && styles.done,
              isActive && styles.active,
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
    backgroundColor: Colors.white,
  },
  dot: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.gray100,
  },
  active: { backgroundColor: Colors.green400 },
  done: { backgroundColor: Colors.green200 },
});
