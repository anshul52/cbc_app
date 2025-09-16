// PaymentCompletedScreen.js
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

// Use the exact path you provided for the green tick asset
import TickCircleGreen from '../../assets/TickCircleGreen.png';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function PaymentCompletedScreen({ route }) {
  const navigation = useNavigation();
  const { amount = 0, currency = 'SGD' } = (route && route.params) || {};

  // Format amount to 2 decimals and add thousand separators
  const formattedAmount = Number(amount)
    .toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>

        {/* Top small header (keeps same feel as screenshot) */}
        {/* <Text style={styles.topHeader}>Payment Status</Text> */}

        {/* big tick */}
        <View style={styles.tickWrapper}>
          <View style={styles.tickCircle}>
            <Image
              source={TickCircleGreen}
              style={styles.tickImage}
              resizeMode="cover"
              accessible
              accessibilityLabel="Payment success"
            />
          </View>
        </View>

        {/* Main title */}
        <Text style={styles.title}>Payment Completed</Text>

        {/* subtitle */}
        <Text style={styles.subtitle}>Your payment has been done</Text>

        {/* dashed divider */}
        <View style={styles.divider} />

        {/* total paid label */}
        <Text style={styles.totalPaidLabel}>Total paid</Text>

        {/* currency + amount row */}
        <View style={styles.amountRow}>
          <Text style={styles.currency}>{currency}</Text>
          <Text style={styles.amount}>{formattedAmount}</Text>
        </View>

        {/* Done button anchored to bottom with safe area support */}
        <View style={styles.bottomArea}>
          <TouchableOpacity
            style={styles.doneButton}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('MainApp')}
          >
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>

      </View>
    </SafeAreaView>
  );
}

const BLUE = '#019ddd'; // per your request
const PADDING_HORIZONTAL = 24;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 28,
    paddingHorizontal: PADDING_HORIZONTAL,
    backgroundColor: '#ffffff',
  },

  // small top header (subtle, matches screenshot top-left text)
  topHeader: {
    alignSelf: 'flex-start',
    marginLeft: 2,
    fontSize: 16,
    // use your Inter semi-bold font if available, otherwise fallback to weight
    fontFamily: 'Inter_24pt-SemiBold',
    fontWeight: Platform.OS === 'android' ? '600' : undefined,
    color: '#222',
  },

  // tick / icon area
  tickWrapper: {
    marginTop: 36,
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickCircle: {
    width: 120,           // pixel-perfect size from screenshot
    height: 120,
    borderRadius: 58,
    // backgroundColor: '#e6f6fc', // faint bg behind circle like original
    alignItems: 'center',
    justifyContent: 'center',
    // // subtle shadow for iOS
    // shadowColor: '#000',
    // shadowOpacity: 0.06,
    // shadowOffset: { width: 0, height: 6 },
    // shadowRadius: 12,
    // elevation: 4,
  },
  tickImage: {
    width: '100%',  // the check mark area inside circle
    height: '100%',
  },

  // main title
  title: {
    marginTop: 18,
    fontSize: 28,
    lineHeight: 34,
    textAlign: 'center',
    fontFamily: 'Inter_24pt-SemiBold',
    fontWeight: Platform.OS === 'android' ? '700' : undefined,
    color: '#07192b', // deep navy from screenshot
  },

  // subtitle text
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    color: '#8b8b8b',
    fontFamily: 'Inter_24pt-Regular',
    textAlign: 'center',
    marginBottom: 22,
  },

  // dotted divider (thin dashed line)
  divider: {
    width: SCREEN_WIDTH - PADDING_HORIZONTAL * 2 - 20,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#e6e6e6',
    marginTop: 6,
    marginBottom: 18,
    opacity: 0.8,
  },

  totalPaidLabel: {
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
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#000',
    lineHeight: 38,
  },

  bottomArea: {
    position: 'absolute',
    left: PADDING_HORIZONTAL,
    right: PADDING_HORIZONTAL,
    bottom: Platform.OS === 'ios' ? 34 : 20, // respect iPhone home indicator
    alignItems: 'center',
  },

  doneButton: {
    width: '100%',
    backgroundColor: BLUE,
    height: 56,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  doneButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
    fontWeight: Platform.OS === 'android' ? '600' : undefined,
  },
});
