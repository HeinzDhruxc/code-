import React, { useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";
import  AlertModal from "../components/AlertModal";
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Polyline } from "react-native-svg";
import { Colors } from '../constants/Colors';
import { useTheme } from '../context/themecontext';
import { StepBar } from '../components/StepBar';
import { SectionCard } from '../components/SectionCard';
import { CTAButton } from '../components/CTAButton';
import CameraScanner, { CaptureResult } from '../components/CameraScanner';
import { analyzeLeafLocal } from "../services/localleafinference";
import * as ImagePicker from 'expo-image-picker';
import { File } from "expo-file-system";
import { fetch as expoFetch } from "expo/fetch";

  // NEW: backend response
 type BackendResult = {
  leafScore: number;
  leafLabel: string;
  leaf: {
    label: string;
    confidence: number;
  };
};

type ScreenMode =
  | "form"
  | "camera"
  | "tree-video";


const PHOTO_SECTIONS = [
  {
    id: "upper",
    title: "Upper Canopy",
    icon: "🌱",
    description: "Capture young developing leaves where early disease symptoms and nutrient deficiencies usually appear first."
  },
  {
    id: "middle",
    title: "Middle Canopy",
    icon: "🌿",
    description: "Capture mature, fully developed leaves. These best represent the tree's current physiological health.",
  },
  {
    id: "lower",
    title: "Lower Canopy",
    icon: "🌳",
    description: "Capture mature leaves from the upper canopy. These leaves help evaluate natural aging and overall canopy condition.",
  },
];


export default function LeafScreen() {
  const [treeVideoUri, setTreeVideoUri] =
  useState<string | null>(null);

const [treeVideoVerified, setTreeVideoVerified] =
  useState(false);

const [verifyingVideo, setVerifyingVideo] =
  useState(false);

  const { theme, isDarkMode } = useTheme();

const [showAlert, setShowAlert] = useState(false);
const [alertTitle, setAlertTitle] = useState("");
const [alertMessage, setAlertMessage] = useState("");

const [alertAction, setAlertAction] =
  useState<"reset-leaves" | "retake-video" | "close">(
    "reset-leaves"
  );

const router = useRouter();

  const [mode, setMode] = useState<ScreenMode>('form');
  const [photos, setPhotos] = useState<(string | null)[]>([
  null,
  null,
  null,
]);

  const [currentPhoto, setCurrentPhoto] = useState<number>(0);
  const [wrongSubject, setWrongSubject] = useState(false);


const [backendResults, setBackendResults] = useState<{
  upper: BackendResult | null;
  middle: BackendResult | null;
  lower: BackendResult | null;
}>({
  upper: null,
  middle: null,
  lower: null,
});



const uploadTreeVideo = async (videoUri: string) => {
  const videoFile = new File(videoUri);

  if (!videoFile.exists) {
    throw new Error("The recorded video file does not exist.");
  }

  const formData = new FormData();
  formData.append("video", videoFile);

  console.log("Uploading tree video for actual YOLO verification...");

  const response = await expoFetch(
    "https://facecloth-famine-unjustly.ngrok-free.dev/validate-tree-video",
    {
      method: "POST",
      headers: {
        "ngrok-skip-browser-warning": "1",
      },
      body: formData,
    }
  );

  const data: any = await response.json().catch(() => null);

  console.log("YOLO verification HTTP status:", response.status);
  console.log("YOLO verification response:", data);

  if (!response.ok) {
    throw new Error(
      data?.message ?? `Video verification failed: HTTP ${response.status}`
    );
  }

  return data;
};

  // ✅ UPDATED capture handler
  async function handleCapture(result: CaptureResult) {
  const canopy = PHOTO_SECTIONS[currentPhoto].id;

  if (result.mediaType === "video") {

  setMode("form");
  setVerifyingVideo(true);

  console.log("Tree video saved:", result.uri);

  try {

    const response = await uploadTreeVideo(result.uri);

    console.log(
      "========== TREE VIDEO VERIFICATION =========="
    );
    console.log(
      JSON.stringify(response, null, 2)
    );
    console.log(
      "============================================="
    );

    // ------------------------------------------
    // VERIFIED
    // ------------------------------------------

    if (response.verified === true) {

      setTreeVideoUri(result.uri);
      setTreeVideoVerified(true);
      setAlertAction("close");

      setAlertTitle("Tree Video Verified");
      setAlertMessage(
        "The tree video passed YOLO and video verification. You may now continue to Soil Analysis."
      );
      setShowAlert(true);

    }

    // ------------------------------------------
    // NOT VERIFIED
    // ------------------------------------------

    else {

      setTreeVideoUri(null);
      setTreeVideoVerified(false);
      setAlertAction("retake-video");

      setAlertTitle("Video Verification Failed");
      setAlertMessage(
        response.message ??
        "The tree video could not be verified. Please record the tree again."
      );
      setShowAlert(true);
    }

  } catch (error) {

    console.error(
      "Tree video verification failed:",
      error
    );

    setTreeVideoUri(null);
    setTreeVideoVerified(false);
    setAlertAction("retake-video");

    setAlertTitle("Video Verification Failed");
    setAlertMessage(
      "The tree video could not be verified. Please check your internet connection and try again."
    );
    setShowAlert(true);

  } finally {

    setVerifyingVideo(false);

  }

  return;
}

  // Reject soil immediately
  if (result.detectedSubject === "soil") {
    setWrongSubject(true);
    setMode("camera");
    return;
  }

  // Close camera immediately after capturing the photo
setMode("form");

  try {
    const response: any = await analyzeLeafLocal(
  result.uri,
  canopy as "upper" | "middle" | "lower"
);

    console.log("========== BACKEND ==========");
    console.log(JSON.stringify(response, null, 2));
    console.log("=============================");

    // Invalid image
    if (response.status === "retake") {
  setAlertTitle("Image Validation Failed");
  setAlertMessage(response.message ?? "Please retake the photo.");
  setShowAlert(true);

  return;
}

    // Save image only after successful validation
    setPhotos(prev => {
      const updated = [...prev];
      updated[currentPhoto] = result.uri;
      return updated;
    });

    // Save backend result to the correct canopy
    setBackendResults(prev => ({
      ...prev,
      [canopy]: response,
    }));

    // Move automatically to the next canopy
    if (currentPhoto < PHOTO_SECTIONS.length - 1) {
      const nextPhoto = currentPhoto + 1;

      setCurrentPhoto(nextPhoto);
      setWrongSubject(false);
      setMode("form");

      console.log(
        `Moving from ${PHOTO_SECTIONS[currentPhoto].title} to ${PHOTO_SECTIONS[nextPhoto].title}`
      );
    } else {
      // All 3 completed
      setWrongSubject(false);
      setMode("form");

      console.log("========== ALL 3 CANOPIES COMPLETED ==========");
    }

  } catch (error) {
  console.error(
    "Cloud backend error:",
    error
  );

  alert(
    "Leaf analysis failed. Please check your internet connection and try again."
  );
}
}

 const imagePicker = async () => {
  const permission =
    await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permission.granted) {
    alert("Permission required to access gallery");
    return;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 1,
    allowsEditing: false,
  });

  if (!result.canceled) {
    await handleCapture({
      uri: result.assets[0].uri,
      detectedSubject: "leaf",
    });
  }
};

