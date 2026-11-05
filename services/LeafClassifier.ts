import * as ImageManipulator from "expo-image-manipulator";
import { toByteArray } from "base64-js";
import * as jpeg from "jpeg-js";
import {
  loadTensorflowModel,
  TensorflowModel,
} from "react-native-fast-tflite";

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

const VALIDATOR_CLASSES = [
  "Citrus_Hystrix",
  "Not_Citrus_Hystrix",
];

const LEAF_CLASSES = [
  "General Disease or stress symptoms",
  "Healthy",
  "Insect Bites",
  "Nutrient Deficiency",
];

const LEAF_SCORES: Record<string, number> = {
  Healthy: 1.0,
  "Nutrient Deficiency": 0.65,
  "Insect Bites": 0.65,
  "General Disease or stress symptoms": 0.5,
};

let modelsPromise: ReturnType<typeof loadModels> | null = null;

async function loadModels() {
  const [validator, upperMiddle, lower] =
    await Promise.all([
      loadTensorflowModel(
        require("../assets/models/validator_model.tflite"),
        []
      ),

      loadTensorflowModel(
        require("../assets/models/upper_middle_model.tflite"),
        []
      ),

      loadTensorflowModel(
        require("../assets/models/lower_model.tflite"),
        []
      ),
    ]);

  return {
    validator,
    upperMiddle,
    lower,
  };
}

async function getModels() {
  if (!modelsPromise) {
    modelsPromise = loadModels();
  }

  return modelsPromise;
}

async function imageToInput(
  imageUri: string
): Promise<ArrayBuffer> {
  const manipulated =
    await ImageManipulator.manipulateAsync(
      imageUri,
      [
        {
          resize: {
            width: 224,
            height: 224,
          },
        },
      ],
      {
        compress: 1,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      }
    );

  if (!manipulated.base64) {
    throw new Error(
      "Failed to convert image to Base64."
    );
  }

  const jpegBytes = toByteArray(
    manipulated.base64
  );

  const decoded = jpeg.decode(jpegBytes, {
    useTArray: true,
  });

  if (
    decoded.width !== 224 ||
    decoded.height !== 224
  ) {
    throw new Error(
      `Unexpected image size: ${decoded.width}x${decoded.height}`
    );
  }

  const input = new Float32Array(
    224 * 224 * 3
  );

  let index = 0;

  for (
    let i = 0;
    i < decoded.data.length;
    i += 4
  ) {
    input[index++] =
      decoded.data[i] / 255.0;

    input[index++] =
      decoded.data[i + 1] / 255.0;

    input[index++] =
      decoded.data[i + 2] / 255.0;
  }

  return input.buffer;
}

function parseOutput(
  outputBuffer: ArrayBuffer,
  classes: string[]
) {
  const output = new Float32Array(
    outputBuffer
  );

  if (output.length === 0) {
    throw new Error(
      "TFLite returned an empty output."
    );
  }

  let bestIndex = 0;

  for (
    let i = 1;
    i < output.length;
    i++
  ) {
    if (output[i] > output[bestIndex]) {
      bestIndex = i;
    }
  }

  const confidence =
    output[bestIndex];

  return {
    label:
      classes[bestIndex] ??
      `Class_${bestIndex}`,

    confidence: Number(
      confidence.toFixed(2)
    ),
  };
}

export async function analyzeLeafLocal(
  imageUri: string,
  canopy: Canopy
): Promise<LocalLeafResult> {
  try {
    console.log(
      "========== LOCAL CNN START =========="
    );

    console.log(
      "STEP 1: Loading TFLite models..."
    );

    const models = await getModels();

    console.log(
      "STEP 1 SUCCESS: Models loaded."
    );

    console.log(
      "STEP 2: Preparing image..."
    );

    const input =
      await imageToInput(imageUri);

    console.log(
      "STEP 2 SUCCESS: Input prepared."
    );

    console.log(
      "Input byte length:",
      input.byteLength
    );

    console.log(
      "STEP 3: Running validator..."
    );

    const validatorOutputs =
      await models.validator.run([
        input,
      ]);

    console.log(
      "STEP 3 SUCCESS: Validator completed."
    );

    const validatorPrediction =
      parseOutput(
        validatorOutputs[0],
        VALIDATOR_CLASSES
      );

    console.log(
      "Validator result:",
      validatorPrediction
    );

    if (
      validatorPrediction.label !==
      "Citrus_Hystrix"
    ) {
      console.log(
        "Image rejected by validator."
      );

      return {
        status: "retake",
        canopy,
        leafScore: 0,
        leafLabel:
          validatorPrediction.label,
        leaf: validatorPrediction,
        message:
          "Only Citrus Hystrix plant images are allowed.",
      };
    }

    console.log(
      "STEP 4: Selecting canopy model..."
    );

    const selectedModel: TensorflowModel =
      canopy === "lower"
        ? models.lower
        : models.upperMiddle;

    console.log(
      "Selected canopy:",
      canopy
    );

    console.log(
      "STEP 5: Running leaf classifier..."
    );

    const leafOutputs =
      await selectedModel.run([
        input,
      ]);

    console.log(
      "STEP 5 SUCCESS: Leaf model completed."
    );

    const leafPrediction =
      parseOutput(
        leafOutputs[0],
        LEAF_CLASSES
      );

    console.log(
      "Leaf prediction:",
      leafPrediction
    );

    const leafScore =
      LEAF_SCORES[
        leafPrediction.label
      ] ?? 0;

    console.log(
      "Leaf score:",
      leafScore
    );

    console.log(
      "========== LOCAL CNN SUCCESS =========="
    );

    return {
      status: "ok",
      canopy,
      leafScore,
      leafLabel:
        leafPrediction.label,
      leaf: leafPrediction,
    };

  } catch (error) {
    console.error(
      "========== LOCAL CNN FAILED =========="
    );

    console.error(
      "Actual error:",
      error
    );

    throw error;
  }
}