import React, { useState } from 'react';
import {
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
import Svg, { Path, Circle, Polyline } from 'react-native-svg';
import { Colors } from '../constants/Colors';
import { StepBar } from '../components/StepBar';
import { SectionCard } from '../components/SectionCard';
import { CTAButton } from '../components/CTAButton';
import CameraScanner, { CaptureResult } from '../components/CameraScanner';
import { LeafCondition, LEAF_DATA } from '../services/scoring';
import * as ImagePicker from 'expo-image-picker';

type ScreenMode = 'form' | 'camera';

export default function LeafScreen() {
  
  const [showAlert, setShowAlert] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const router = useRouter();

  const [mode, setMode] = useState<ScreenMode>('form');
  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  const [selected, setSelected] = useState<LeafCondition | null>(null);
  const [wrongSubject, setWrongSubject] = useState(false);

  // NEW: backend response
  const [backendData, setBackendData] = useState<any>(null);

  // Upload image to Python backend
  const uploadImage = async (imageUri: string) => {
    const formData = new FormData();

    formData.append('file', {
      uri: imageUri,
      name: 'leaf.jpg',
      type: 'image/jpeg',
    } as any);

    const response = await fetch('http://192.168.18.8:5000/analyze', {
       method: 'POST',
       body: formData,
      });

    const data = await response.json();
    return data;
  };

  // ✅ UPDATED capture handler
  async function handleCapture(result: CaptureResult) {
  setCapturedUri(result.uri);

  // 🚨 Reject if wrong subject (from camera AI)
  if (result.detectedSubject === 'soil') {
    setWrongSubject(true);
    setMode('camera'); // reopen camera immediately
    return;
  }

  try {
    const response = await uploadImage(result.uri);

    // 🚨 BACKEND RETAKE (THIS IS WHERE IT GOES)\
      if (response.status === "retake") {
    setAlertTitle("Image Validation Failed");
    setAlertMessage(response.message);
    setShowAlert(true);
    return;
}

    // ✅ VALID RESPONSE
    setBackendData(response);

    if (
    response.leaf?.label === "citrus_hystrix" &&
    response.leaf?.confidence >= 0.75
    ) {
     setSelected("h");
     } else {
      setSelected("d");
     }

  } catch (error) {
    console.log("Backend error:", error);
    alert("Server error. Try again.");
  }

  setMode('form');
}

  if (mode === 'camera') {
    return (
      <CameraScanner
        mode="leaf"
        onCapture={handleCapture}
        onCancel={() => setMode('form')}
      />
    );
  }

  const imagePicker = async () => {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permission.granted) {
    alert('Permission required to access gallery');
    return;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 1,
  });

  if (!result.canceled) {
    const imageUri = result.assets[0].uri;

    // reuse your existing capture logic
    handleCapture({
      uri: imageUri,
      detectedSubject: 'leaf', // assume leaf for now
    });
  }
};

  const data = selected ? LEAF_DATA[selected] : null;

  const resultBg =
    selected === 'h' ? Colors.green50 :
    selected === 'd' ? Colors.coral50 :
    Colors.amber50;

  const resultColor =
    selected === 'h' ? Colors.green600 :
    selected === 'd' ? Colors.coral400 :
    Colors.amber400;

  return (
    
    <SafeAreaView style={styles.safe}>
      <AlertModal visible={showAlert}
        title={alertTitle}
        message={alertMessage}
        buttonText="Retake Photo"
        onPress={() => {
    setShowAlert(false);

    setCapturedUri(null);
    setBackendData(null);
    setSelected(null);
    setWrongSubject(false);

    setMode("camera");
}}
/>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Svg width={18} height={18} viewBox="0 0 24 24" fill="none"
            stroke={Colors.gray800} strokeWidth={2} strokeLinecap="round">
            <Polyline points="15,18 9,12 15,6" />
          </Svg>
        </TouchableOpacity>
        <View>
          <Text style={styles.pageTitle}>Leaf Health Analysis</Text>
          <Text style={styles.pageSub}>Step 1 of 3</Text>
        </View>
      </View>

      <StepBar total={3} current={1} />

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>

        {wrongSubject && (
          <View style={styles.warningBanner}>
            <Text style={styles.warningText}>
              ⚠️ Soil detected. Please scan a leaf.
            </Text>
          </View>
        )}

        {/* Scan */}
        <SectionCard label="Scan Leaf with Camera">
          <TouchableOpacity
            style={styles.scanZone}
            onPress={() => setMode('camera')}
          >
            {capturedUri ? (
              <>
                <Image
                  source={{ uri: capturedUri }}
                  style={styles.capturedThumb}
                  resizeMode="cover"
                />
                <View style={styles.capturedOverlay}>
                  <Text style={styles.rescanText}>Tap to Rescan</Text>
                </View>
              </>
            ) : (
              <Text style={styles.scanTitle}>Open Leaf Scanner</Text>
            )}
            
          </TouchableOpacity>

          <TouchableOpacity onPress={imagePicker} style={styles.galleryBtn}>
               <Text style={{ color: '#fff' }}>Pick from Gallery</Text>
          </TouchableOpacity>
        </SectionCard>
         



        {/* RESULT */}
        {(backendData || data) && !wrongSubject && (
          <SectionCard label="CNN Analysis Result">

            {capturedUri && (
              <Image
                source={{ uri: capturedUri }}
                style={styles.resultImage}
                resizeMode="cover"
              />
            )}

            <Text style={[styles.resultStatus, { color: resultColor }]}>
             {backendData?.leaf?.label === "citrus_hystrix" ? "Healthy Citrus hystrix Leaf": data?.status}
            </Text>

            <Text style={styles.resultConf}>
              Confidence:
              <Text style={{ fontWeight: '600', color: resultColor }}>
                {" "}{backendData?.leaf?.confidence 
                ? `${(backendData.leaf.confidence * 100).toFixed(1)}%`
                : data?.confidence}
              </Text>
            </Text>

            <View style={[styles.resultRec, { backgroundColor: resultBg }]}>
              <Text style={styles.resultRecText}>
                {backendData?.decision || data?.rec}
              </Text>
            </View>
          </SectionCard>
        )}

       <CTAButton label="Continue to Soil Analysis →" onPress={() => {
          if (!backendData) {
            setAlertTitle("Leaf Required");
            setAlertMessage(
             "Please scan a valid Citrus hystrix leaf before continuing."
        );
          setShowAlert(true);
          return;
        }   
              router.push({
                pathname: "/soil",
                params: {
                leafScore: Math.round(backendData.leaf.confidence * 100),
             },
         });
       }}
    />

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
  header: { flexDirection: 'row', padding: 16 },
  backBtn: { marginRight: 10 },
  pageTitle: { fontSize: 16 },
  pageSub: { fontSize: 12 },

  body: { padding: 20 },

  scanZone: {
    height: 200,
    borderRadius: 16,
    backgroundColor: '#eee',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },

  capturedThumb: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },

  scanTitle: {
  fontSize: 16,
  fontWeight: '600',
  color: '#333',
},

  capturedOverlay: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },

  rescanText: { color: '#fff' },

  resultImage: { width: '100%', height: 150, marginBottom: 10 },

  resultStatus: { fontSize: 16, fontWeight: 'bold' },
  resultConf: { fontSize: 12 },

  resultRec: { padding: 10, borderRadius: 10 },
  resultRecText: { fontSize: 12 },

  warningBanner: { padding: 10, backgroundColor: '#FFE0B2' },
  warningText: { color: 'orange' },

  galleryBtn: {
  position: 'absolute',
  bottom: 40,
  alignSelf: 'center',
  backgroundColor: '#333',
  padding: 12,
  borderRadius: 10,
}
});