import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { Colors } from '../constants/Colors';
import { useTheme } from '../context/themecontext';

interface Props {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  style?: ViewStyle;
}

export function CTAButton({
  label,
  onPress,
  secondary = false,
  style,
}: Props) {
  const { theme } = useTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.btn,
        {
          backgroundColor: theme.primary,
        },
        secondary && {
          backgroundColor: theme.surfaceSecondary,
          borderColor: theme.border,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: secondary ? theme.textPrimary : '#FFFFFF',
          },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 8,
  },

  text: {
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
});