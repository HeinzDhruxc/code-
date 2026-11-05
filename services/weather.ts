import * as Location from "expo-location";
import axios from "axios";

const API_KEY = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY;

export async function getCurrentWeather() {

  // -----------------------------------
  // 1. Check if device Location is ON
  // -----------------------------------
  const servicesEnabled = await Location.hasServicesEnabledAsync();

  if (!servicesEnabled) {
    throw new Error("LOCATION_SERVICES_DISABLED");
  }

  // -----------------------------------
  // 2. Request Location permission
  // -----------------------------------
  const { status } =
    await Location.requestForegroundPermissionsAsync();

  if (status !== "granted") {
    throw new Error("LOCATION_PERMISSION_DENIED");
  }

  // -----------------------------------
  // 3. Check Location again
  // -----------------------------------
  const servicesEnabledAfterPermission =
    await Location.hasServicesEnabledAsync();

  if (!servicesEnabledAfterPermission) {
    throw new Error("LOCATION_SERVICES_DISABLED");
  }

  // -----------------------------------
  // 4. Get current location
  // -----------------------------------
  let location;

  try {
    location = await Promise.race([
      Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      }),

      new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error("LOCATION_TIMEOUT")),
          10000
        )
      ),
    ]) as Location.LocationObject;

  } catch (error) {
    console.log("Location Error:", error);

    throw new Error("LOCATION_UNAVAILABLE");
  }

  const latitude = location.coords.latitude;
  const longitude = location.coords.longitude;

  console.log("Latitude:", latitude);
  console.log("Longitude:", longitude);

  // -----------------------------------
  // 5. Get weather from OpenWeather
  // -----------------------------------
  const response = await axios.get(
    `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`
  );

  const data = response.data;

  return {
    city: data.name,
    temperature: data.main.temp,
    feelsLike: data.main.feels_like,
    humidity: data.main.humidity,
    wind: data.wind.speed,
    description: data.weather[0].main,
    rainfall:
      data.rain?.["1h"] ??
      0,
  };
}