if (mode === "camera" || mode === "tree-video") {
  return (
    <CameraScanner
      mode={
        mode === "tree-video"
          ? "tree-video"
          : "leaf"
      }
      onCapture={handleCapture}
      onCancel={() => setMode("form")}
    />
  );
}
  return (
    
    <SafeAreaView
  style={[
    styles.safe,
    {
      backgroundColor: theme.background,
    },
  ]}
>
      <AlertModal
  visible={showAlert}
  title={alertTitle}
  message={alertMessage}
  buttonText={
    alertAction === "retake-video"
      ? "Retake Video"
      : alertAction === "close"
        ? "OK"
        : "Retake Photo"
  }
  onPress={() => {
    setShowAlert(false);

    if (alertAction === "close") {
      return;
    }

    // ------------------------------------------
    // RETAKE VIDEO ONLY
    // ------------------------------------------
    if (alertAction === "retake-video") {
      setTreeVideoUri(null);
      setTreeVideoVerified(false);
      setMode("tree-video");

      return;
    }

    // ------------------------------------------
    // RESET LEAF PHOTOS
    // ------------------------------------------
    setPhotos([null, null, null]);
    setCurrentPhoto(0);

    setBackendResults({
      upper: null,
      middle: null,
      lower: null,
    });

    setTreeVideoUri(null);
    setTreeVideoVerified(false);

    setWrongSubject(false);
    setMode("camera");
  }}
/>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none"
            stroke={theme.textPrimary} strokeWidth={2} strokeLinecap="round">
            <Polyline points="15,18 9,12 15,6" />
          </Svg>
        </TouchableOpacity>
        <View>
          <Text style={[styles.pageTitle, { color: theme.textPrimary }]}>
  Leaf Health Analysis
</Text>

<Text style={[styles.pageSub, { color: theme.textMuted }]}>
  Step 1 of 3
</Text>
        </View>
      </View>

      <StepBar total={3} current={1} />

      <ScrollView
  style={[
    styles.body,
    {
      backgroundColor: theme.background,
    },
  ]}
  showsVerticalScrollIndicator={false}
>

        {wrongSubject && (
  <View
    style={[
      styles.warningBanner,
      {
        backgroundColor: isDarkMode ? '#3A2A16' : '#FFE0B2',
        borderColor: isDarkMode ? '#6B4A24' : '#F0C27B',
      },
    ]}
  >
    <Text
      style={[
        styles.warningText,
        {
          color: isDarkMode ? '#FAC775' : '#C56A00',
        },
      ]}
    >
      ⚠️ Soil detected. Please scan a leaf.
    </Text>
  </View>
)}

        {/* Scan */}
        <SectionCard label="Capture 3 Leaf Photos">

          <View
  style={[
    styles.infoBanner,
    {
      backgroundColor: theme.surfaceSecondary,
      borderColor: theme.border,
    },
  ]}
>
    <Text style={[styles.infoTitle, { color: theme.primary }]}>
        Why capture 3 leaf photos?
    </Text>

    <Text
  style={[
    styles.infoDescription,
    { color: theme.textSecondary },
  ]}
>
        To reduce sampling bias, Citruspecs analyzes leaves from the upper,
        middle, and lower sections of the tree. This provides a more
        representative assessment of the tree's overall health.
    </Text>
</View>


{PHOTO_SECTIONS.map((section, index) => (

<TouchableOpacity
  key={index}
  style={[
    styles.scanCard,
    {
      backgroundColor: theme.surface,
      borderColor: theme.border,
    },
  ]}
  onPress={() => {
        setCurrentPhoto(index);
        setMode("camera");
    }}
>

<View style={styles.cardHeader}>

<Text style={styles.sectionIcon}>
    {section.icon}
</Text>

<View style={{ flex: 1 }}>

<Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
  {section.title}
</Text>

<Text
  style={[
    styles.sectionDescription,
    { color: theme.textSecondary },
  ]}
>
  {section.description}
</Text>

</View>

</View>

{photos[index] ? (
  <View>
    <View style={styles.imageContainer}>
      <Image
        source={{ uri: photos[index]! }}
        style={styles.capturedThumb}
      />

      <View style={styles.capturedOverlay}>
        <Text style={styles.rescanText}>
          🔄 Tap to Rescan
        </Text>
      </View>
    </View>

    {backendResults[section.id as "upper" | "middle" | "lower"] && (
      <View
        style={[
          styles.conditionCard,
          {
            backgroundColor: theme.surfaceSecondary,
            borderColor: theme.border,
          },
        ]}
      >
        <Text
          style={[
            styles.conditionLabel,
            { color: theme.textMuted },
          ]}
        >
          CONDITION
        </Text>

        <Text
          style={[
            styles.conditionValue,
            { color: theme.textPrimary },
          ]}
        >
          {backendResults[
            section.id as "upper" | "middle" | "lower"
          ]?.leaf?.label}
        </Text>

        <Text
          style={[
            styles.conditionConfidence,
            { color: theme.textSecondary },
          ]}
        >
          Confidence:{" "}
          {Math.round(
            (backendResults[
              section.id as "upper" | "middle" | "lower"
            ]?.leaf?.confidence ?? 0) * 100
          )}
          %
        </Text>
      </View>
    )}
  </View>
) : (

<View
  style={[
    styles.captureArea,
    {
      borderColor: theme.primary,
      backgroundColor: isDarkMode ? '#17221A' : 'transparent',
    },
  ]}
>
  <Text style={styles.cameraIcon}>
    📷
  </Text>

  <Text style={[styles.captureText, { color: theme.primary }]}>
    Tap to Capture
  </Text>
</View>

)}

{photos[index] && (
<View style={styles.doneBadge}>
    <Text style={styles.doneText}>
        ✓ Captured
    </Text>
</View>
)}

</TouchableOpacity>

))}

<TouchableOpacity
  style={[
    styles.galleryBtn,
    {
      backgroundColor: theme.primaryDark,
    },
  ]}
  onPress={imagePicker}
>
  <Text style={{ color: '#fff', fontWeight: '600' }}>
    Choose from Gallery
  </Text>
</TouchableOpacity>

        {verifyingVideo && (
          <View
            style={[
              styles.verifyingBanner,
              {
                backgroundColor: theme.surfaceSecondary,
                borderColor: theme.border,
              },
            ]}
          >
            <ActivityIndicator size="small" color={theme.primary} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: theme.textPrimary, fontWeight: "700" }}>
                Verifying tree video...
              </Text>
              <Text style={{ color: theme.textSecondary, marginTop: 4 }}>
                Please wait while YOLO checks the recorded video. This may take a little while.
              </Text>
            </View>
          </View>
        )}

  {/* TREE clip SCANNING */}
