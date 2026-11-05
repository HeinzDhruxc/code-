import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

import WelcomeScreen from './(onboarding)/WelcomeScreen';
import BenifitScreen from './(onboarding)/BenifitScreen';

const ONBOARDING_KEY = 'citruspecs_onboarding_completed';

export default function Index() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<'welcome' | 'benefits'>('welcome');

  useEffect(() => {
    checkOnboarding();
  }, []);

  const checkOnboarding = async () => {
    try {
      const completed = await AsyncStorage.getItem(ONBOARDING_KEY);

      if (completed === 'true') {
        router.replace('/(tabs)');
        return;
      }
    } catch (error) {
      console.log('Onboarding check error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGetStarted = () => {
    setStep('benefits');
  };

  const handleSkip = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    } catch (error) {
      console.log('Save onboarding error:', error);
    }

    router.replace('/(tabs)');
  };

  const handleContinue = () => {
    router.push('./(onboarding)/Getstarted');
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (step === 'welcome') {
    return (
      <WelcomeScreen
        onGetStarted={handleGetStarted}
        onSkip={handleSkip}
      />
    );
  }

  return <BenifitScreen onContinue={handleContinue} />;
}