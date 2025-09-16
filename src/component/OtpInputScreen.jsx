import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
  import {
    CodeField,
    Cursor,
    useBlurOnFulfill,
    useClearByFocusCell,
  } from 'react-native-confirmation-code-field';

const {width, height} = Dimensions.get('screen');

const CELL_COUNT = 6;

const OtpInputScreen = ({
  phoneNumber,
  onVerificationComplete,
  onResendCode,
  onBack,
}) => {
  const [value, setValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [isResendActive, setIsResendActive] = useState(false);

  const ref = useBlurOnFulfill({value, cellCount: CELL_COUNT});
  const [props, getCellOnLayoutHandler] = useClearByFocusCell({
    value,
    setValue,
  });

  useEffect(() => {
    if (countdown > 0 && !isResendActive) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && !isResendActive) {
      setIsResendActive(true);
    }
  }, [countdown, isResendActive]);

  const handleVerify = async () => {
    const otpCode = value;
    setIsLoading(true);
    try {
      if (onVerificationComplete) {
        onVerificationComplete(otpCode);
      }
    } catch (error) {
      Alert.alert('Verification Failed', 'Invalid code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!isResendActive) return;
    try {
      if (onResendCode) {
        onResendCode();
      }
      setCountdown(30);
      setIsResendActive(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to resend code.');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Enter verification code</Text>
        <Text style={styles.subtitle}>
          We've sent a 4-digit code to +91 {phoneNumber}
        </Text>

        <CodeField
          ref={ref}
          {...props}
          value={value}
          onChangeText={text => setValue(text.replace(/[^0-9]/g, ''))}
          cellCount={CELL_COUNT}
          rootStyle={styles.otpContainer}
          keyboardType="number-pad"
          inputMode="numeric"
          textContentType="oneTimeCode"
          renderCell={({index, symbol, isFocused}) => (
            <View
              key={index}
              style={[
                styles.otpInput,
                symbol ? styles.otpInputFilled : {},
                isFocused && styles.focusCell,
              ]}
              onLayout={getCellOnLayoutHandler(index)}>
              <Text style={styles.cellText}>
                {symbol || (isFocused ? <Cursor /> : null)}
              </Text>
            </View>
          )}
        />

        <TouchableOpacity
          style={[
            styles.verifyButton,
            (value.length < 4 || isLoading) && styles.disabledButton,
          ]}
          onPress={handleVerify}
          disabled={value.length < 4 || isLoading}>
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Verify</Text>
          )}
        </TouchableOpacity>

        <View style={styles.bottomActions}>
          <TouchableOpacity style={styles.backButton} onPress={onBack}>
            <Text style={styles.backButtonText}>Change phone number</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.resendButton}
            onPress={handleResendCode}
            disabled={!isResendActive}>
            <Text
              style={[
                styles.resendText,
                !isResendActive && styles.resendInactive,
              ]}>
              {isResendActive ? 'Resend code' : `Resend in ${countdown}s`}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1a2e',
    height: height,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 10,
    color: '#fff',
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 40,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  otpInput: {
    width: 50,
    height: 56,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF33',
  },
  otpInputFilled: {
    borderColor: '#3B82F6',
    backgroundColor: '#EBF5FF',
  },
  focusCell: {
    borderColor: '#3B82F6',
  },
  cellText: {
    fontSize: 24,
    fontWeight: '700',
    color: 'black',
  },
  verifyButton: {
    backgroundColor: '#3B82F6',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  disabledButton: {
    backgroundColor: '#A0C2F9',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 4,
  },
  backButtonText: {
    color: '#666666',
    fontSize: 14,
  },
  resendButton: {
    padding: 4,
  },
  resendText: {
    color: '#3B82F6',
    fontSize: 14,
    fontWeight: '600',
  },
  resendInactive: {
    color: '#999999',
  },
});

export default OtpInputScreen;