<View
  style={[
    styles.scanCard,
    {
      backgroundColor: theme.surface,
      borderColor: theme.border,
    },
  ]}
>
  <Text
    style={[
      styles.sectionTitle,
      { color: theme.textPrimary },
    ]}
  >
    🎥 Tree Video Scanning
  </Text>

  <Text
    style={[
      styles.sectionDescription,
      {
        color: theme.textSecondary,
        marginVertical: 12,
      },
    ]}
  >
    Record a video of the entire Kabuyaw tree
    after capturing all three canopy photos.
  </Text>

  {treeVideoUri ? (
    <View
      style={[
        styles.conditionCard,
        {
          backgroundColor: theme.surfaceSecondary,
          borderColor: theme.border,
        },
      ]}
    >
      <Text
        style={[
          styles.conditionValue,
          { color: theme.textPrimary },
        ]}
      >
        ✓ Video Captured
      </Text>
      
<Text
  style={[
    styles.conditionConfidence,
    { color: theme.textSecondary },
  ]}
>
  Verified by tree video analysis.
</Text>

      <TouchableOpacity
        onPress={() => {
          setTreeVideoUri(null);
          setMode("tree-video");
        }}
      >
        <Text
          style={{
            color: theme.primary,
            marginTop: 10,
            fontWeight: "600",
          }}
        >
          Record Again
        </Text>
      </TouchableOpacity>
    </View>
  ) : (
    <TouchableOpacity
      style={[
        styles.captureArea,
        {
          borderColor: theme.primary,
          backgroundColor: isDarkMode
            ? "#17221A"
            : "transparent",
          opacity: photos.every(Boolean) && !verifyingVideo ? 1 : 0.5,
        },
      ]}
      disabled={!photos.every(Boolean) || verifyingVideo}
      onPress={() => setMode("tree-video")}
    >
      <Text style={styles.cameraIcon}>
        🎥
      </Text>

      <Text
        style={[
          styles.captureText,
          { color: theme.primary },
        ]}
      >
        {photos.every(Boolean)
          ? "Record Tree Video"
          : "Complete 3 Canopy Photos First"}
      </Text>
    </TouchableOpacity>
  )}
