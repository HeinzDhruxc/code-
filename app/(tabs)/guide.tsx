import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Path, Circle, Line } from "react-native-svg";

import { useTheme } from "../../context/themecontext";
import { Colors } from "../../constants/Colors";

type GuideSection =
  | "history"
  | "soil"
  | "canopy"
  | "pathology";

/*
 * ----------------------------------------------------
 * SMALL ICONS
 * ----------------------------------------------------
 */

function BookIcon({ color }: { color: string }) {
  return (
    <Svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M4 5.5A2.5 2.5 0 016.5 3H20v17H6.5A2.5 2.5 0 014 17.5v-12z" />
      <Path d="M4 17.5A2.5 2.5 0 016.5 20" />
      <Line x1="8" y1="7" x2="16" y2="7" />
      <Line x1="8" y1="11" x2="16" y2="11" />
    </Svg>
  );
}

function TreeIcon({ color }: { color: string }) {
  return (
    <Svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M12 3L7 9h3l-4 5h4l-3 5h10l-3-5h4l-4-5h3z" />
      <Line x1="12" y1="18" x2="12" y2="22" />
    </Svg>
  );
}

function SoilIcon({ color }: { color: string }) {
  return (
    <Svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M4 15c2-2 4-2 6 0s4 2 6 0 4-2 4 0" />
      <Path d="M4 18c2-2 4-2 6 0s4 2 6 0 4-2 4 0" />
      <Path d="M12 4v7" />
      <Path d="M9 7l3-3 3 3" />
    </Svg>
  );
}

function LeafIcon({ color }: { color: string }) {
  return (
    <Svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M20 4C11 4 5 8 5 14c0 3 2 5 5 5 6 0 10-6 10-15z" />
      <Path d="M5 19c2-4 5-7 10-10" />
    </Svg>
  );
}

/*
 * ----------------------------------------------------
 * MAIN GUIDE
 * ----------------------------------------------------
 */

