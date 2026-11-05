import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Print from "expo-print";

import { Colors } from "../../constants/Colors";
import { getReports, deleteReport } from "../../services/reports";
import { useTheme } from "../../context/themecontext";

export default function ReportsTab() {
  const { theme, isDarkMode } = useTheme();

  const [reports, setReports] = useState<any[]>([]);
  const [downloading, setDownloading] = useState(false);

  async function loadReports() {
    try {
      const data = await getReports();

      console.log("Loaded reports:");
      console.log(data);

      setReports(data);
    } catch (error) {
      console.error("Error loading reports:", error);
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadReports();
    }, [])
  );

  /*
   * ----------------------------------------------------
   * VERDICT HELPERS
   * ----------------------------------------------------
   */

  function getVerdictStyle(verdict: string) {
    const value = (verdict || "").toLowerCase();

    if (
      value.includes("action") ||
      value.includes("low")
    ) {
      return {
        background: "#FEE2E2",
        accent: "#EF4444",
        text: "#B91C1C",
        icon: "!",
      };
    }

    if (
      value.includes("warning") ||
      value.includes("moderate")
    ) {
      return {
        background: "#FEF3C7",
        accent: "#F59E0B",
        text: "#B45309",
        icon: "!",
      };
    }

    return {
      background: "#DCFCE7",
      accent: "#22C55E",
      text: "#15803D",
      icon: "✓",
    };
  }

  /*
   * ----------------------------------------------------
   * DELETE REPORT
   * ----------------------------------------------------
   */

  function confirmDelete(index: number) {
    Alert.alert(
      "Delete Assessment",
      "Are you sure you want to delete this assessment?\n\nThis action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteReport(index);
              await loadReports();
            } catch (error) {
              console.error("Delete error:", error);

              Alert.alert(
                "Error",
                "The assessment could not be deleted."
              );
            }
          },
        },
      ]
    );
  }

  /*
   * ----------------------------------------------------
   * PDF GENERATION
   * ----------------------------------------------------
   */

