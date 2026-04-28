# CitruSpecs — Expo React Native App

A mobile Decision Support System for evaluating the environmental suitability and growth potential of **Citrus hystrix (Kabuyaw)** in the Philippines.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Expo SDK 51 + Expo Router v3 |
| Language | TypeScript |
| Navigation | Expo Router (file-based) + Bottom Tabs |
| Styling | React Native StyleSheet |
| Charts/SVG | react-native-svg |
| Gradients | expo-linear-gradient |
| Image Picker | expo-image-picker |
| Sliders | @react-native-community/slider |

---

## Project Structure

```
citruspecs/
├── app/
│   ├── _layout.tsx          # Root stack navigator
│   ├── (tabs)/
│   │   ├── _layout.tsx      # Bottom tab bar
│   │   ├── index.tsx        # Home dashboard
│   │   ├── analyze.tsx      # Analyze tab
│   │   ├── reports.tsx      # Reports tab
│   │   └── profile.tsx      # Profile tab
│   ├── leaf.tsx             # Step 1 — Leaf Health Analysis
│   ├── soil.tsx             # Step 2 — Soil Classification
│   ├── climate.tsx          # Step 3 — Environmental Variables
│   └── result.tsx           # Full Report & Results
│
├── components/
│   ├── ScoreRing.tsx        # SVG circular score indicator
│   ├── StepBar.tsx          # 3-step progress bar
│   ├── SectionCard.tsx      # Reusable card container
│   └── CTAButton.tsx        # Primary / secondary button
│
├── constants/
│   └── Colors.ts            # Full color palette + font sizes
│
├── services/
│   └── scoring.ts           # MCDA engine, soil expert system, leaf data
│
├── app.json                 # Expo config
├── babel.config.js
├── tsconfig.json
└── package.json
```

---

## Quick Start

### 1. Install dependencies

```bash
npm install
```

You will also need to install the slider package separately (it's not bundled with Expo):

```bash
npx expo install @react-native-community/slider
```

### 2. Start the development server

```bash
npx expo start
```

Then press:
- `a` — open Android emulator
- `i` — open iOS simulator
- `w` — open in browser (limited native features)
- Scan QR code with **Expo Go** app on your phone

---

## Key Features Implemented

### Home Dashboard
- Glassmorphism hero card on green gradient
- 2×2 tool card grid with color-coded icons
- Recent analysis score ring (SVG)
- Bottom tab navigation

### Leaf Health Analysis (Step 1)
- Camera capture via `expo-image-picker`
- Photo library upload
- 3 sample condition selectors (Healthy / Diseased / Deficient)
- Dynamic CNN result card with confidence score and recommendation

### Soil Classification (Step 2)
- 4 soil type chip selectors (Sandy Loam, Clay Loam, Silt Loam, Sandy)
- pH, Organic Matter, Drainage sliders
- Dynamic suitability verdict text

### Environmental Variables (Step 3)
- Temperature, Humidity, Rainfall, Elevation sliders
- **Real-time MCDA scoring** using Weighted Sum Model
- Live Grade (A/B+/B/C+) and Risk Level (Low/Med/High)

### Full Report
- Large animated SVG gauge showing final survivability %
- Three-pillar score breakdown (Leaf / Soil / Climate)
- Guidance & Management cards: Strengths, Recommendations, Risk Factors
- Save Report / Start New Analysis CTAs

---

## Scoring System

### MCDA (Climate) — Weighted Sum Model

```
Score = (Temperature × 0.30) + (Humidity × 0.25) + (Rainfall × 0.25) + (Elevation × 0.20)
```

Each parameter is normalized to 0–100 based on optimal ranges for Citrus hystrix.

### Final Score Aggregation

```
Final = (Leaf × 0.30) + (Soil × 0.35) + (Climate × 0.35)
```

| Score | Verdict |
|---|---|
| 85–100% | Excellent |
| 70–84% | Highly Suitable |
| 55–69% | Moderately Suitable |
| 40–54% | Marginally Suitable |
| 0–39% | Not Recommended |

---

## Adding Real CNN Model

To connect a real TensorFlow Lite leaf classifier:

1. Train your model (see documentation)
2. Export to `.tflite` format
3. Place in `/assets/models/leaf_classifier.tflite`
4. Install: `npx expo install expo-modules-core`
5. Use `@tensorflow/tfjs-react-native` + `@tensorflow/tfjs-tflite` packages
6. Replace the `setSelected('h')` simulation in `leaf.tsx` with actual inference

---

## Building for Production

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure

# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios
```

---

## License

CitruSpecs — Academic / Research Project  
Citrus hystrix (Kabuyaw) Decision Support System  
Philippines, 2026
