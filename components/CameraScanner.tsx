import React, { useRef, useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";

export type CaptureResult = {
  uri: string;
  detectedSubject: "soil" | "leaf";
};

export type CameraScannerProps = {
  mode: "leaf" | "soil";
  onCapture: (result: CaptureResult) => void;
  onCancel: () => void;
};

const CameraScanner = ({ mode, onCapture, onCancel }: CameraScannerProps) => {
  const cameraRef = useRef<CameraView>(null);

  const [permission, requestPermission] = useCameraPermissions();

  const [facing] = useState<"back" | "front">("back");

  const [capturing, setCapturing] = useState(false); 

  useEffect(() => {
  if (permission && !permission.granted) {
    requestPermission();
  }
}, [permission]);


  if (!permission) {
    return <Text>Requesting camera permission...</Text>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "#fff" }}>No camera permission</Text>
        <TouchableOpacity onPress={requestPermission}>
          <Text style={{ color: "skyblue", marginTop: 10 }}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePicture = async () => {
  if (!cameraRef.current || capturing) return;

  setCapturing(true);

  try {
    const photo = await cameraRef.current.takePictureAsync({
    quality: 0.8,
});

// Close camera immediately
onCancel();

// Give LeafScreen time to render
setTimeout(() => {
  onCapture({
    uri: photo.uri,
    detectedSubject: mode === "leaf" ? "leaf" : "soil",
  });
}, 100);

  
  } catch (err) {
    console.log(err);
  } finally {
    setCapturing(false);
  }
};

  return (
    <View style={styles.container}>
      {/* CAMERA */}
      <CameraView ref={cameraRef} style={styles.camera} facing={facing}>

        {/* GRID OVERLAY */}
        <View style={styles.grid}>
          <View style={[styles.vLine, { left: "33%" }]} />
          <View style={[styles.vLine, { left: "66%" }]} />
          <View style={[styles.hLine, { top: "33%" }]} />
          <View style={[styles.hLine, { top: "66%" }]} />
        </View>

        {/* TOP TEXT */}
        <View style={styles.topBar}>
          <Text style={styles.title}>
            Scan {mode === "leaf" ? "Leaf" : "Soil"}
          </Text>
        </View>

        {/* BOTTOM BUTTONS */}
        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
            <Text style={{ color: "#fff" }}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.captureBtn} onPress={takePicture}>
            <View style={styles.captureInner} />
          </TouchableOpacity>
        </View>
        
      </CameraView>
    </View>
  );
};

const styles = StyleSheet.create({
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

  grid: {
    ...StyleSheet.absoluteFillObject,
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

  captureInner: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: "#fff",
  },
});

export default CameraScanner;