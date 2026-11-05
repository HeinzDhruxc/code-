import React, { useRef, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";

export type CameraMode =
  | "leaf"
  | "soil"
  | "whole-tree"
  | "tree-video";

export type CaptureResult = {
  uri: string;
  detectedSubject: CameraMode;
  mediaType?: "photo" | "video";
};

export type CameraScannerProps = {
  mode: CameraMode;
  onCapture: (result: CaptureResult) => void;
  onCancel: () => void;
};

const CameraScanner = ({
  mode,
  onCapture,
  onCancel,
}: CameraScannerProps) => {
  const cameraRef = useRef<CameraView>(null);

  const [permission, requestPermission] = useCameraPermissions();
  const [capturing, setCapturing] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [countdown, setCountdown] = useState(0);

  if (!permission) {
    return (
      <View style={styles.center}>
        <Text style={styles.whiteText}>
          Requesting camera permission...
        </Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.whiteText}>
          No camera permission
        </Text>

        <TouchableOpacity
          onPress={requestPermission}
          style={styles.permissionBtn}
        >
          <Text style={styles.permissionText}>
            Grant Permission
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const getCameraTitle = () => {
    switch (mode) {
      case "leaf":
        return "Scan Leaf";

        case "tree-video":
  return "Tree Video Scanning";

      default:
        return "Camera";
    }
  };

  const takePicture = async () => {
    if (!cameraRef.current || !cameraReady || capturing) {
      return;
    }

    setCapturing(true);

    try {
      console.log("========== CAMERA ==========");
      console.log("Camera mode:", mode);
      console.log("Camera ready:", cameraReady);
      console.log("Taking picture...");
      console.log("============================");

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
      });

      if (!photo?.uri) {
        console.log("No photo URI returned.");
        return;
      }

      console.log("Photo captured:", photo.uri);

      /*
       * The same CameraScanner is now used by:
       *
       * Leaf Assessment
       * Soil Assessment
       * Tree Screening
       *
       * We simply return the selected mode
       * so the parent screen knows what was captured.
       */

      onCapture({
        uri: photo.uri,
        detectedSubject: mode,
      });

    } catch (error) {
      console.log("Camera capture error:", error);
    } finally {
      setCapturing(false);
    }
  };

  
const recordTreeVideo = async () => {
  if (
    !cameraRef.current ||
    !cameraReady ||
    capturing ||
    isRecording
  ) {
    return;
  }

  let countdownTimer: ReturnType<typeof setInterval> | null = null;

  try {
    setIsRecording(true);
    setCountdown(5);

    console.log("Starting 15-second tree video recording...");

    // Start recording and automatically stop after 15 seconds.
    const recordingPromise = cameraRef.current.recordAsync({
      maxDuration: 5,
    });

    // Display the remaining recording time.
    countdownTimer = setInterval(() => {
      setCountdown((previous) => Math.max(0, previous - 1));
    }, 1000);

    const video = await recordingPromise;

    if (video?.uri) {
      console.log("5-second video recorded:", video.uri);

      onCapture({
        uri: video.uri,
        detectedSubject: "tree-video",
        mediaType: "video",
      });
    } else {
      console.log("No video URI returned.");
    }
  } catch (error) {
    console.log("Video recording error:", error);
  } finally {
    if (countdownTimer) {
      clearInterval(countdownTimer);
    }

    setCountdown(0);
    setIsRecording(false);
  }
};


const stopTreeVideo = () => {
  if (isRecording) {
    cameraRef.current?.stopRecording();
  }
};

  return (
    <View style={styles.container}>

      <CameraView
  ref={cameraRef}
  style={styles.camera}
  facing="back"
  mode={mode === "tree-video" ? "video" : "picture"}
  mute={mode === "tree-video"}
  onCameraReady={() => {
    console.log("Camera is ready.");
    setCameraReady(true);
  }}
/>

      {/* GRID */}
      <View pointerEvents="none" style={styles.grid}>
        <View style={[styles.vLine, { left: "33%" }]} />
        <View style={[styles.vLine, { left: "66%" }]} />
        <View style={[styles.hLine, { top: "33%" }]} />
        <View style={[styles.hLine, { top: "66%" }]} />
      </View>

      {/* TOP BAR */}
      <View pointerEvents="none" style={styles.topBar}>
        <Text style={styles.title}>
          {getCameraTitle()}
        </Text>
      </View>

      {/* BOTTOM BAR */}
      <View style={styles.bottomBar}>
  <TouchableOpacity
    style={styles.cancelBtn}
    onPress={onCancel}
    disabled={capturing || isRecording}
  >
    <Text style={styles.whiteText}>
      Cancel
    </Text>
  </TouchableOpacity>

  {mode === "tree-video" ? (
    <TouchableOpacity
      style={[
        styles.captureBtn,
        (!cameraReady || capturing) &&
          styles.captureBtnDisabled,
      ]}
      onPress={recordTreeVideo}
disabled={!cameraReady || capturing || isRecording}
    >
      <View
        style={[
          styles.captureInner,
          isRecording && styles.recordingInner,
        ]}
      />
    </TouchableOpacity>
  ) : (
    <TouchableOpacity
      style={[
        styles.captureBtn,
        (!cameraReady || capturing) &&
          styles.captureBtnDisabled,
      ]}
      onPress={takePicture}
      disabled={!cameraReady || capturing}
    >
      <View style={styles.captureInner} />
    </TouchableOpacity>
  )}
</View>

      
{isRecording && (
  <View
    pointerEvents="none"
    style={styles.recordingOverlay}
  >
    <Text style={styles.recordingText}>
      Recording whole tree: {countdown}s remaining
    </Text>
  </View>
)}
      {capturing && (
        <View style={styles.capturingOverlay}>
          <Text style={styles.capturingText}>
            Processing...
          </Text>
        </View>
      )}

    </View>
  );
};

const styles = StyleSheet.create({

  recordingInner: {
  width: 28,
  height: 28,
  borderRadius: 6,
  backgroundColor: "#EF4444",
},

  container: {
    flex: 1,
    backgroundColor: "#000",
  },

  camera: {
    flex: 1,
  },

  center: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },

  whiteText: {
    color: "#fff",
  },

  permissionBtn: {
    marginTop: 15,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#2E7D32",
  },

  permissionText: {
    color: "#fff",
    fontWeight: "600",
  },

  grid: {
    ...StyleSheet.absoluteFill,
  },

  vLine: {
    position: "absolute",
    width: 1,
    height: "100%",
    backgroundColor: "rgba(255,255,255,0.3)",
  },

  hLine: {
    position: "absolute",
    width: "100%",
    height: 1,
    backgroundColor: "rgba(255,255,255,0.3)",
  },

  topBar: {
    position: "absolute",
    top: 50,
    width: "100%",
    alignItems: "center",
  },

  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },

  bottomBar: {
    position: "absolute",
    bottom: 40,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },

  cancelBtn: {
    padding: 10,
  },

  captureBtn: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 4,
    borderColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },

  captureBtnDisabled: {
    opacity: 0.5,
  },

  captureInner: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: "#fff",
  },

  capturingOverlay: {
    position: "absolute",
    bottom: 125,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },

  
recordingOverlay: {
  position: "absolute",
  bottom: 125,
  alignSelf: "center",
  backgroundColor: "rgba(127, 29, 29, 0.95)",
  paddingHorizontal: 18,
  paddingVertical: 12,
  borderRadius: 12,
},

recordingText: {
  color: "#FFFFFF",
  fontSize: 15,
  fontWeight: "700",
},

  capturingText: {
    color: "#fff",
    fontWeight: "600",
  },
});

export default CameraScanner;