// PaymentFailedScreen.js
import React from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

// Use the exact path you gave
import CrossIconRed from '../../assets/CrossIconRed.png';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const H_PADDING = 24;
const BLUE = '#019ddd';

export default function PaymentFailedScreen({ route }) {
  const navigation = useNavigation();
  const { reason, amount = 0, currency = 'SGD' } = (route && route.params) || {};

  // format amount to two decimals with locale separators
  const formattedAmount = Number(amount).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  // Subtitle default matches the screenshot text (overridable by reason param)
  const subtitleText = reason ?? 'Your payment has been done';

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Top small header */}
        {/* <Text style={styles.topHeader}>Payment Status</Text> */}

        {/* Red cross circle */}
        <View style={styles.iconWrap}>
          <View style={styles.crossCircle}>
            <Image
              source={CrossIconRed}
              style={styles.crossImage}
              resizeMode="cover"
              accessible
              accessibilityLabel="Payment failed"
            />
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title}>Payment Failed</Text>

        {/* Subtitle / reason */}
        <Text style={styles.subtitle}>{subtitleText}</Text>

        {/* dashed divider */}
        <View style={styles.divider} />

        {/* Total paid label */}
        <Text style={styles.totalLabel}>Total paid</Text>

        {/* Amount row */}
        <View style={styles.amountRow}>
          <Text style={styles.currency}>{currency}</Text>
          <Text style={styles.amount}>{formattedAmount}</Text>
        </View>

        {/* Primary action: Get Cancel (matches screenshot label) */}
        <View style={styles.primaryWrap}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.primaryButton}
            onPress={() => navigation.navigate('Checkout')}
          >
            <Text style={styles.primaryButtonText}>Get Cancel</Text>
          </TouchableOpacity>
        </View>

        {/* Secondary action: Back to Homepage */}
        <TouchableOpacity
          style={styles.secondaryButton}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('MainApp')}
        >
          <Text style={styles.secondaryText}>Back to Homepage</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#ffffff' },
  container: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 28,
    paddingHorizontal: H_PADDING,
    backgroundColor: '#ffffff',
  },

  // small header on top-left
  topHeader: {
    alignSelf: 'flex-start',
    marginLeft: 2,
    fontSize: 16,
    color: '#222',
    fontFamily: 'Inter_24pt-SemiBold',
    fontWeight: Platform.OS === 'android' ? '600' : undefined,
  },

  // icon region
  iconWrap: {
    marginTop: 36,
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crossCircle: {
    width: 120,
    height: 120,
    borderRadius: 58,
    // backgroundColor: '#ff6b6b', // subtle red background for circle (matches screenshot feel)
    alignItems: 'center',
    justifyContent: 'center',
    // soft shadow  
    // shadowColor: '#000',
    // shadowOpacity: 0.06,
    // shadowOffset: { width: 0, height: 6 },
    // shadowRadius: 12,
    // elevation: 4,
  },
  crossImage: {
    width: '100%',
    height: '100%',
  },

  title: {
    marginTop: 18,
    fontSize: 28,
    lineHeight: 34,
    textAlign: 'center',
    fontFamily: 'Inter_24pt-SemiBold',
    fontWeight: Platform.OS === 'android' ? '700' : undefined,
    color: '#07192b',
  },

  subtitle: {
    marginTop: 8,
    fontSize: 14,
    color: '#8b8b8b',
    fontFamily: 'Inter_24pt-Regular',
    textAlign: 'center',
    marginBottom: 22,
  },

  divider: {
    width: SCREEN_WIDTH - H_PADDING * 2 - 20,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#e6e6e6',
    marginTop: 6,
    marginBottom: 18,
    opacity: 0.9,
  },

  totalLabel: {
    fontSize: 16,
    color: '#7e7e7e',
    fontFamily: 'Inter_24pt-Medium',
    marginTop: 8,
  },

  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  currency: {
    fontSize: 32,
    marginRight: 8,
    // marginBottom: 4,
    fontFamily: 'Inter_24pt-Medium',
    color: '#6a6a6a',
  },
  amount: {
    fontSize: 34,
    fontFamily: 'Inter_24pt-Medium',
    color: '#000',
    lineHeight: 38,
  },

  /* Primary button (blue) positioned above bottom indicator like screenshot */
  primaryWrap: {
    position: 'absolute',
    left: H_PADDING,
    right: H_PADDING,
    bottom: Platform.OS === 'ios' ? 90 : 70,
    alignItems: 'center',
  },
  primaryButton: {
    width: '100%',
    height: 56,
    backgroundColor: BLUE,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
    fontWeight: Platform.OS === 'android' ? '600' : undefined,
  },

  /* Secondary link below primary button */
  secondaryButton: {
    position: 'absolute',
    left: H_PADDING,
    right: H_PADDING,
    bottom: Platform.OS === 'ios' ? 34 : 18,
    alignItems: 'center',
  },
  secondaryText: {
    color: '#07192b',
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
    textDecorationLine: 'none',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#cdcfd2',
  },
});
