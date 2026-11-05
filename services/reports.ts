import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "citruspecs_reports";

export async function saveReport(report: any) {
  try {
    const existing = await AsyncStorage.getItem(STORAGE_KEY);

    const reports = existing ? JSON.parse(existing) : [];

    reports.unshift(report);

    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(reports)
    );
  } catch (error) {
    console.log(error);
  }
}

export async function getReports() {
  try {
    const existing = await AsyncStorage.getItem(STORAGE_KEY);

    return existing ? JSON.parse(existing) : [];
  } catch (error) {
    console.log(error);
    return [];
  }
}

export async function deleteReport(index: number) {
  const reports = await getReports();

  reports.splice(index, 1);

  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(reports)
  );
}