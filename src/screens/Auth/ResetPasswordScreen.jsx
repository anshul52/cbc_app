import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useRoute } from '@react-navigation/native';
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
  ActivityIndicator,
  Modal,
  Animated,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { API_URL } from '../../configs/config';

const { width, height } = Dimensions.get('window');

// Beautiful Modal Components
const SuccessModal = ({
  visible,
  onClose,
  title,
  message,
  buttonText = 'Continue',
}) => {
  const scaleValue = React.useRef(new Animated.Value(0)).current;
  const opacityValue = React.useRef(new Animated.Value(0)).current;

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
  const slideValue = React.useRef(new Animated.Value(height)).current;
  const opacityValue = React.useRef(new Animated.Value(0)).current;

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

const ResetPasswordScreen = () => {
  const navigation = useNavigation();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

  const { email } = useRoute().params;

  const showSuccessModal = (title, message) => {
    setSuccessModal({ visible: true, title, message });
  };

  const showErrorModal = (title, message) => {
    setErrorModal({ visible: true, title, message });
  };

  const handleResetPassword = async () => {
    if (!password.trim() || !confirmPassword.trim()) {
      showErrorModal(
        'Missing Information',
        'Please enter both password and confirm password',
      );
      return;
    }

    if (password.length < 6) {
      showErrorModal(
        'Invalid Password',
        'Password must be at least 6 characters',
      );
      return;
    }

    // Check for alphanumeric requirement
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    if (!hasLetter || !hasNumber) {
      showErrorModal(
        'Invalid Password',
        'Password must contain both letters and numbers',
      );
      return;
    }

    if (password !== confirmPassword) {
      showErrorModal(
        'Password Mismatch',
        'Password and confirm password do not match',
      );
      return;
    }

    setLoading(true);

    try {
      // TODO: Implement password reset API call here
      // For now, simulate success
      const apiUrl = API_URL || 'http://10.0.2.2:8085';

      const response = await fetch(`${apiUrl}/api/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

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

      //   setTimeout(() => {
      //     showSuccessModal('Password Reset Successful!', 'Your password has been updated successfully');
      //     setTimeout(() => {
      //       navigation.navigate('Login');
      //     }, 2000);
      //   }, 1000);
    } catch (error) {
      console.error(error);
      showErrorModal(
        'Reset Failed',
        'Could not reset password. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  // Password validation helper
  const getPasswordStrength = () => {
    if (password.length === 0) return { length: false, alphanumeric: false };

    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const isLongEnough = password.length >= 6;

    return {
      length: isLongEnough,
      alphanumeric: hasLetter && hasNumber,
    };
  };

  const passwordStrength = getPasswordStrength();

  const handleBackToLogin = () => {
    navigation.navigate('Login');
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

          <Text style={styles.welcomeText}>Reset Password</Text>
          <Text style={styles.subtitleText}>Enter your new password below</Text>

          <Text style={styles.label}>New Password</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Enter your new password"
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

          <Text style={styles.label}>Confirm Password</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Confirm your new password"
              secureTextEntry={!showConfirmPassword}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              editable={!loading}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <Text style={styles.eyeButtonText}>
                {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Password Rules Section */}
          <View style={styles.passwordRulesContainer}>
            <Text style={styles.passwordRulesTitle}>
              Password Requirements:
            </Text>

            <View style={styles.ruleItem}>
              <View
                style={[
                  styles.ruleCheckbox,
                  passwordStrength.length && styles.ruleCheckboxValid,
                ]}
              >
                {passwordStrength.length && (
                  <Text style={styles.ruleCheckmark}>✓</Text>
                )}
              </View>
              <Text
                style={[
                  styles.ruleText,
                  passwordStrength.length && styles.ruleTextValid,
                ]}
              >
                At least 6 characters
              </Text>
            </View>

            <View style={styles.ruleItem}>
              <View
                style={[
                  styles.ruleCheckbox,
                  passwordStrength.alphanumeric && styles.ruleCheckboxValid,
                ]}
              >
                {passwordStrength.alphanumeric && (
                  <Text style={styles.ruleCheckmark}>✓</Text>
                )}
              </View>
              <Text
                style={[
                  styles.ruleText,
                  passwordStrength.alphanumeric && styles.ruleTextValid,
                ]}
              >
                Contains both letters and numbers
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.resetButton, loading && { opacity: 0.6 }]}
            onPress={handleResetPassword}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.resetText}>Reset Password</Text>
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
  resetButton: {
    backgroundColor: '#00a5ec',
    paddingVertical: 15,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 15,
  },
  resetText: {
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
  // Modal Styles
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 1000,
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
    width: width * 0.8,
    maxWidth: 350,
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
    maxWidth: 350,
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
  // New styles for password rules
  passwordRulesContainer: {
    width: '100%',
    marginTop: 20,
    marginBottom: 30,
    paddingHorizontal: 10,
  },
  passwordRulesTitle: {
    fontSize: 18,
    fontFamily: 'Satoshi-Bold',
    color: '#000',
    marginBottom: 15,
    textAlign: 'left',
    width: '100%',
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  ruleCheckbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    backgroundColor: '#f3f5f9',
  },
  ruleCheckboxValid: {
    borderColor: '#00a5ec',
    backgroundColor: '#e0f2f7',
  },
  ruleCheckmark: {
    fontSize: 16,
    color: '#00a5ec',
  },
  ruleText: {
    fontSize: 15,
    fontFamily: 'Satoshi-Regular',
    color: '#555',
  },
  ruleTextValid: {
    color: '#00a5ec',
    fontFamily: 'Satoshi-Bold',
  },
});

export default ResetPasswordScreen;
