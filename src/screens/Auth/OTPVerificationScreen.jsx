import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  BackHandler,
  Modal,
  Animated,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute, useNavigation } from '@react-navigation/native';
import { API_URL } from '../../configs/config';

import {
  CodeField,
  Cursor,
  useBlurOnFulfill,
  useClearByFocusCell,
} from 'react-native-confirmation-code-field';

const CELL_COUNT = 6;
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

  useEffect(() => {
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

  useEffect(() => {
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
  const rotateValue = React.useRef(new Animated.Value(0)).current;
  const scaleValue = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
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

const OTPVerificationScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();

  const { email } = route.params;
  // const phone = '+917697708777';
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(60);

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

  const ref = useBlurOnFulfill({ value, cellCount: CELL_COUNT });
  const [props, getCellOnLayoutHandler] = useClearByFocusCell({
    value,
    setValue,
  });

  // Timer countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Backspace handling
  useEffect(() => {
    const backAction = () => {
      if (value.length > 0) {
        setValue(value.slice(0, -1));
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );
    return () => backHandler.remove();
  }, [value]);

  const showSuccessModal = (title, message) => {
    setSuccessModal({ visible: true, title, message });
  };

  const showErrorModal = (title, message) => {
    setErrorModal({ visible: true, title, message });
  };

  const showInfoModal = (title, message) => {
    setInfoModal({ visible: true, title, message });
  };

  const handleVerifyOtp = async () => {
    if (value.length !== 6) {
      showErrorModal('Invalid OTP', 'Please enter the 6-digit OTP.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: value }),
      });

      const data = await response.json();

      if (response.ok && data.token && data.user) {
        showSuccessModal(
          'Verification Successful!',
          'Please reset your password to continue',
        );
        setTimeout(() => {
          navigation.navigate('ResetPassword', { email: email });
        }, 2000);
      } else {
        showErrorModal('Verification Failed', data.message || 'Invalid OTP');
      }
    } catch (error) {
      showErrorModal(
        'Connection Error',
        'Could not connect to server. Please check your internet connection.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (timer > 0) return;
    setResendLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/resend-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email }),
      });

      const data = await response.json();

      console.log(data);

      if (response.ok) {
        showSuccessModal(
          'OTP Sent!',
          'A new verification code has been sent to your email.',
        );
        setTimer(60); // Reset timer
      } else {
        showErrorModal(
          'Failed to Send OTP',
          data.message || 'Failed to resend OTP. Please try again.',
        );
      }
    } catch (error) {
      showErrorModal(
        'Connection Error',
        'Could not connect to server. Please check your internet connection.',
      );
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={{ marginTop: 90 }}>
        <View style={styles.containerCard}>
          <Image
            source={require('../../assets/logo.png')}
            style={styles.logo}
          />
          <Text style={styles.title}>Verify Your Email</Text>
          <Text style={styles.subtitle}>
            We sent a verification code to{' '}
            <Text style={styles.emailText}>{email}</Text>
          </Text>
        </View>

        <CodeField
          ref={ref}
          {...props}
          value={value}
          onChangeText={text => setValue(text.replace(/[^0-9]/g, ''))}
          cellCount={CELL_COUNT}
          rootStyle={styles.otpContainer}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          renderCell={({ index, symbol, isFocused }) => (
            <View
              key={index}
              style={[
                styles.otpInput,
                symbol ? styles.otpInputFilled : {},
                isFocused && styles.focusCell,
              ]}
              onLayout={getCellOnLayoutHandler(index)}
            >
              <Text style={styles.cellText}>
                {symbol || (isFocused ? <Cursor /> : null)}
              </Text>
            </View>
          )}
        />

        <Text style={styles.goBackText}>
          Wrong Email?{' '}
          <Text style={styles.link} onPress={() => navigation.goBack()}>
            Go Back
          </Text>
        </Text>

        <TouchableOpacity
          style={[
            styles.loginButton,
            { backgroundColor: value.length === 6 ? '#00a5ec' : '#e0f5ff' },
          ]}
          onPress={handleVerifyOtp}
          disabled={loading || value.length !== 6}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.loginText}>Login</Text>
          )}
        </TouchableOpacity>

        {timer > 0 && (
          <Text style={styles.timerText}>
            Resend code in 0:{timer < 10 ? `0${timer}` : timer}
          </Text>
        )}
      </View>

      <Text style={styles.resendText}>
        Haven’t received the OTP yet?{' '}
        <Text
          style={[
            styles.link,
            {
              opacity: timer > 0 || resendLoading ? 0.5 : 1,
              textDecorationLine: timer === 0 ? 'underline' : 'none',
            },
          ]}
          onPress={() => {
            if (timer === 0 && !resendLoading) {
              handleResendOtp();
            }
          }}
        >
          {resendLoading ? 'Sending...' : 'Resend OTP'}
        </Text>
      </Text>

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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'space-between',
    padding: 20,
  },
  containerCard: {
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 60,
    height: 80,
    resizeMode: 'contain',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Satoshi-Bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 17,
    fontFamily: 'Satoshi-Medium',
    color: 'gray',
    textAlign: 'center',
    marginBottom: 50,
  },
  emailText: {
    color: '#00a5ec',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 15,
    gap: 10,
    // backgroundColor: 'red',
    // overflow: 'hidden',
    marginTop: 30,
  },
  otpInput: {
    width: 50,
    height: 50,
    borderWidth: 1,
    borderColor: '#ccc',
    textAlign: 'center',
    fontSize: 18,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  otpInputFilled: {
    // borderColor: '#00a5ec',
  },
  focusCell: {
    // borderColor: '#00a5ec',
  },
  cellText: {
    fontSize: 18,
    fontWeight: '500',
  },
  goBackText: {
    textAlign: 'center',
    marginBottom: 20,
    color: '#555',
    fontSize: 12,
    fontFamily: 'Satoshi-Regular',
  },
  link: {
    color: '#00a5ec',
    fontWeight: '600',
  },
  loginButton: {
    paddingVertical: 15,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
  },
  loginText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  timerText: {
    fontSize: 12,
    fontFamily: 'Satoshi-Regular',
    color: '#555',
    marginBottom: 20,
    marginTop: 10,
    textAlign: 'center',
  },
  resendText: {
    fontSize: 13,
    fontFamily: 'Satoshi-Regular',
    color: '#555',
    marginBottom: 40,
    textAlign: 'center',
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
    backgroundColor: '#e0f5ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  successIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#00a5ec',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successCheckmark: {
    fontSize: 30,
    color: '#fff',
  },
  modalTitle: {
    fontSize: 22,
    fontFamily: 'Satoshi-Bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    fontFamily: 'Satoshi-Medium',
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
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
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
    backgroundColor: '#ffe0e0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  errorIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#ff6b6b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorExclamation: {
    fontSize: 30,
    color: '#fff',
  },
  errorModalButton: {
    backgroundColor: '#ff6b6b',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    width: '100%',
  },
  errorModalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  infoModalContainer: {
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
  infoIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e0f5ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  infoIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#00a5ec',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoIconText: {
    fontSize: 30,
    color: '#fff',
  },
  infoModalButton: {
    backgroundColor: '#00a5ec',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    width: '100%',
  },
  infoModalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
});

export default OTPVerificationScreen;
