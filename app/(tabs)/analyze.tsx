import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Switch,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Colors } from "../../constants/Colors";
import { useTheme } from "../../context/themecontext";

export default function SettingsTab() {
  const {
    theme,
    isDarkMode,
    toggleDarkMode,
  } = useTheme();

  return (
    <SafeAreaView
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
        },
      ]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <Text
          style={[
            styles.title,
            {
              color: theme.textPrimary,
            },
          ]}
        >
          Settings
        </Text>

        <Text
          style={[
            styles.subtitle,
            {
              color: theme.textMuted,
            },
          ]}
        >
          Customize your Citruspecs experience.
        </Text>

        {/* Appearance */}
        <Text
          style={[
            styles.sectionLabel,
            {
              color: theme.textMuted,
            },
          ]}
        >
          APPEARANCE
        </Text>

        <View
          style={[
            styles.settingCard,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >
          <View style={styles.iconBox}>
            <Text style={styles.icon}>
              {isDarkMode ? "☀️" : "🌙"}
            </Text>
          </View>

          <View style={styles.settingInfo}>
            <Text
              style={[
                styles.settingTitle,
                {
                  color: theme.textPrimary,
                },
              ]}
            >
              Dark Mode
            </Text>

            <Text
              style={[
                styles.settingDescription,
                {
                  color: theme.textMuted,
                },
              ]}
            >
              Use dark theme throughout Citruspecs
            </Text>
          </View>

          <Switch
            value={isDarkMode}
            onValueChange={toggleDarkMode}
            trackColor={{
              false: Colors.gray200,
              true: theme.primary,
            }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* About */}
        <Text
          style={[
            styles.sectionLabel,
            {
              color: theme.textMuted,
            },
          ]}
        >
          ABOUT
        </Text>

        <View
          style={[
            styles.aboutCard,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >
          <Text
            style={[
              styles.aboutTitle,
              {
                color: theme.primary,
              },
            ]}
          >
            Citruspecs
          </Text>

          <Text
            style={[
              styles.aboutText,
              {
                color: theme.textSecondary,
              },
            ]}
          >
            A mobile-based decision support system for
            assessing Kabuyaw (Citrus hystrix) cultivation
            suitability using leaf condition, soil, and
            environmental factors.
          </Text>

          <View
            style={[
              styles.divider,
              {
                backgroundColor: theme.border,
              },
            ]}
          />

          <View style={styles.infoRow}>
            <Text
              style={[
                styles.infoLabel,
                {
                  color: theme.textMuted,
                },
              ]}
            >
              Plant
            </Text>

            <Text
              style={[
                styles.infoValue,
                {
                  color: theme.textPrimary,
                },
              ]}
            >
              Citrus hystrix
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text
              style={[
                styles.infoLabel,
                {
                  color: theme.textMuted,
                },
              ]}
            >
              Common Name
            </Text>

            <Text
              style={[
                styles.infoValue,
                {
                  color: theme.textPrimary,
                },
              ]}
            >
              Kabuyaw
            </Text>
          </View>
        </View>

        {/* Footer */}
        <Text
          style={[
            styles.footerText,
            {
              color: theme.textMuted,
            },
          ]}
        >
          Citruspecs • Kabuyaw Cultivation Assessment
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 30,
  },

  title: {
    fontSize: 29,
    fontWeight: "700",
  },

  subtitle: {
    fontSize: 13,
    marginTop: 4,
    marginBottom: 28,
  },

  sectionLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 10,
  },

  settingCard: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 18,
    padding: 15,
    marginBottom: 28,
  },

  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: "#EAF3DE",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  icon: {
    fontSize: 20,
  },

  settingInfo: {
    flex: 1,
  },

  settingTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 3,
  },

  settingDescription: {
    fontSize: 11,
    lineHeight: 16,
  },

  aboutCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 17,
  },

  aboutTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 7,
  },

  aboutText: {
    fontSize: 12,
    lineHeight: 19,
  },

  divider: {
    height: 1,
    marginVertical: 15,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },

  infoLabel: {
    fontSize: 11,
  },

  infoValue: {
    fontSize: 11,
    fontWeight: "600",
  },

  footerText: {
    textAlign: "center",
    fontSize: 10,
    marginTop: 25,
  },
});