async function downloadReport() {
  if (reports.length === 0) {
    Alert.alert(
      "No Assessments",
      "There are no saved assessments to download."
    );
    return;
  }

  try {
    setDownloading(true);

    /*
     * ==========================================
     * CREATE REPORT CARDS FOR THE PDF
     * ==========================================
     */

    const reportCards = reports
      .map((item, index) => {
        const verdict = item.verdict || "Unknown";

        let verdictColor = "#15803D";

        if (
          verdict.toLowerCase().includes("moderate") ||
          verdict.toLowerCase().includes("warning")
        ) {
          verdictColor = "#B45309";
        }

        if (
          verdict.toLowerCase().includes("low") ||
          verdict.toLowerCase().includes("action")
        ) {
          verdictColor = "#B91C1C";
        }

        return `
          <div class="report-card">

            <div class="assessment-header">

              <div>
                <div class="assessment-number">
                  ASSESSMENT ${index + 1}
                </div>

                <div
                  class="verdict"
                  style="color: ${verdictColor};"
                >
                  ${verdict}
                </div>
              </div>

              <div class="overall-score">
                ${Number(item.finalScore ?? 0).toFixed(2)}%
              </div>

            </div>

            <div class="date">
              ${item.date || "Date not available"}
            </div>

            <div class="location">
              Location:
              ${item.location || "Not available"}
            </div>

            <div class="divider"></div>

                        <div class="score-grid">

              <div class="score-box">
                <div
                  class="score-value"
                  style="color: #43A047;"
                >
                  ${Number(item.leafScore ?? 0).toFixed(2)}%
                </div>

                <div class="score-label">
                  Leaf Health
                </div>
              </div>

              <div class="score-box">
                <div
                  class="score-value"
                  style="color: #00897B;"
                >
                  ${Number(item.soilScore ?? 0).toFixed(2)}%
                </div>

                <div class="score-label">
                  Soil
                </div>
              </div>

              <div class="score-box">
                <div
                  class="score-value"
                  style="color: #F59E0B;"
                >
                  ${Number(item.climateScore ?? 0).toFixed(2)}%
                </div>

                <div class="score-label">
                  Climate
                </div>
              </div>

            </div>

            <div class="recommendation-box">

              <div class="recommendation-title">
                RECOMMENDATION
              </div>

              ${
                Array.isArray(item.recommendations) &&
                item.recommendations.length > 0
                  ? item.recommendations
                      .map(
                        (recommendation: string) => `
                          <div class="recommendation-item">
                            <span class="bullet">•</span>
                            <span>${recommendation}</span>
                          </div>
                        `
                      )
                      .join("")
                  : `
                      <div class="recommendation-item">
                        No specific recommendation was saved for this assessment.
                      </div>
                    `
              }

            </div>

          </div>
        `;
      })
      .join("");

    /*
     * ==========================================
     * PDF HTML
     * ==========================================
     */

    const html = `
      <!DOCTYPE html>

      <html>
      <head>

        <meta name="viewport"
              content="width=device-width, initial-scale=1.0">

        <style>

          @page {
            margin: 40px;
          }

          body {
            font-family: Arial, Helvetica, sans-serif;
            color: #243128;
            background: #ffffff;
            position: relative;
          }

          /*
           * =====================================
           * CITRUSPECS WATERMARK
           * =====================================
           */

          .watermark {
            position: fixed;

            top: 42%;
            left: 5%;

            width: 90%;

            text-align: center;

            font-size: 58px;
            font-weight: 700;
            letter-spacing: 4px;

            color: rgba(46, 125, 50, 0.08);

            transform: rotate(-30deg);

            z-index: -1;
          }

          /*
           * =====================================
           * HEADER
           * =====================================
           */

          .brand {
            text-align: center;
            margin-bottom: 25px;
          }

          .brand-title {
            color: #2E7D32;
            font-size: 27px;
            font-weight: 700;
            letter-spacing: 1px;
          }

          .brand-subtitle {
            color: #6B7280;
            font-size: 12px;
            margin-top: 5px;
          }

          /*
           * =====================================
           * SUMMARY
           * =====================================
           */

          .summary {
            background: #F3F9F5;

            border: 1px solid #DDEBDD;

            border-radius: 10px;

            padding: 14px;

            margin-bottom: 20px;
          }

          .summary-title {
            color: #2E7D32;
            font-size: 15px;
            font-weight: 700;
          }

          .summary-text {
            color: #6B7280;
            font-size: 11px;
            margin-top: 5px;
          }

          /*
           * =====================================
           * ASSESSMENT CARD
           * =====================================
           */

          .report-card {
            border: 1px solid #DDE3DE;

            border-radius: 14px;

            padding: 16px;

            margin-bottom: 18px;

            page-break-inside: avoid;
          }

          .assessment-header {
            display: flex;

            justify-content: space-between;

            align-items: flex-start;
          }

          .assessment-number {
            font-size: 9px;

            color: #89958A;

            letter-spacing: 1px;

            margin-bottom: 5px;
          }

          .verdict {
            font-size: 17px;

            font-weight: 700;
          }

          .overall-score {
            font-size: 23px;

            font-weight: 700;

            color: #2E7D32;
          }

          .date {
            font-size: 11px;

            color: #6B7280;

            margin-top: 7px;
          }

          .location {
            font-size: 11px;

            color: #6B7280;

            margin-top: 5px;
          }

          .divider {
            height: 1px;

            background: #E5E7EB;

            margin-top: 15px;
            margin-bottom: 15px;
          }

          /*
           * =====================================
           * SCORE GRID
           * =====================================
           */

          .score-grid {
            display: flex;

            gap: 10px;
          }

          .score-box {
            flex: 1;

            background: #F7F8F7;

            border-radius: 10px;

            padding: 12px;

            text-align: center;
          }

          .score-value {
            font-size: 15px;

            font-weight: 700;
          }

          .score-label {
            font-size: 9px;

            color: #7A847D;

            margin-top: 4px;
          }
            
          .recommendation-box {
  margin-top: 16px;
  padding: 12px;

  background: #F3F9F5;

  border: 1px solid #DDEBDD;

  border-radius: 10px;
}

.recommendation-title {
  color: #2E7D32;

  font-size: 11px;

  font-weight: 700;

  letter-spacing: 0.8px;

  margin-bottom: 8px;
}

.recommendation-item {
  color: #4B5563;

  font-size: 10px;

  line-height: 16px;

  margin-bottom: 5px;
}

.bullet {
  color: #2E7D32;

  font-weight: 700;
}

          /*
           * =====================================
           * FOOTER
           * =====================================
           */

          .footer {
            text-align: center;

            margin-top: 30px;

            color: #9CA3AF;

            font-size: 9px;
          }

        </style>

      </head>

      <body>

        <!-- WATERMARK -->

        <div class="watermark">
          CITRUSPECS
        </div>

        <!-- HEADER -->

        <div class="brand">

          <div class="brand-title">
            CITRUSPECS
          </div>

          <div class="brand-subtitle">
            Kabuyaw Cultivation Assessment History
          </div>

        </div>

        <!-- SUMMARY -->

        <div class="summary">

          <div class="summary-title">
            Assessment History
          </div>

          <div class="summary-text">
            Total saved assessments:
            ${reports.length}
          </div>

        </div>

        <!-- ASSESSMENTS -->

        ${reportCards}

        <!-- FOOTER -->

        <div class="footer">
          Generated by Citruspecs
        </div>

      </body>
      </html>
    `;

    /*
     * ==========================================
     * GENERATE PDF
     * ==========================================
     */
await Print.printAsync({
  html,
});

  } catch (error) {
    console.error("PDF generation error:", error);

    Alert.alert(
      "Download Failed",
      "The assessment history could not be generated as a PDF."
    );
  } finally {
    setDownloading(false);
  }
}

  /*
   * ----------------------------------------------------
   * RENDER
   * ----------------------------------------------------
   */

  return (
    <SafeAreaView
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
        },
      ]}
    >

      {/* HEADER */}

      <View style={styles.headerRow}>

        <View style={{ flex: 1 }}>

          <Text
            style={[
              styles.title,
              {
                color: theme.textPrimary,
              },
            ]}
          >
            Report History
          </Text>

          <Text
            style={[
              styles.subtitle,
              {
                color: theme.textMuted,
              },
            ]}
          >
            Your saved Kabuyaw assessments
          </Text>

        </View>

        <TouchableOpacity
          style={[
            styles.downloadButton,
            {
              backgroundColor: theme.primary,
            },
          ]}
          activeOpacity={0.85}
          onPress={downloadReport}
          disabled={downloading}
        >

          {downloading ? (
            <ActivityIndicator
              size="small"
              color="#FFFFFF"
            />
          ) : (
            <Text style={styles.downloadText}>
              ↓ PDF
            </Text>
          )}

        </TouchableOpacity>

      </View>


      {/* LOCATION / FILTER STYLE */}

      <View
        style={[
          styles.locationHeader,
          {
            borderBottomColor: theme.border,
          },
        ]}
      >

        <Text
          style={[
            styles.locationHeaderText,
            {
              color: theme.textSecondary,
            },
          ]}
        >
          Saved Assessments
        </Text>

        <View
          style={[
            styles.countBadge,
            {
              backgroundColor: theme.primaryLight,
            },
          ]}
        >

          <Text
            style={[
              styles.countText,
              {
                color: theme.primary,
              },
            ]}
          >
            {reports.length}
          </Text>

        </View>

      </View>


      {/* EMPTY STATE */}

      {reports.length === 0 ? (

        <View style={styles.emptyContainer}>

          <Text style={styles.emptyIcon}>
            🌱
          </Text>

          <Text
            style={[
              styles.emptyTitle,
              {
                color: theme.textPrimary,
              },
            ]}
          >
            No Assessments Yet
          </Text>

          <Text
            style={[
              styles.sub,
              {
                color: theme.textMuted,
              },
            ]}
          >
            Complete an assessment to see your
            Kabuyaw analysis history here.
          </Text>

        </View>

      ) : (

        <FlatList
          data={reports}
          keyExtractor={(_, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}

          renderItem={({ item, index }) => {

            const verdictStyle =
              getVerdictStyle(item.verdict);

            return (

              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              >

                {/* TOP */}

                <View style={styles.cardTop}>

                  <View style={{ flex: 1 }}>

                    <View style={styles.verdictRow}>

                      <View
                        style={[
                          styles.verdictIcon,
                          {
                            backgroundColor:
                              verdictStyle.background,
                          },
                        ]}
                      >

                        <Text
                          style={{
                            color:
                              verdictStyle.text,
                            fontWeight: "800",
                          }}
                        >
                          {verdictStyle.icon}
                        </Text>

                      </View>

                      <View>

                        <Text
                          style={[
                            styles.verdictText,
                            {
                              color:
                                verdictStyle.text,
                            },
                          ]}
                        >
                          {item.verdict || "Unknown"}
                        </Text>

                        <Text
                          style={[
                            styles.assessmentLabel,
                            {
                              color:
                                theme.textMuted,
                            },
                          ]}
                        >
                          Assessment #{reports.length - index}
                        </Text>

                      </View>

                    </View>

                  </View>


                  {/* SCORE */}

                  <View
                    style={[
                      styles.scoreCircle,
                      {
                        borderColor:
                          verdictStyle.accent,
                        backgroundColor:
                          verdictStyle.background,
                      },
                    ]}
                  >

                    <Text
                      style={[
                        styles.scoreText,
                        {
                          color:
                            verdictStyle.text,
                        },
                      ]}
                    >
                      {Number(
                        item.finalScore ?? 0
                      ).toFixed(1)}%
                    </Text>

                  </View>

                </View>


                {/* DATE */}

                <Text
                  style={[
                    styles.dateText,
                    {
                      color: theme.textMuted,
                    },
                  ]}
                >
                  {item.date}
                </Text>


                {/* LOCATION */}

                <Text
                  style={[
                    styles.locationText,
                    {
                      color: theme.textSecondary,
                    },
                  ]}
                >
                  📍{" "}
                  {item.location ||
                    "Location not available"}
                </Text>


                {/* SCORE BREAKDOWN */}

                <View style={styles.scoreRow}>

                  <MiniScore
                    value={item.leafScore}
                    label="Leaf"
                    color={Colors.green600}
                    theme={theme}
                  />

                  <MiniScore
                    value={item.soilScore}
                    label="Soil"
                    color={Colors.teal400}
                    theme={theme}
                  />

                  <MiniScore
                    value={item.climateScore}
                    label="Climate"
                    color={Colors.amber400}
                    theme={theme}
                  />

                </View>

{/* RECOMMENDATION */}

<View
  style={[
    styles.recommendationBox,
    {
      backgroundColor:
        isDarkMode
          ? theme.surfaceSecondary
          : verdictStyle.background,
    },
  ]}
>
  <Text
    style={[
      styles.recommendationLabel,
      {
        color:
          verdictStyle.text,
      },
    ]}
  >
    RECOMMENDATION
  </Text>

  {Array.isArray(item.recommendations) &&
  item.recommendations.length > 0 ? (
    item.recommendations.map(
      (recommendation: string, recIndex: number) => (
        <View
          key={recIndex}
          style={styles.recommendationItem}
        >
          <View
            style={[
              styles.recommendationBullet,
              {
                backgroundColor:
                  verdictStyle.accent,
              },
            ]}
          />

          <Text
            style={[
              styles.recommendationText,
              {
                color:
                  theme.textSecondary,
              },
            ]}
          >
            {recommendation}
          </Text>
        </View>
      )
    )
  ) : (
    <Text
      style={[
        styles.recommendationText,
        {
          color:
            theme.textSecondary,
        },
      ]}
    >
      No specific recommendation was saved for this assessment.
    </Text>
  )}
</View>

                {/* ACTIONS */}

                <View style={styles.actionRow}>

                  <TouchableOpacity
                    style={[
                      styles.viewButton,
                      {
                        backgroundColor:
                          theme.primary,
                      },
                    ]}
                    activeOpacity={0.85}
                    onPress={() => {
                      Alert.alert(
                        "Assessment",
                        `Overall Score: ${item.finalScore}%\n\nVerdict: ${item.verdict}\n\nLeaf: ${item.leafScore}%\nSoil: ${item.soilScore}%\nClimate: ${item.climateScore}%`
                      );
                    }}
                  >

                    <Text style={styles.actionText}>
                      View
                    </Text>

                  </TouchableOpacity>


                  <TouchableOpacity
                    style={[
                      styles.deleteButton,
                      {
                        backgroundColor:
                          Colors.danger,
                      },
                    ]}
                    activeOpacity={0.85}
                    onPress={() =>
                      confirmDelete(index)
                    }
                  >

                    <Text style={styles.actionText}>
                      Delete
                    </Text>

                  </TouchableOpacity>

                </View>

              </View>

            );
          }}
        />

      )}

    </SafeAreaView>
  );
}


