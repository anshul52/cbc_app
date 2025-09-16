import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { API_URL } from '../../configs/config';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const ForgotPassword = () => {
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async () => {
    if (!email.trim()) {
      Alert.alert('Email Required', 'Please enter your email address');
      return;
    }

    if (!email.includes('@') || !email.includes('.')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address');
      return;
    }

    setLoading(true);

    const apiUrl = API_URL || 'http://10.0.2.2:8085';
    try {
      const response = await fetch(`${apiUrl}/api/auth/send-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        navigation.navigate('OTP', { email: email });
      } else {
        Alert.alert('Failed', data.message || 'Failed to send OTP');
      }
    } catch (error) {
      console.error(error);
      Alert.alert(
        'Network Error',
        'Could not connect to server. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container}>
          <Image
            source={require('../../assets/logo.png')}
            style={styles.logo}
          />

          <Text style={styles.welcomeText}>Forgot Password</Text>
          <Text style={styles.subtitleText}>
            Enter your email address and we'll send you a verification code to
            reset your password
          </Text>

          <Text style={styles.label}>Email</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              editable={!loading}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <TouchableOpacity
            style={[styles.sendOtpButton, loading && { opacity: 0.6 }]}
            onPress={handleSendOTP}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.sendOtpText}>Send OTP</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backToLoginButton}
            onPress={handleBackToLogin}
            disabled={loading}
          >
            <Text style={styles.backToLoginText}>Back to Login</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
    paddingBottom: 250,
  },
  logo: {
    width: 80,
    height: 100,
    resizeMode: 'contain',
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontFamily: 'Satoshi-Bold',
    color: '#000',
    marginBottom: 10,
  },
  subtitleText: {
    fontSize: 16,
    fontFamily: 'Satoshi-Regular',
    color: '#666',
    textAlign: 'center',
    marginBottom: 50,
    paddingHorizontal: 20,
  },
  label: {
    fontFamily: 'Satoshi-Regular',
    alignSelf: 'flex-start',
    marginBottom: 13,
    fontSize: 15,
    color: '#000',
  },
  inputContainer: {
    flexDirection: 'row',
    backgroundColor: '#f3f5f9',
    borderRadius: 12,
    paddingHorizontal: 15,
    alignItems: 'center',
    width: '100%',
    marginBottom: 30,
    height: 50,
    overflow: 'hidden',
  },
  input: {
    flex: 1,
    fontFamily: 'Satoshi-Regular',
    fontSize: 17,
    color: '#000',
  },
  sendOtpButton: {
    backgroundColor: '#00a5ec',
    paddingVertical: 15,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 15,
  },
  sendOtpText: {
    color: '#fff',
    fontFamily: 'Satoshi-Bold',
    fontSize: 17,
  },
  backToLoginButton: {
    paddingVertical: 10,
  },
  backToLoginText: {
    fontSize: 14,
    fontFamily: 'Satoshi-Regular',
    color: '#00a5ec',
    textDecorationLine: 'underline',
  },
});

export default ForgotPassword;