</View>

       <CTAButton label="Continue to Soil Analysis →" onPress={() => {

        console.log("========== CONTINUE ==========");
        console.log("Photos:");
        console.log(photos);

console.log("Backend Results:");
console.log(JSON.stringify(backendResults, null, 2));

console.log("==============================");

if (photos.includes(null)) {
  setAlertAction("reset-leaves");

  setAlertTitle("Incomplete Photos");
  setAlertMessage(
    "Please capture all 3 leaf photos."
  );
  setShowAlert(true);

  return;
}

if (
  !backendResults.upper ||
  !backendResults.middle ||
  !backendResults.lower
) {
  setAlertAction("reset-leaves");

  setAlertTitle("Invalid Leaf");
  setAlertMessage(
    "Please scan a valid Citrus hystrix leaf."
  );
  setShowAlert(true);

  return;
}

// --------------------------------------------------
// REQUIRE VERIFIED TREE VIDEO
// --------------------------------------------------

if (!treeVideoUri || !treeVideoVerified) {
  setAlertAction("retake-video");

  setAlertTitle("Tree Video Required");
  setAlertMessage(
    "Please record and verify the 5-second tree video before continuing to Soil Analysis."
  );
  setShowAlert(true);

  return;
}

if (!treeVideoVerified || !treeVideoUri) {
  setAlertAction("retake-video");

  setAlertTitle("Tree Video Required");
  setAlertMessage(
    "Please record and verify the 15-second tree video before continuing to Soil Analysis."
  );
  setShowAlert(true);

  return;
}

const finalLeafScore =
  (
    backendResults.upper.leafScore +
    backendResults.middle.leafScore +
    backendResults.lower.leafScore
  ) / 3;

  
// --------------------------------------------------
// SAVE ALL 3 LEAF ASSESSMENTS
// --------------------------------------------------

const leafAssessments = [
  {
    canopy: "upper",
    label: backendResults.upper!.leaf.label,
    confidence: backendResults.upper!.leaf.confidence,
    leafScore: backendResults.upper!.leafScore,
  },
  {
    canopy: "middle",
    label: backendResults.middle!.leaf.label,
    confidence: backendResults.middle!.leaf.confidence,
    leafScore: backendResults.middle!.leafScore,
  },
  {
    canopy: "lower",
    label: backendResults.lower!.leaf.label,
    confidence: backendResults.lower!.leaf.confidence,
    leafScore: backendResults.lower!.leafScore,
  },
];


// --------------------------------------------------
// FIND UNHEALTHY LEAVES
// --------------------------------------------------

const unhealthyAssessments = leafAssessments.filter(
  item => item.label !== "Healthy"
);

const healthyCount = leafAssessments.filter(
  item => item.label === "Healthy"
).length;

const unhealthyCount = unhealthyAssessments.length;


// --------------------------------------------------
// BACKWARD COMPATIBILITY
// --------------------------------------------------
// Keep finalLeafLabel for existing parts of the app,
// but DO NOT use it as the only leaf information.

let finalLeafLabel = "Healthy";

if (unhealthyAssessments.length > 0) {
  finalLeafLabel = unhealthyAssessments[0].label;
}


console.log("========== LEAF SUMMARY ==========");

console.log("Final Leaf Score:", finalLeafScore);

console.log("Healthy Count:", healthyCount);

console.log("Unhealthy Count:", unhealthyCount);

console.log(
  "Leaf Assessments:",
  JSON.stringify(leafAssessments, null, 2)
);

console.log("Final Leaf Label:", finalLeafLabel);

console.log("==================================");


// --------------------------------------------------
// SEND ALL INFORMATION TO SOIL SCREEN
// --------------------------------------------------

router.push({
  pathname: "/soil",

  params: {
    leafScore: String(finalLeafScore),

    // Keep this for compatibility
    leafLabel: finalLeafLabel,

    // NEW
    leafAssessments: JSON.stringify(leafAssessments),
  },
});
        console.log("FINAL LEAF SCORE");
        console.log(finalLeafScore);

        console.log("FINAL LABEL");
        console.log(finalLeafLabel);
       }}
    />

        <View style={{ height: 40 }} />
        </SectionCard>
      </ScrollView>
    </SafeAreaView>

  );
}

