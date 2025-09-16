import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { API_URL } from '../../configs/config';

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Linking,
  ActivityIndicator,
  Modal,
  Animated,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

// Beautiful Modal Components
const SuccessModal = ({
  visible,
  onClose,
  title,
  message,
  buttonText = 'Continue',
}) => {
  const scaleValue = new Animated.Value(0);
  const opacityValue = new Animated.Value(0);

  React.useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleValue, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.timing(opacityValue, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scaleValue, {
          toValue: 0,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.timing(opacityValue, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Animated.View
          style={[
            styles.modalContainer,
            {
              opacity: opacityValue,
              transform: [{ scale: scaleValue }],
            },
          ]}
        >
          <View style={styles.successIconContainer}>
            <View style={styles.successIcon}>
              <Text style={styles.successCheckmark}>✓</Text>
            </View>
          </View>

          <Text style={styles.modalTitle}>{title}</Text>
          <Text style={styles.modalMessage}>{message}</Text>

          <TouchableOpacity style={styles.modalButton} onPress={onClose}>
            <Text style={styles.modalButtonText}>{buttonText}</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

const ErrorModal = ({
  visible,
  onClose,
  title,
  message,
  buttonText = 'Try Again',
}) => {
  const slideValue = new Animated.Value(height);
  const opacityValue = new Animated.Value(0);

  React.useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideValue, {
          toValue: 0,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.timing(opacityValue, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(slideValue, {
          toValue: height,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.timing(opacityValue, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Animated.View
          style={[
            styles.errorModalContainer,
            {
              opacity: opacityValue,
              transform: [{ translateY: slideValue }],
            },
          ]}
        >
          <View style={styles.errorIconContainer}>
            <View style={styles.errorIcon}>
              <Text style={styles.errorExclamation}>!</Text>
            </View>
          </View>

          <Text style={styles.modalTitle}>{title}</Text>
          <Text style={styles.modalMessage}>{message}</Text>

          <TouchableOpacity style={styles.errorModalButton} onPress={onClose}>
            <Text style={styles.errorModalButtonText}>{buttonText}</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

const InfoModal = ({
  visible,
  onClose,
  title,
  message,
  buttonText = 'Got it',
}) => {
  const rotateValue = new Animated.Value(0);
  const scaleValue = new Animated.Value(0);

  React.useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleValue, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.timing(rotateValue, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(scaleValue, {
          toValue: 0,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.timing(rotateValue, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const rotate = rotateValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <Animated.View
          style={[
            styles.infoModalContainer,
            {
              transform: [{ scale: scaleValue }, { rotate }],
            },
          ]}
        >
          <View style={styles.infoIconContainer}>
            <Animated.View
              style={[styles.infoIcon, { transform: [{ rotate }] }]}
            >
              <Text style={styles.infoIconText}>i</Text>
            </Animated.View>
          </View>

          <Text style={styles.modalTitle}>{title}</Text>
          <Text style={styles.modalMessage}>{message}</Text>

          <TouchableOpacity style={styles.infoModalButton} onPress={onClose}>
            <Text style={styles.infoModalButtonText}>{buttonText}</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

const LoginScreen = () => {
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Modal states
  const [successModal, setSuccessModal] = useState({
    visible: false,
    title: '',
    message: '',
  });
  const [errorModal, setErrorModal] = useState({
    visible: false,
    title: '',
    message: '',
  });
  const [infoModal, setInfoModal] = useState({
    visible: false,
    title: '',
    message: '',
  });

  const showSuccessModal = (title, message) => {
    setSuccessModal({ visible: true, title, message });
  };

  const showErrorModal = (title, message) => {
    setErrorModal({ visible: true, title, message });
  };

  const showInfoModal = (title, message) => {
    setInfoModal({ visible: true, title, message });
  };

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      showErrorModal(
        'Missing Information',
        'Please enter both email and password',
      );
      return;
    }

    if (!email.includes('@') || !email.includes('.')) {
      showErrorModal('Invalid Email', 'Please enter a valid email address');
      return;
    }

    if (password.length < 6) {
      showErrorModal(
        'Invalid Password',
        'Password must be at least 6 characters',
      );
      return;
    }

    setLoading(true);

    const apiUrl = API_URL || 'http://10.0.2.2:8085';
    try {
      const response = await fetch(`${apiUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
          rememberMe: rememberMe,
        }),
      });

      const data = await response.json();
      // if user is not verified, show info modal
      if (data.isVerified === false) {
        showInfoModal(
          'Login Successful!',
          'Please reset your password to continue',
        );
        setTimeout(() => {
          navigation.navigate('ResetPassword', { email: email });
        }, 4000);
        return;
      }

      if (response.ok) {
        console.log(data);
        // Store token if returned
        if (data.token && data.isVerified === true) {
          try {
            await AsyncStorage.setItem('authToken', data.token);
            if (data.user) {
              await AsyncStorage.setItem('userData', JSON.stringify(data.user));
            }
          } catch (storageError) {
            console.error('Error storing token:', storageError);
          }
        }

        showSuccessModal('Login Successful!', 'Welcome to Changi Beach Club!');
        setTimeout(() => {
          navigation.navigate('MainApp');
        }, 2000);
      } else {
        showErrorModal(
          'Login Failed',
          data.message || 'Invalid email or password',
        );
      }
    } catch (error) {
      console.error(error);
      showErrorModal(
        'Connection Error',
        'Could not connect to server. Please check your internet connection.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    navigation.navigate('ForgotPassword');
  };

  const handleCreateAccountPress = async () => {
    const url = 'https://cbcmemberships.sg/';
    const supported = await Linking.canOpenURL(url);

    if (supported) {
      await Linking.openURL(url);
    } else {
      showErrorModal('Link Error', `Unable to open: ${url}`);
    }
  };

  const handleHelpPress = async () => {
    const email = 'support@cbcmemberships.sg';
    const subject = 'CBC App Support';
    const body = 'I need help with the CBC app.';

    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;

    const supported = await Linking.canOpenURL(mailtoUrl);
    if (supported) {
      await Linking.openURL(mailtoUrl);
    } else {
      showInfoModal(
        'Contact Support',
        'Please email us at support@cbcmemberships.sg',
      );
    }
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

          <Text style={styles.welcomeText}>Welcome to</Text>
          <Text style={styles.clubText}>Changi Beach Club</Text>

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

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              editable={!loading}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Text style={styles.eyeButtonText}>
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.rememberMeContainer}>
            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => setRememberMe(!rememberMe)}
            >
              <View
                style={[styles.checkbox, rememberMe && styles.checkboxChecked]}
              >
                {rememberMe && <Text style={styles.checkboxText}>✓</Text>}
              </View>
              <Text style={styles.rememberMeText}>Remember me</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.forgotPasswordButton}
              onPress={handleForgotPassword}
              disabled={loading}
            >
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.loginButton, loading && { opacity: 0.6 }]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.loginText}>Login</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.createAccountButton}
            disabled={loading}
            onPress={handleCreateAccountPress}
          >
            <Text style={styles.createAccountText}>
              Apply For Club Membership
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.helpButton}
            onPress={handleHelpPress}
            disabled={loading}
          >
            <Text style={styles.helpText}>Need Help? Contact Support</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
      <SuccessModal
        visible={successModal.visible}
        onClose={() => setSuccessModal({ ...successModal, visible: false })}
        title={successModal.title}
        message={successModal.message}
      />
      <ErrorModal
        visible={errorModal.visible}
        onClose={() => setErrorModal({ ...errorModal, visible: false })}
        title={errorModal.title}
        message={errorModal.message}
      />
      <InfoModal
        visible={infoModal.visible}
        onClose={() => setInfoModal({ ...infoModal, visible: false })}
        title={infoModal.title}
        message={infoModal.message}
      />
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
  },
  clubText: {
    fontSize: 24,
    fontFamily: 'Satoshi-Bold',
    color: '#000',
    marginBottom: 70,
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
  eyeButton: {
    padding: 5,
  },
  eyeButtonText: {
    fontSize: 18,
  },
  rememberMeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 30,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#00a5ec',
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  checkboxChecked: {
    backgroundColor: '#00a5ec',
  },
  checkboxText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  rememberMeText: {
    fontSize: 14,
    fontFamily: 'Satoshi-Regular',
    color: '#000',
  },
  forgotPasswordButton: {
    padding: 5,
  },
  forgotPasswordText: {
    fontSize: 14,
    fontFamily: 'Satoshi-Medium',
    color: '#00a5ec',
    textDecorationLine: 'underline',
  },
  loginButton: {
    backgroundColor: '#00a5ec',
    paddingVertical: 15,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 15,
  },
  loginText: {
    color: '#fff',
    fontFamily: 'Satoshi-Bold',
    fontSize: 17,
  },
  createAccountButton: {
    backgroundColor: '#e0f5ff',
    paddingVertical: 15,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 15,
  },
  createAccountText: {
    color: '#00a5ec',
    fontFamily: 'Satoshi-Medium',
    fontSize: 17,
  },
  helpButton: {
    paddingVertical: 10,
  },
  helpText: {
    fontSize: 14,
    fontFamily: 'Satoshi-Regular',
    color: '#00a5ec',
    textDecorationLine: 'underline',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    width: width * 0.8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  successIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  successIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successCheckmark: {
    fontSize: 30,
    color: '#4CAF50',
  },
  modalTitle: {
    fontSize: 22,
    fontFamily: 'Satoshi-Bold',
    color: '#000',
    marginBottom: 10,
  },
  modalMessage: {
    fontSize: 16,
    fontFamily: 'Satoshi-Regular',
    color: '#555',
    textAlign: 'center',
    marginBottom: 25,
  },
  modalButton: {
    backgroundColor: '#00a5ec',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    width: '100%',
  },
  modalButtonText: {
    color: '#fff',
    fontFamily: 'Satoshi-Bold',
    fontSize: 17,
    textAlign: 'center',
  },
  errorModalContainer: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    width: width * 0.8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  errorIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F44336',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  errorIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorExclamation: {
    fontSize: 30,
    color: '#F44336',
  },
  errorModalButton: {
    backgroundColor: '#00a5ec',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    width: '100%',
  },
  errorModalButtonText: {
    color: '#fff',
    fontFamily: 'Satoshi-Bold',
    fontSize: 17,
    textAlign: 'center',
  },
  infoModalContainer: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    width: width * 0.8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  infoIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  infoIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoIconText: {
    fontSize: 30,
    color: '#2196F3',
  },
  infoModalButton: {
    backgroundColor: '#00a5ec',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    width: '100%',
  },
  infoModalButtonText: {
    color: '#fff',
    fontFamily: 'Satoshi-Bold',
    fontSize: 17,
    textAlign: 'center',
  },
});

export default LoginScreen;
