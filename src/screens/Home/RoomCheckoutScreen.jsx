import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  StatusBar,
  Linking,
  ImageBackground,
  Alert,
} from 'react-native';
import Back from '../../assets/Booking/Back.svg';
import { CardField, useStripe } from '@stripe/stripe-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import CheckBox from '@react-native-community/checkbox';
import { API_URL } from '../../configs/config';

export default function RoomCheckoutScreen() {
  const navigation = useNavigation();
  const { confirmPayment } = useStripe();
  const [cardDetails, setCardDetails] = useState({});
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card'); // 'card' or 'cash'
  const [showCashPaymentModal, setShowCashPaymentModal] = useState(false);
  const route = useRoute();

  // Helper function to safely format dates
  const formatDate = dateValue => {
    if (!dateValue) return 'N/A';
    try {
      const date = new Date(dateValue);
      return isNaN(date.getTime()) ? 'Invalid Date' : date.toLocaleDateString();
    } catch (error) {
      return 'Invalid Date';
    }
  };

  // Handle cash payment processing
  const handleCashPayment = async () => {
    try {
      setLoading(true);

      // Validate required fields for cash payment
      if (!room_id) {
        throw new Error('Room ID is missing');
      }
      if (!date) {
        throw new Error('Booking date is missing');
      }
      if (!room_count) {
        throw new Error('Room count is missing');
      }
      if (!adult_count) {
        throw new Error('Adult count is missing');
      }
      if (!children_count) {
        throw new Error('Children count is missing');
      }
      if (!amount) {
        throw new Error('Payment amount is missing');
      }

      // Check API URL configuration
      if (!API_URL) {
        throw new Error('API URL is not configured');
      }

      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        throw new Error('Please login to continue');
      }

      const cashResponse = await fetch(
        `${API_URL}/api/payment/cashPayment-rooms`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            amount: Math.round(amount),
            room_id: room_id,
            date: date,
            room_count: room_count,
            adult_count: adult_count,
            children_count: children_count,
            total_nights: total_nights,
            start_date: check_in_date,
            end_date: check_out_date,
            currency: 'SGD',
          }),
        },
      );

      if (!cashResponse.ok) {
        const errorData = await cashResponse.json();
        console.error('Cash payment API error:', {
          status: cashResponse.status,
          statusText: cashResponse.statusText,
          errorData: errorData,
        });
        throw new Error(
          errorData.message || `Cash payment failed: ${cashResponse.status}`,
        );
      }

      const cashPaymentData = await cashResponse.json();
      console.log('Cash payment created successfully:', cashPaymentData);

      // Navigate to success screen with cash payment details
      navigation.replace('PaymentCompleted', {
        amount: cashPaymentData.booking?.amount || amount,
        currency: cashPaymentData.booking?.currency || 'SGD',
        paymentMethod: 'cash',
        orderId: cashPaymentData.booking?.orderId || 'Unknown',
        status: 'pending',
        paymentStatus: 'pending',
      });
    } catch (cashError) {
      console.error('Cash payment error:', cashError);
      Alert.alert(
        'Cash Payment Error',
        cashError.message || 'Failed to create cash payment. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };
  const {
    room_id,
    check_in_date,
    check_out_date,
    room_count,
    adult_count,
    children_count,
    total_nights,
    amount,
    currency,
    date,
  } = route.params;

  console.log('Room Checkout Screen - Received Data:', route.params);
  console.log('Room Checkout Screen - Date values:', {
    date: date,
    check_in_date: check_in_date,
    check_out_date: check_out_date,
    dateType: typeof date,
    checkInType: typeof check_in_date,
    checkOutType: typeof check_out_date,
  });

  const handlePayPress = async () => {
    try {
      if (!agree) {
        Alert.alert(
          'Terms Required',
          'Please agree to the terms and conditions',
        );
        return;
      }

      // Check card details only for card payments
      if (paymentMethod === 'card' && !cardDetails?.complete) {
        Alert.alert(
          'Invalid Card',
          'Please enter valid and complete card details',
        );
        return;
      }

      const token = await AsyncStorage.getItem('authToken');
      const userDets = await AsyncStorage.getItem('userData');
      const parsedData = JSON.parse(userDets || '[]');

      if (!token) {
        Alert.alert('Error', 'Please login to continue');
        return;
      }

      setLoading(true);

      // Handle cash payment
      if (paymentMethod === 'cash') {
        // Show cash payment confirmation modal first
        setShowCashPaymentModal(true);
        setLoading(false);
        return;
      }

      // Handle card payment (existing logic)
      const response = await fetch(
        `${API_URL}/api/payment/create-payment-intent-for-room`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            amount: Math.round(amount),
            currency: 'SGD',
            room_id: room_id,
            date: date,
            room_count: room_count,
            adult_count: adult_count,
            children_count: children_count,
            total_nights: total_nights,
            start_date: check_in_date,
            end_date: check_out_date,
          }),
        },
      );

      console.log('response', response);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Payment initialization failed');
      }

      const responseData = await response.json();
      const { clientSecret } = responseData;
      // Confirm payment with Stripe
      const { error, paymentIntent } = await confirmPayment(clientSecret, {
        paymentMethodType: 'Card',
        paymentMethodData: {
          billingDetails: {
            email: parsedData[0].email,
          },
        },
      });

      if (error) {
        Alert.alert('Payment Failed', error.message);
        navigation.replace('PaymentFailed', {
          reason: error.message || 'Payment failed',
        });
      } else if (
        paymentIntent &&
        paymentIntent.status === ('Succeeded' || 'succeeded')
      ) {
        // Verify payment status with backend
        console.log('paymentIntent.id', paymentIntent.id);
        const verifyResponse = await fetch(
          `${API_URL}/api/payment/status-rooms?orderId=${paymentIntent.id}`,
          {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        console.log('::verifyResponse:::', verifyResponse);

        if (verifyResponse.ok) {
          const { payment } = await verifyResponse.json();

          if (payment.status === 'succeeded') {
            navigation.replace('PaymentCompleted', {
              amount: payment?.amount || amount,
              currency: payment?.currency || 'SGD',
            });
          } else {
            navigation.replace('PaymentFailed', {
              reason: 'Payment verification failed',
              amount: payment?.amount || amount,
              currency: payment?.currency || 'SGD',
            });
          }
        } else {
          navigation.replace('PaymentFailed', {
            reason: 'Could not verify payment status',
            amount: amount,
            currency: 'SGD',
          });
        }
      } else {
        navigation.replace('PaymentFailed', {
          reason: `Unexpected status: ${paymentIntent?.status}`,
          amount: payment?.amount || amount,
          currency: payment?.currency || 'SGD',
        });
      }
    } catch (err) {
      console.error('Payment error', err);
      Alert.alert('Error', 'Something went wrong with the payment' + err);
      navigation.replace('PaymentFailed', {
        reason: 'Something went wrong',
        amount: amount,
        currency: 'SGD',
      });
    } finally {
      setLoading(false);
    }
  };

  // Cash Payment Confirmation Modal
  const CashPaymentModal = () => (
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <View style={styles.modalHeader}>
          <Image
            source={require('../../assets/Booking/erw.png')}
            style={styles.modalIcon}
          />
          <Text style={styles.modalTitle}>Cash Payment Required</Text>
        </View>

        <View style={styles.modalBody}>
          <Text style={styles.modalDescription}>
            Please note that cash payment must be deposited within the next 6
            hours, or your room booking will be automatically dropped.
          </Text>

          <View style={styles.modalDetails}>
            <Text style={styles.modalDetailText}>
              • Payment Amount: SGD {amount || 'N/A'}
            </Text>
            <Text style={styles.modalDetailText}>
              • Room: {room_count || 'N/A'} room(s)
            </Text>
            <Text style={styles.modalDetailText}>
              • Check-in: {formatDate(check_in_date)}
            </Text>
            <Text style={styles.modalDetailText}>
              • Check-out: {formatDate(check_out_date)}
            </Text>
            <Text style={styles.modalDetailText}>
              • Total Nights: {total_nights || 'N/A'}
            </Text>
          </View>

          <View style={styles.modalWarning}>
            <Text style={styles.modalWarningIcon}>⚠️</Text>
            <Text style={styles.modalWarningText}>
              Your booking will expire in 6 hours if payment is not completed!
            </Text>
          </View>
        </View>

        <View style={styles.modalButtons}>
          <TouchableOpacity
            style={styles.modalCancelButton}
            onPress={() => setShowCashPaymentModal(false)}
          >
            <Text style={styles.modalCancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modalConfirmButton}
            onPress={() => {
              setShowCashPaymentModal(false);
              handleCashPayment();
            }}
          >
            <Text style={styles.modalConfirmButtonText}>Confirm & Proceed</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <ImageBackground
      source={require('../../assets/Booking/Group.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Back width={13} height={13} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {paymentMethod === 'cash' ? 'Cash Payment' : 'Choose Payment'}
          </Text>
          <View style={styles.placeholder} />
        </View>
        {/* -------------- */}
        <View style={styles.mainContainer}>
          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.contentContainer}
          >
            {/* ============================================== */}
            {/* Payment Method Selection */}
            <View style={styles.paymentMethodContainer}>
              <Text style={styles.sectionTitle}>Select Payment Method</Text>
              {/* <View style={styles.paymentMethodOptions}>
                <TouchableOpacity
                  style={[
                    styles.paymentMethodOption,
                    paymentMethod === 'card' && styles.selectedPaymentMethod
                  ]}
                  onPress={() => setPaymentMethod('card')}>
                  <View style={styles.flexRowCenter}>
                    <Image
                      source={require('../../assets/Booking/erw.png')}
                      style={styles.paymentIcon}
                    />
                    <Text style={[
                      styles.paymentMethodText,
                      paymentMethod === 'card' && styles.selectedPaymentMethodText
                    ]}>Card Payment</Text>
                  </View>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.paymentMethodOption,
                    paymentMethod === 'cash' && styles.selectedPaymentMethod
                  ]}
                  onPress={() => setPaymentMethod('cash')}>
                  <View style={styles.flexRowCenter}>
                    <Image
                      source={require('../../assets/Booking/erw.png')}
                      style={styles.paymentIcon}
                    />
                    <Text style={[
                      styles.paymentMethodText,
                      paymentMethod === 'cash' && styles.selectedPaymentMethodText
                    ]}>Cash Payment</Text>
                  </View>
                </TouchableOpacity>
              </View> */}
            </View>

            {/* Payment Header - Only show for card payment */}
            {paymentMethod === 'card' && (
              <View style={styles.paymentHeader}>
                <View style={styles.flexRowCenter}>
                  <Image
                    source={require('../../assets/Booking/erw.png')}
                    style={styles.paymentIcon}
                  />
                  <Text style={styles.paymentTitle}>Card Payment</Text>
                </View>
                <View style={styles.flexRowCenter}>
                  <Image
                    source={require('../../assets/Booking/masterCard.png')}
                    style={styles.cardLogo}
                  />
                  <Image
                    source={require('../../assets/Booking/visa.png')}
                    style={styles.cardLogo}
                  />
                </View>
              </View>
            )}

            {/* Card Field - Only show for card payment */}
            {paymentMethod === 'card' && (
              <View style={styles.cardInputContainer}>
                <Text style={styles.label}>Enter your card details</Text>
                <CardField
                  postalCodeEnabled={false}
                  style={styles.cardInputField}
                  cardStyle={{
                    backgroundColor: '#f8f9fb',
                    borderRadius: 8,
                  }}
                  placeholder={{ number: '4242 4242 4242 4242' }}
                  onCardChange={cardDetails => setCardDetails(cardDetails)}
                />
              </View>
            )}

            {/* Cash Payment Info - Only show for cash payment */}
            {paymentMethod === 'cash' && (
              <View style={styles.cashPaymentInfo}>
                <Text style={styles.cashPaymentTitle}>Cash Payment</Text>
                <Text style={styles.cashPaymentDescription}>
                  You have selected cash payment. Please pay the amount of SGD{' '}
                  {amount} at the facility when you arrive.
                </Text>
                <View style={styles.cashPaymentDetails}>
                  {/* <Text style={styles.cashPaymentDetail}>• Payment Status: Pending</Text> */}
                  <Text style={styles.cashPaymentDetail}>
                    • Amount: SGD {amount || 'N/A'}
                  </Text>
                  {/* <Text style={styles.cashPaymentDetail}>• Room ID: {room_id || 'N/A'}</Text> */}
                  <Text style={styles.cashPaymentDetail}>
                    • Date: {formatDate(date)}
                  </Text>
                  <Text style={styles.cashPaymentDetail}>
                    • Check-in: {formatDate(check_in_date)}
                  </Text>
                  <Text style={styles.cashPaymentDetail}>
                    • Check-out: {formatDate(check_out_date)}
                  </Text>
                  <Text style={styles.cashPaymentDetail}>
                    • Room Count: {room_count || 'N/A'}
                  </Text>
                  <Text style={styles.cashPaymentDetail}>
                    • Adults: {adult_count || 'N/A'}
                  </Text>
                  <Text style={styles.cashPaymentDetail}>
                    • Children: {children_count || 'N/A'}
                  </Text>
                  <Text style={styles.cashPaymentDetail}>
                    • Total Nights: {total_nights || 'N/A'}
                  </Text>
                </View>
              </View>
            )}

            {/* Terms */}
            <View style={styles.termsContainer}>
              <CheckBox
                value={agree}
                onValueChange={setAgree}
                tintColors={{ true: '#007AFF', false: '#ccc' }}
                style={{
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: '#ddd',
                  fontFamily: 'Inter_24pt-Regular',
                }}
              />
              <Text style={styles.termsText}>
                I agree to the{' '}
                <Text
                  style={styles.linkText}
                  onPress={() =>
                    Linking.openURL(
                      'https://changibc.org.sg/terms-and-conditions/',
                    )
                  }
                >
                  terms and conditions.
                </Text>
              </Text>
            </View>
          </ScrollView>

          <TouchableOpacity
            style={[styles.continueButton, loading && styles.disabledButton]}
            onPress={handlePayPress}
            disabled={loading}
          >
            <Text style={styles.continueButtonText}>
              {loading
                ? 'Processing...'
                : paymentMethod === 'cash'
                ? 'Confirm Cash Payment'
                : 'Payment Done'}
            </Text>
          </TouchableOpacity>
        </View>
        {/* ------------------ */}
      </SafeAreaView>

      {/* Cash Payment Confirmation Modal */}
      {showCashPaymentModal && <CashPaymentModal />}
    </ImageBackground>
  );
}
const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: '#00A0E0',
  },
  container: {
    flex: 1,
    paddingHorizontal: 10,
  },
  header: {
    marginTop: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  backButton: {
    width: 35,
    height: 35,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: 'white',
    fontSize: 17,
    fontFamily: 'Inter_24pt-SemiBold',
  },
  placeholder: {
    width: 40,
  },
  mainContainer: {
    flex: 1,
    position: 'relative',
    marginTop: 20, // Reduced margin
  },
  content: {
    flex: 1,
    backgroundColor: 'white',
    marginTop: 35, // Reduced margin
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  contentContainer: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 120, // Reduced padding for better fit
  },
  courtInfoCard: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: '#ccc',
    // padding: 16,
    marginBottom: 10,
  },
  courtImage: {
    width: '100%',
    height: 152,
    borderRadius: 8,
  },
  courtDetails: {
    flex: 1,
    marginLeft: 16,
  },
  courtName: {
    fontSize: 16,
    marginBottom: 4,
    fontFamily: 'Satoshi-Bold',
  },
  availabilityText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    fontFamily: 'Satoshi-Regular',
  },
  availabilityDetails: {
    flexDirection: 'row',
    marginBottom: 8,
    fontFamily: 'Satoshi-Variable',
  },
  availabilityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    fontFamily: 'Satoshi-Variable',
  },
  availabilityItemText: {
    marginLeft: 4,
    color: '#000',
    fontSize: 12,
    fontFamily: 'Satoshi-Regular',
  },
  priceText: {
    fontSize: 16,
    fontFamily: 'Satoshi-Medium',
  },
  calendarContainer: {
    backgroundColor: '#f9f9f9',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  monthText: {
    fontSize: 18,
    fontWeight: '600',
  },
  calendarGrid: {
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
  },
  calendarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  calendarCell: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayOfWeekText: {
    color: '#666',
    fontWeight: '500',
  },
  calendarDayText: {
    fontSize: 16,
    color: '#333',
  },
  selectedDateCircle: {
    backgroundColor: '#FF9D5C',
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedDateText: {
    color: 'white',
    fontWeight: '600',
  },
  highlightedLine: {
    position: 'absolute',
    bottom: 0,
    height: 3,
    width: '80%',
    backgroundColor: '#FF9D5C',
  },
  sectionTitle: {
    fontSize: 14,
    marginBottom: 16,
    fontFamily: 'Inter_24pt-SemiBold',
  },
  timeSelectionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  timeColumn: {
    width: '48%',
  },
  timeLabel: {
    fontSize: 16,
    marginBottom: 8,
  },
  timeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
  },
  selectedTimeDisplay: {
    fontSize: 16,
  },
  timeDropdownContainer: {
    position: 'absolute',
    top: 80,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    zIndex: 10,
    maxHeight: 200,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  timeDropdownScroll: {
    maxHeight: 200,
  },
  timeOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  timeText: {
    fontSize: 16,
  },
  selectedTimeText: {
    color: '#00A0E0',
    fontWeight: '600',
  },
  continueButton: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#00A0E0',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 25,
    marginBottom: 30,
  },
  continueButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  title: {
    fontSize: 16,
    fontFamily: 'Satoshi-Bold',
    marginTop: 7,
    marginBottom: 17,
  },
  card: {
    marginBottom: 5,
  },
  statusTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 12,
    borderRadius: 100,
  },
  statusText: {
    fontSize: 12,
    fontFamily: 'Satoshi-Medium',
  },
  disabledButton: {
    backgroundColor: '#ccc',
    opacity: 0.7,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  paymentContainer: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 16,
    elevation: 5,
  },
  paymentHeader: {
    padding: 14, // Reduced padding
    marginTop: 8, // Reduced margin
    paddingVertical: 16, // Reduced padding
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16, // Reduced margin
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  flexRowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentIcon: {
    width: 20, // Reduced size
    height: 18,
    marginRight: 6, // Reduced margin
  },
  paymentTitle: {
    paddingLeft: 6, // Reduced padding
    fontSize: 15, // Reduced font size
    fontFamily: 'Satoshi-Medium',
  },
  cardForm: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    padding: 12,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4, // Android
  },
  cardLogo: {
    width: 32,
    height: 20,
    marginLeft: 8,
    resizeMode: 'contain',
  },
  cardInputContainer: {
    padding: 12, // Reduced padding
    marginVertical: 8, // Reduced margin
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cardInputField: {
    height: 45, // Reduced height
    marginVertical: 8, // Reduced margin
    borderRadius: 8,
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8, // Added margin top
  },
  termsText: {
    marginLeft: 8,
    fontSize: 13, // Reduced font size
    color: '#7E7E7E',
    fontFamily: 'Inter_24pt-Regular',
    flex: 1, // Allow text to wrap
  },
  linkText: {
    color: '#029DDD',
    cursor: 'pointer',
  },
  paymentMethodsContainer: {
    backgroundColor: '#f8f9fb',
    borderRadius: 12,
    padding: 12, // Reduced padding
    marginBottom: 16, // Reduced margin
    borderWidth: 1,
    borderColor: '#ddd',
  },
  paymentMethodOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10, // Reduced padding
    paddingHorizontal: 12, // Reduced padding
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    borderRadius: 8,
    marginBottom: 6, // Reduced margin
  },
  selectedPaymentMethod: {
    backgroundColor: '#e0f2fe',
    borderColor: '#007AFF',
    borderWidth: 1, // Reduced border width
  },
  paymentMethodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  paymentMethodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentMethodIcon: {
    width: 20,
    height: 20,
    marginRight: 10,
  },
  paymentMethodInfo: {
    flex: 1,
  },
  paymentMethodTitle: {
    fontSize: 15, // Reduced font size
    fontFamily: 'Satoshi-Medium',
    marginBottom: 2, // Reduced margin
  },
  paymentMethodDescription: {
    fontSize: 11, // Reduced font size
    color: '#666',
    fontFamily: 'Inter_24pt-Regular',
  },
  radioButtonContainer: {
    width: 24, // Fixed width for radio button container
    alignItems: 'center',
  },
  radioButton: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    borderColor: '#007AFF',
    borderWidth: 2,
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#007AFF',
  },
  cashMessageContainer: {
    backgroundColor: '#f8f9fb',
    borderRadius: 12,
    padding: 12, // Reduced padding
    marginBottom: 16, // Reduced margin
    borderWidth: 1,
    borderColor: '#ddd',
  },
  cashMessageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10, // Reduced margin
  },
  cashMessageIcon: {
    width: 20, // Reduced size
    height: 20, // Reduced size
    marginRight: 10, // Reduced margin
  },
  cashMessageTitle: {
    fontSize: 15, // Reduced font size
    fontFamily: 'Satoshi-Medium',
  },
  cashMessageContent: {
    paddingLeft: 16, // Reduced padding
  },
  cashMessageText: {
    fontSize: 13, // Reduced font size
    color: '#333',
    marginBottom: 6, // Reduced margin
    fontFamily: 'Inter_24pt-Regular',
  },
  cashAmount: {
    fontFamily: 'Satoshi-Bold',
    fontSize: 13, // Reduced font size
  },
  cashWarningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cashWarningIcon: {
    width: 14, // Reduced size
    height: 14, // Reduced size
    borderRadius: 7,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6, // Reduced margin
  },
  cashWarningText: {
    fontSize: 10, // Reduced font size
  },
  cashWarningMessage: {
    fontSize: 11, // Reduced font size
    color: '#FF0000',
    fontFamily: 'Inter_24pt-Regular',
    flex: 1, // Allow text to wrap
  },
  cardLogosContainer: {
    marginTop: 8, // Reduced margin
    paddingLeft: 16, // Reduced padding
  },
  acceptedCardsText: {
    fontSize: 13, // Reduced font size
    color: '#666',
    marginBottom: 6, // Reduced margin
    fontFamily: 'Inter_24pt-Regular',
  },
  cardLogos: {
    flexDirection: 'row',
  },
  label: {
    fontSize: 13, // Reduced font size
    color: '#333',
    marginBottom: 6, // Reduced margin
    fontFamily: 'Satoshi-Medium',
  },
  paymentMethodContainer: {
    marginBottom: 16,
  },
  paymentMethodOptions: {
    backgroundColor: '#f8f9fb',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  paymentMethodOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    borderRadius: 8,
    marginBottom: 6,
  },
  selectedPaymentMethod: {
    backgroundColor: '#e0f2fe',
    borderColor: '#007AFF',
    borderWidth: 1,
  },
  paymentMethodText: {
    fontSize: 15,
    fontFamily: 'Satoshi-Medium',
    marginLeft: 10,
  },
  selectedPaymentMethodText: {
    color: '#007AFF',
  },
  cashPaymentInfo: {
    backgroundColor: '#f8f9fb',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    marginTop: 16,
  },
  cashPaymentTitle: {
    fontSize: 15,
    fontFamily: 'Satoshi-Medium',
    marginBottom: 6,
  },
  cashPaymentDescription: {
    fontSize: 13,
    color: '#333',
    marginBottom: 10,
    fontFamily: 'Inter_24pt-Regular',
  },
  cashPaymentDetails: {
    paddingLeft: 16,
  },
  cashPaymentDetail: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    fontFamily: 'Inter_24pt-Regular',
  },

  // Modal Styles
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    margin: 20,
    maxWidth: '90%',
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalIcon: {
    width: 24,
    height: 24,
    marginRight: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Satoshi-Bold',
    color: '#333',
  },
  modalBody: {
    marginBottom: 20,
  },
  modalDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
    fontFamily: 'Inter_24pt-Regular',
  },
  modalDetails: {
    backgroundColor: '#f8f9fb',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  modalDetailText: {
    fontSize: 13,
    color: '#333',
    marginBottom: 6,
    fontFamily: 'Inter_24pt-Regular',
  },
  modalWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  modalWarningIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  modalWarningText: {
    fontSize: 13,
    color: '#856404',
    fontFamily: 'Inter_24pt-Regular',
    flex: 1,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  modalCancelButtonText: {
    fontSize: 14,
    color: '#6c757d',
    fontFamily: 'Inter_24pt-Regular',
  },
  modalConfirmButton: {
    flex: 1,
    backgroundColor: '#00A0E0',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  modalConfirmButtonText: {
    fontSize: 14,
    color: 'white',
    fontFamily: 'Inter_24pt-Regular',
    fontWeight: '600',
  },
});
