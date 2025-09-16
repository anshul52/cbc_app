import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {StripeProvider} from '@stripe/stripe-react-native';
import AppNavigator from './src/navigation/AppNavigator';
import { AuthProvider } from './src/context/AuthContext';
import { PUBLISHABLE_KEY } from './src/configs/config';

export default function App() {
  return (
    <AuthProvider>
    <StripeProvider publishableKey={PUBLISHABLE_KEY}>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </StripeProvider>
    </AuthProvider>
  );
}
