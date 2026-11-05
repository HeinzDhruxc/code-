
import { File } from "expo-file-system";
import { fetch } from "expo/fetch";

export type Canopy = "upper" | "middle" | "lower";

export type LocalLeafResult = {
  status: "ok" | "retake";
  canopy: Canopy;
  leafScore: number;
  leafLabel: string;
  leaf: {
    label: string;
    confidence: number;
  };
  message?: string;
};

const API_BASE_URL = "https://facecloth-famine-unjustly.ngrok-free.dev";

export async function analyzeLeafLocal(
  imageUri: string,
  canopy: Canopy
): Promise<LocalLeafResult> {
  console.log("========== CNN BACKEND REQUEST ==========");
  console.log("Canopy:", canopy);
  console.log("Image URI:", imageUri);

  try {
    // TEST: Check whether the app can reach Flask.
    console.log("TEST 1: Connecting to Flask backend...");

    const healthResponse = await fetch(
  `${API_BASE_URL}/`,
  {
    headers: {
     "ngrok-skip-browser-warning": "1",
    },
  }
);

    const healthText = await healthResponse.text();

    console.log(
      "TEST 1 RESULT:",
      healthResponse.status,
      healthText
    );

    // Continue with image upload.
    const imageFile = new File(imageUri);

    if (!imageFile.exists) {
      throw new Error("The captured image file does not exist.");
    }

    // Attach the image and canopy position to the upload.
    const formData = new FormData();
    formData.append("file", imageFile);
    formData.append("canopy", canopy);

    // Send the image to Flask's /analyze endpoint.
    const response = await fetch(
  `${API_BASE_URL}/analyze`,
  {
    method: "POST",
    headers: {
     "ngrok-skip-browser-warning": "1",
    },
    body: formData,
  }
);

    const data: any = await response.json().catch(() => null);

    console.log("Backend HTTP status:", response.status);
    console.log("Backend response:", data);

    if (data?.status === "retake") {
      return {
        status: "retake",
        canopy,
        leafScore: 0,
        leafLabel: "Not_Citrus_Hystrix",
        leaf: {
          label: "Not_Citrus_Hystrix",
          confidence: 0,
        },
        message:
          data.message ??
          "Only Citrus Hystrix plant images are allowed.",
      };
    }

    if (!response.ok || data?.status !== "ok") {
      throw new Error(
        data?.message ??
          `CNN analysis failed. HTTP status: ${response.status}`
      );
    }

    const label = String(
      data.leaf?.label ?? data.leafLabel ?? "Unknown"
    );

    return {
      status: "ok",
      canopy,
      leafScore: Number(data.leafScore ?? 0),
      leafLabel: label,
      leaf: {
        label,
        confidence: Number(data.leaf?.confidence ?? 0),
      },
      message: data.recommendation,
    };
  } catch (error) {
    console.error("CNN backend request failed:", error);
    throw error;
  }
}
