import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SplashScreen = ({ navigation }) => {
  useEffect(() => {
    const checkAuthAndNavigate = async () => {
      try {
        // Wait for 2 seconds to show splash screen
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Check for authentication token
        const token = await AsyncStorage.getItem('authToken');
        
        if (token) {
          // If token exists, navigate to MainApp
          navigation.replace('MainApp');
        } else {
          // If no token, navigate to Login
          navigation.replace('Login');
        }
      } catch (error) {
        console.error('Error checking auth:', error);
        // If there's an error, navigate to Login
        navigation.replace('Login');
      }
    };

    checkAuthAndNavigate();
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Image 
        source={require('../assets/full.jpg')} 
        style={styles.logo}
        resizeMode="contain"
      />
      
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#E5E7EB',
    textAlign: 'center',
  },
});

export default SplashScreen; 