/*
 * ----------------------------------------------------
 * MINI SCORE
 * ----------------------------------------------------
 */

function MiniScore({
  value,
  label,
  color,
  theme,
}: {
  value: number;
  label: string;
  color: string;
  theme: any;
}) {
  return (
    <View
      style={[
        styles.miniScore,
        {
          backgroundColor:
            theme.surfaceSecondary,
        },
      ]}
    >

      <View
        style={[
          styles.miniCircle,
          {
            borderColor: color,
          },
        ]}
      >

        <Text
          style={[
            styles.miniScoreText,
            {
              color,
            },
          ]}
        >
          {Number(value ?? 0).toFixed(0)}%
        </Text>

      </View>

      <Text
        style={[
          styles.miniLabel,
          {
            color:
              theme.textMuted,
          },
        ]}
      >
        {label}
      </Text>

    </View>
  );
}


const styles = StyleSheet.create({

  container: {
    flex: 1,
    paddingHorizontal: 18,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 14,
    paddingBottom: 10,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
  },

  subtitle: {
    fontSize: 13,
    marginTop: 3,
  },

  downloadButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    minWidth: 76,
    alignItems: "center",
    justifyContent: "center",
  },

  downloadText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },

  locationHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    paddingVertical: 10,
    marginBottom: 12,
  },

  locationHeaderText: {
    fontSize: 12,
    fontWeight: "600",
  },

  countBadge: {
    minWidth: 26,
    height: 26,
    paddingHorizontal: 7,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  countText: {
    fontSize: 12,
    fontWeight: "700",
  },

  listContent: {
    paddingBottom: 25,
  },

  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    marginBottom: 14,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },

  cardTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  verdictRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  verdictIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 9,
  },

  verdictText: {
    fontSize: 18,
    fontWeight: "700",
  },

  assessmentLabel: {
    fontSize: 10,
    marginTop: 2,
  },

  scoreCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 5,
    alignItems: "center",
    justifyContent: "center",
  },

  scoreText: {
    fontSize: 14,
    fontWeight: "800",
  },

  dateText: {
    fontSize: 10,
    marginTop: 10,
  },

  locationText: {
    fontSize: 11,
    marginTop: 3,
  },

  scoreRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },

  miniScore: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 9,
    alignItems: "center",
  },

  miniCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
  },

  miniScoreText: {
    fontSize: 10,
    fontWeight: "800",
  },

  miniLabel: {
    fontSize: 9,
    marginTop: 5,
    fontWeight: "600",
  },

  recommendationBox: {
  marginTop: 12,
  borderRadius: 11,
  padding: 11,
},

recommendationLabel: {
  fontSize: 9,
  fontWeight: "800",
  letterSpacing: 0.7,
  marginBottom: 4,
},

recommendationText: {
  flex: 1,
  fontSize: 11,
  lineHeight: 16,
},

recommendationItem: {
  flexDirection: "row",
  alignItems: "flex-start",
  marginBottom: 7,
},

recommendationBullet: {
  width: 7,
  height: 7,
  borderRadius: 4,
  marginTop: 5,
  marginRight: 8,
},

  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },

  viewButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  deleteButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  actionText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },

  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 35,
    marginBottom: 80,
  },

  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 7,
  },

  sub: {
    textAlign: "center",
    fontSize: 14,
    lineHeight: 21,
  },

});