const styles = StyleSheet.create({
  doneBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "#22C55E",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },

  doneText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
  },

  infoBanner: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
  },

  infoTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },

  infoDescription: {
    fontSize: 14,
    lineHeight: 22,
  },

  scanCard: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },

  sectionIcon: {
    fontSize: 34,
    marginRight: 14,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
  },

  sectionDescription: {
    fontSize: 13,
    marginTop: 4,
  },

  captureArea: {
    height: 170,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
  },

  cameraIcon: {
    fontSize: 42,
  },

  captureText: {
    marginTop: 10,
    fontWeight: "600",
  },

  imageContainer: {
    height: 170,
    borderRadius: 16,
    overflow: "hidden",
  },

  safe: {
    flex: 1,
  },

  header: {
    flexDirection: "row",
    padding: 16,
  },

  backBtn: {
    marginRight: 10,
  },

  pageTitle: {
    fontSize: 16,
    fontWeight: "600",
  },

  pageSub: {
    fontSize: 12,
    marginTop: 2,
  },

  body: {
    flex: 1,
    padding: 20,
  },

  capturedThumb: {
    width: "100%",
    height: "100%",
    position: "absolute",
  },

  capturedOverlay: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.4)",
  },

  rescanText: {
    color: "#fff",
    fontWeight: "600",
  },

  resultImage: {
    width: "100%",
    height: 150,
    marginBottom: 10,
  },

  resultStatus: {
    fontSize: 16,
    fontWeight: "bold",
  },

  resultConf: {
    fontSize: 12,
  },

  resultRec: {
    padding: 10,
    borderRadius: 10,
  },

  resultRecText: {
    fontSize: 12,
  },

  warningBanner: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 16,
  },

  warningText: {
    fontWeight: "600",
  },

  galleryBtn: {
    marginTop: 20,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  verifyingBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 12,
    marginBottom: 16,
  },

  conditionCard: {
  marginTop: 10,
  padding: 12,
  borderRadius: 12,
  borderWidth: 1,
},

conditionLabel: {
  fontSize: 10,
  fontWeight: "600",
  letterSpacing: 1,
  marginBottom: 4,
},

conditionValue: {
  fontSize: 16,
  fontWeight: "700",
  marginBottom: 4,
},

conditionConfidence: {
  fontSize: 12,
},

});