export default function GuideTab() {
  const { theme, isDarkMode } = useTheme();

  const [activeSection, setActiveSection] =
    useState<GuideSection>("history");

  const sectionButtons = [
    {
      id: "history" as GuideSection,
      label: "History & Tree",
    },
    {
      id: "soil" as GuideSection,
      label: "Soil & pH Guide",
    },
    {
      id: "canopy" as GuideSection,
      label: "Canopy Sampling",
    },
    {
      id: "pathology" as GuideSection,
      label: "Pathology & Pests",
    },
  ];

  return (
    <SafeAreaView
      style={[
        styles.safe,
        {
          backgroundColor: theme.background,
        },
      ]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* ------------------------------------------------ */}
        {/* HEADER */}
        {/* ------------------------------------------------ */}

        <View style={styles.headerRow}>
          <View
            style={[
              styles.headerIcon,
              {
                backgroundColor: theme.primaryLight,
              },
            ]}
          >
            <BookIcon color={theme.primary} />
          </View>

          <View style={styles.headerText}>
            <Text
              style={[
                styles.overline,
                {
                  color: theme.primary,
                },
              ]}
            >
              AGRONOMIC FIELD GUIDE
            </Text>

            <Text
              style={[
                styles.title,
                {
                  color: theme.textPrimary,
                },
              ]}
            >
              Citrus Hystrix
            </Text>

            <Text
              style={[
                styles.subtitle,
                {
                  color: theme.textSecondary,
                },
              ]}
            >
              Kabuyaw
            </Text>
          </View>
        </View>

        <Text
          style={[
            styles.introduction,
            {
              color: theme.textSecondary,
            },
          ]}
        >
          A practical reference for understanding and caring for
          Kabuyaw trees and interpreting the conditions assessed
          by Citruspecs.
        </Text>

        {/* ------------------------------------------------ */}
        {/* SECTION TABS */}
        {/* ------------------------------------------------ */}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabScroll}
        >
          {sectionButtons.map((section) => {
            const active =
              activeSection === section.id;

            return (
              <TouchableOpacity
                key={section.id}
                activeOpacity={0.8}
                onPress={() =>
                  setActiveSection(section.id)
                }
                style={[
                  styles.tabButton,
                  {
                    backgroundColor: active
                      ? theme.primary
                      : theme.surface,
                    borderColor: active
                      ? theme.primary
                      : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    {
                      color: active
                        ? "#FFFFFF"
                        : theme.textSecondary,
                    },
                  ]}
                >
                  {section.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* ------------------------------------------------ */}
        {/* GUIDE CONTENT */}
        {/* ------------------------------------------------ */}

        {activeSection === "history" && (
          <HistorySection
            theme={theme}
          />
        )}

        {activeSection === "soil" && (
          <SoilSection
            theme={theme}
          />
        )}

        {activeSection === "canopy" && (
          <CanopySection
            theme={theme}
          />
        )}

        {activeSection === "pathology" && (
          <PathologySection
            theme={theme}
          />
        )}

        {/* ------------------------------------------------ */}
        {/* DARK MODE NOTE */}
        {/* ------------------------------------------------ */}

        <View
          style={[
            styles.footerCard,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >
          <Text
            style={[
              styles.footerTitle,
              {
                color: theme.textPrimary,
              },
            ]}
          >
            Citruspecs Guide
          </Text>

          <Text
            style={[
              styles.footerText,
              {
                color: theme.textMuted,
              },
            ]}
          >
            Use this guide together with the assessment results
            to better understand your Kabuyaw tree.
          </Text>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

/*
 * ----------------------------------------------------
 * HISTORY & TREE
 * ----------------------------------------------------
 */

function HistorySection({
  theme,
}: {
  theme: any;
}) {
  return (
    <View>
      <SectionHeading
        theme={theme}
        icon={<TreeIcon color={theme.primary} />}
        eyebrow="01"
        title="History & Tree"
        description="Reference information about the Kabuyaw tree."
      />

      <GuideCard theme={theme}>
        <CardTitle theme={theme}>
          Kabuyaw
        </CardTitle>

        <CardText theme={theme}>
          Citrus hystrix, commonly known as Kabuyaw,
          is the plant assessed throughout Citruspecs.
        </CardText>
      </GuideCard>

      <GuideCard theme={theme}>
        <CardTitle theme={theme}>
          Tree Characteristics
        </CardTitle>

        <InfoRow
          theme={theme}
          label="Plant"
          value="Citrus hystrix"
        />

        <InfoRow
          theme={theme}
          label="Common Name"
          value="Kabuyaw"
        />

        <InfoRow
          theme={theme}
          label="Assessment Focus"
          value="Leaf, soil, and environmental conditions"
          last
        />
      </GuideCard>

      <GuideCard theme={theme}>
        <CardTitle theme={theme}>
          Environmental Reference
        </CardTitle>

        <CardText theme={theme}>
          Citruspecs evaluates environmental variables together
          with soil and leaf observations to produce a suitability
          assessment.
        </CardText>

        <ReferencePill
          theme={theme}
          label="Temperature"
        />

        <ReferencePill
          theme={theme}
          label="Humidity"
        />

        <ReferencePill
          theme={theme}
          label="Rainfall"
        />

        <ReferencePill
          theme={theme}
          label="Elevation"
        />
      </GuideCard>
    </View>
  );
}

/*
 * ----------------------------------------------------
 * SOIL
 * ----------------------------------------------------
 */

function SoilSection({
  theme,
}: {
  theme: any;
}) {
  return (
    <View>
      <SectionHeading
        theme={theme}
        icon={<SoilIcon color={theme.primary} />}
        eyebrow="02"
        title="Soil & pH Guide"
        description="Understand the soil conditions evaluated by Citruspecs."
      />

      <GuideCard theme={theme}>
        <CardTitle theme={theme}>
          Soil Texture
        </CardTitle>

        <CardText theme={theme}>
          Soil texture influences drainage, water retention,
          nutrient availability, and root development.
        </CardText>

        <SuitabilityRow
          theme={theme}
          title="Loam"
          description="Balanced soil texture"
          status="Preferred"
          statusType="good"
        />

        <SuitabilityRow
          theme={theme}
          title="Silt"
          description="Monitor drainage and compaction"
          status="Monitor"
          statusType="moderate"
        />

        <SuitabilityRow
          theme={theme}
          title="Clay"
          description="Pay attention to drainage"
          status="Challenging"
          statusType="warning"
        />

        <SuitabilityRow
          theme={theme}
          title="Sand"
          description="Lower water and nutrient retention"
          status="Monitor"
          statusType="moderate"
          last
        />
      </GuideCard>

      <GuideCard theme={theme}>
        <CardTitle theme={theme}>
          Soil pH
        </CardTitle>

        <CardText theme={theme}>
          Citruspecs uses soil pH as part of the soil suitability
          assessment. Keep pH conditions within the application's
          recommended range when managing the tree.
        </CardText>

        <View style={styles.phRange}>
          <View style={styles.phMarker}>
            <Text
              style={[
                styles.phNumber,
                { color: theme.textMuted },
              ]}
            >
              Acidic
            </Text>
          </View>

          <View
            style={[
              styles.phTrack,
              {
                backgroundColor: theme.border,
              },
            ]}
          >
            <View
              style={[
                styles.phPreferred,
                {
                  backgroundColor:
                    theme.primary,
                },
              ]}
            />
          </View>

          <View style={styles.phMarker}>
            <Text
              style={[
                styles.phNumber,
                { color: theme.textMuted },
              ]}
            >
              Alkaline
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.noteBox,
            {
              backgroundColor:
                theme.primaryLight,
              borderColor: theme.border,
            },
          ]}
        >
          <Text
            style={[
              styles.noteTitle,
              { color: theme.primary },
            ]}
          >
            Field Note
          </Text>

          <Text
            style={[
              styles.noteText,
              { color: theme.textSecondary },
            ]}
          >
            Citruspecs uses the pH measurement together with
            other soil variables when calculating suitability.
          </Text>
        </View>
      </GuideCard>
    </View>
  );
}

/*
 * ----------------------------------------------------
 * CANOPY
 * ----------------------------------------------------
 */

function CanopySection({
  theme,
}: {
  theme: any;
}) {
  return (
    <View>
      <SectionHeading
        theme={theme}
        icon={<LeafIcon color={theme.primary} />}
        eyebrow="03"
        title="Canopy Sampling"
        description="Why Citruspecs asks for three leaf captures."
      />

      <GuideCard theme={theme}>
        <CardTitle theme={theme}>
          Three-Point Sampling
        </CardTitle>

        <CardText theme={theme}>
          Citruspecs uses three canopy observations to reduce
          sampling bias and provide a broader view of tree
          condition.
        </CardText>
      </GuideCard>

      <CanopyRow
        theme={theme}
        number="01"
        title="Upper Canopy"
        subtitle="Upper leaves"
        description="Useful for observing leaves exposed to greater environmental conditions and natural aging."
      />

      <CanopyRow
        theme={theme}
        number="02"
        title="Middle Canopy"
        subtitle="Main canopy"
        description="Represents mature and fully developed foliage for assessing the tree's general condition."
      />

      <CanopyRow
        theme={theme}
        number="03"
        title="Lower Canopy"
        subtitle="Lower leaves"
        description="Useful for observing early signs of disease, stress, or other visible leaf problems."
      />

      <View
        style={[
          styles.tipCard,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
          },
        ]}
      >
        <Text
          style={[
            styles.tipTitle,
            {
              color: theme.primary,
            },
          ]}
        >
          Sampling Tip
        </Text>

        <Text
          style={[
            styles.tipText,
            {
              color: theme.textSecondary,
            },
          ]}
        >
          Capture clear leaf images with enough visible leaf
          surface for Citruspecs to analyze.
        </Text>
      </View>
    </View>
  );
}

/*
 * ----------------------------------------------------
 * PATHOLOGY
 * ----------------------------------------------------
 */

function PathologySection({
  theme,
}: {
  theme: any;
}) {
  const conditions = [
    {
      title: "Healthy",
      description:
        "No major visible abnormality detected.",
      color: Colors.green600,
    },
    {
      title: "Insect Bites",
      description:
        "Visible feeding or bite-related damage on the leaf.",
      color: Colors.amber400,
    },
    {
      title: "Nutrient Deficiency",
      description:
        "Leaf symptoms that may be associated with inadequate nutrient availability.",
      color: Colors.amber400,
    },
    {
      title: "General Disease or Stress Symptoms",
      description:
        "Visible symptoms that may indicate disease or environmental stress.",
      color: Colors.danger,
    },
    {
      title: "Physical Damage or Structural Abnormality",
      description:
        "Tearing, mechanical damage, or other structural abnormalities.",
      color: Colors.danger,
    },
  ];

  return (
    <View>
      <SectionHeading
        theme={theme}
        icon={<LeafIcon color={theme.primary} />}
        eyebrow="04"
        title="Pathology & Pests"
        description="Reference the visible leaf conditions analyzed by Citruspecs."
      />

      {conditions.map((condition) => (
        <View
          key={condition.title}
          style={[
            styles.conditionCard,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >
          <View
            style={[
              styles.conditionIndicator,
              {
                backgroundColor: condition.color,
              },
            ]}
          />

          <View style={styles.conditionContent}>
            <Text
              style={[
                styles.conditionTitle,
                {
                  color: theme.textPrimary,
                },
              ]}
            >
              {condition.title}
            </Text>

            <Text
              style={[
                styles.conditionDescription,
                {
                  color: theme.textSecondary,
                },
              ]}
            >
              {condition.description}
            </Text>
          </View>
        </View>
      ))}

      <View
        style={[
          styles.noteBox,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
          },
        ]}
      >
        <Text
          style={[
            styles.noteTitle,
            {
              color: theme.primary,
            },
          ]}
        >
          Important
        </Text>

        <Text
          style={[
            styles.noteText,
            {
              color: theme.textSecondary,
            },
          ]}
        >
          The Guide is intended as a reference for the conditions
          recognized by Citruspecs. Always review the complete
          assessment result and recommendations together.
        </Text>
      </View>
    </View>
  );
}

/*
 * ----------------------------------------------------
 * REUSABLE COMPONENTS
 * ----------------------------------------------------
 */

function SectionHeading({
  theme,
  icon,
  eyebrow,
  title,
  description,
}: {
  theme: any;
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <View style={styles.sectionHeading}>
      <View
        style={[
          styles.sectionIcon,
          {
            backgroundColor:
              theme.primaryLight,
          },
        ]}
      >
        {icon}
      </View>

      <View style={styles.sectionHeadingText}>
        <Text
          style={[
            styles.eyebrow,
            {
              color: theme.primary,
            },
          ]}
        >
          {eyebrow}
        </Text>

        <Text
          style={[
            styles.sectionTitle,
            {
              color: theme.textPrimary,
            },
          ]}
        >
          {title}
        </Text>

        <Text
          style={[
            styles.sectionDescription,
            {
              color: theme.textSecondary,
            },
          ]}
        >
          {description}
        </Text>
      </View>
    </View>
  );
}

function GuideCard({
  theme,
  children,
}: {
  theme: any;
  children: React.ReactNode;
}) {
  return (
    <View
      style={[
        styles.guideCard,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      {children}
    </View>
  );
}

function CardTitle({
  theme,
  children,
}: {
  theme: any;
  children: React.ReactNode;
}) {
  return (
    <Text
      style={[
        styles.cardTitle,
        {
          color: theme.textPrimary,
        },
      ]}
    >
      {children}
    </Text>
  );
}

function CardText({
  theme,
  children,
}: {
  theme: any;
  children: React.ReactNode;
}) {
  return (
    <Text
      style={[
        styles.cardText,
        {
          color: theme.textSecondary,
        },
      ]}
    >
      {children}
    </Text>
  );
}

function InfoRow({
  theme,
  label,
  value,
  last = false,
}: {
  theme: any;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View
      style={[
        styles.infoRow,
        !last && {
          borderBottomColor:
            theme.border,
          borderBottomWidth: 1,
        },
      ]}
    >
      <Text
        style={[
          styles.infoLabel,
          {
            color: theme.textMuted,
          },
        ]}
      >
        {label}
      </Text>

      <Text
        style={[
          styles.infoValue,
          {
            color: theme.textPrimary,
          },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

function ReferencePill({
  theme,
  label,
}: {
  theme: any;
  label: string;
}) {
  return (
    <View
      style={[
        styles.referencePill,
        {
          backgroundColor:
            theme.primaryLight,
        },
      ]}
    >
      <Text
        style={[
          styles.referencePillText,
          {
            color: theme.primary,
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

function SuitabilityRow({
  theme,
  title,
  description,
  status,
  statusType,
  last = false,
}: {
  theme: any;
  title: string;
  description: string;
  status: string;
  statusType:
    | "good"
    | "moderate"
    | "warning";
  last?: boolean;
}) {
  let color = theme.primary;

  if (statusType === "moderate") {
    color = Colors.amber400;
  }

  if (statusType === "warning") {
    color = Colors.danger;
  }

  return (
    <View
      style={[
        styles.suitabilityRow,
        !last && {
          borderBottomColor:
            theme.border,
          borderBottomWidth: 1,
        },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text
          style={[
            styles.suitabilityTitle,
            {
              color: theme.textPrimary,
            },
          ]}
        >
          {title}
        </Text>

        <Text
          style={[
            styles.suitabilityDescription,
            {
              color: theme.textMuted,
            },
          ]}
        >
          {description}
        </Text>
      </View>

      <View
        style={[
          styles.statusPill,
          {
            backgroundColor:
              theme.surfaceSecondary,
            borderColor: color,
          },
        ]}
      >
        <Text
          style={[
            styles.statusText,
            {
              color,
            },
          ]}
        >
          {status}
        </Text>
      </View>
    </View>
  );
}

function CanopyRow({
  theme,
  number,
  title,
  subtitle,
  description,
}: {
  theme: any;
  number: string;
  title: string;
  subtitle: string;
  description: string;
}) {
  return (
    <View
      style={[
        styles.canopyCard,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <View
        style={[
          styles.canopyNumber,
          {
            backgroundColor:
              theme.primaryLight,
          },
        ]}
      >
        <Text
          style={[
            styles.canopyNumberText,
            {
              color: theme.primary,
            },
          ]}
        >
          {number}
        </Text>
      </View>

      <View style={styles.canopyContent}>
        <Text
          style={[
            styles.canopyTitle,
            {
              color: theme.textPrimary,
            },
          ]}
        >
          {title}
        </Text>

        <Text
          style={[
            styles.canopySubtitle,
            {
              color: theme.primary,
            },
          ]}
        >
          {subtitle}
        </Text>

        <Text
          style={[
            styles.canopyDescription,
            {
              color: theme.textSecondary,
            },
          ]}
        >
          {description}
        </Text>
      </View>
    </View>
  );
}

/*
 * ----------------------------------------------------
 * STYLES
 * ----------------------------------------------------
 */

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 30,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },

  headerText: {
    flex: 1,
  },

  overline: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.4,
    marginBottom: 2,
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
  },

  subtitle: {
    fontSize: 15,
    marginTop: 1,
  },

  introduction: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 15,
  },

  tabScroll: {
    paddingVertical: 18,
    paddingRight: 12,
  },

  tabButton: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginRight: 8,
  },

  tabText: {
    fontSize: 11,
    fontWeight: "600",
  },

  sectionHeading: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 14,
  },

  sectionIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  sectionHeadingText: {
    flex: 1,
  },

  eyebrow: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.3,
    marginBottom: 2,
  },

  sectionTitle: {
    fontSize: 21,
    fontWeight: "700",
  },

  sectionDescription: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 2,
  },

  guideCard: {
    borderWidth: 1,
    borderRadius: 17,
    padding: 16,
    marginBottom: 13,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },

  cardText: {
    fontSize: 12.5,
    lineHeight: 20,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 13,
    gap: 15,
  },

  infoLabel: {
    fontSize: 11,
    flex: 0.9,
  },

  infoValue: {
    fontSize: 12,
    fontWeight: "600",
    flex: 1.4,
    textAlign: "right",
  },

  referencePill: {
    alignSelf: "flex-start",
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 7,
    marginTop: 8,
    marginRight: 6,
  },

  referencePillText: {
    fontSize: 10,
    fontWeight: "600",
  },

  suitabilityRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 13,
    gap: 12,
  },

  suitabilityTitle: {
    fontSize: 13,
    fontWeight: "700",
  },

  suitabilityDescription: {
    fontSize: 10.5,
    marginTop: 3,
  },

  statusPill: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },

  statusText: {
    fontSize: 9,
    fontWeight: "700",
  },

  phRange: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 18,
    gap: 8,
  },

  phMarker: {
    width: 48,
  },

  phNumber: {
    fontSize: 9,
    textAlign: "center",
  },

  phTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },

  phPreferred: {
    height: "100%",
    width: "42%",
    borderRadius: 4,
    alignSelf: "center",
  },

  noteBox: {
    borderWidth: 1,
    borderRadius: 13,
    padding: 13,
    marginTop: 13,
  },

  noteTitle: {
    fontSize: 11,
    fontWeight: "700",
    marginBottom: 4,
  },

  noteText: {
    fontSize: 11,
    lineHeight: 17,
  },

  canopyCard: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 17,
    padding: 15,
    marginBottom: 11,
  },

  canopyNumber: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  canopyNumberText: {
    fontSize: 13,
    fontWeight: "800",
  },

  canopyContent: {
    flex: 1,
  },

  canopyTitle: {
    fontSize: 15,
    fontWeight: "700",
  },

  canopySubtitle: {
    fontSize: 10,
    fontWeight: "700",
    marginTop: 2,
  },

  canopyDescription: {
    fontSize: 11.5,
    lineHeight: 18,
    marginTop: 6,
  },

  tipCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginTop: 2,
  },

  tipTitle: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.6,
  },

  tipText: {
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },

  conditionCard: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },

  conditionIndicator: {
    width: 6,
    borderRadius: 6,
    marginRight: 12,
  },

  conditionContent: {
    flex: 1,
  },

  conditionTitle: {
    fontSize: 14,
    fontWeight: "700",
  },

  conditionDescription: {
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },

  footerCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 15,
    marginTop: 8,
  },

  footerTitle: {
    fontSize: 13,
    fontWeight: "700",
  },

  footerText: {
    fontSize: 10.5,
    lineHeight: 17,
    marginTop: 4,
  },
});