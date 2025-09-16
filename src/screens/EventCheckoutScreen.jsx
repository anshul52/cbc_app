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
import Back from '../assets/Booking/Back.svg';
import { CardField, useStripe } from '@stripe/stripe-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import CheckBox from '@react-native-community/checkbox';
import { API_URL } from '../configs/config';

export default function EventCheckoutScreen() {
  const navigation = useNavigation();
  const { confirmPayment } = useStripe();
  const [cardDetails, setCardDetails] = useState({});
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card'); // 'card' or 'cash'
  const [showCashPaymentModal, setShowCashPaymentModal] = useState(false);
  const route = useRoute();

  const { eventData, memberQuantity, guestQuantity, totalPrice } = route.params;

  // Handle cash payment processing
  const handleCashPayment = async () => {
    try {
      setLoading(true);

      // Validate required fields for cash payment
      if (!eventData.id) {
        throw new Error('Event ID is missing');
      }
      if (!eventData.date) {
        throw new Error('Event date is missing');
      }
      if (!totalPrice) {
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
        `${API_URL}/api/payment/cashPayment-events`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            amount: Math.round(totalPrice),
            event_id: eventData.id,
            date: eventData.date,
            member_quantity: memberQuantity,
            guest_quantity: guestQuantity,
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
        amount: cashPaymentData.booking?.amount || totalPrice,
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
        `${API_URL}/api/payment/create-payment-intent-for-event`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            amount: Math.round(totalPrice),
            currency: 'SGD',
            event_id: eventData.id,
            date: eventData.date,
            member_quantity: memberQuantity,
            guest_quantity: guestQuantity,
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
          `${API_URL}/api/payment/status-events?orderId=${paymentIntent.id}`,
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
              amount: payment?.amount || totalPrice,
              currency: payment?.currency || 'SGD',
            });
          } else {
            navigation.replace('PaymentFailed', {
              reason: 'Payment verification failed',
              amount: payment?.amount || totalPrice,
              currency: payment?.currency || 'SGD',
            });
          }
        } else {
          navigation.replace('PaymentFailed', {
            reason: 'Could not verify payment status',
            amount: totalPrice,
            currency: 'SGD',
          });
        }
      } else {
        navigation.replace('PaymentFailed', {
          reason: `Unexpected status: ${paymentIntent?.status}`,
          amount: totalPrice,
          currency: 'SGD',
        });
      }
    } catch (err) {
      console.error('Payment error', err);
      Alert.alert('Error', 'Something went wrong with the payment' + err);
      navigation.replace('PaymentFailed', {
        reason: 'Something went wrong',
        amount: totalPrice,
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
            source={require('../assets/Booking/erw.png')}
            style={styles.modalIcon}
          />
          <Text style={styles.modalTitle}>Cash Payment Required</Text>
        </View>

        <View style={styles.modalBody}>
          <Text style={styles.modalDescription}>
            Please note that cash payment must be deposited within the next 6
            hours, or your event booking will be automatically dropped.
          </Text>

          <View style={styles.modalDetails}>
            <Text style={styles.modalDetailText}>
              • Payment Amount: SGD {totalPrice || 'N/A'}
            </Text>
            <Text style={styles.modalDetailText}>
              • Event: {eventData.title || 'N/A'}
            </Text>
            <Text style={styles.modalDetailText}>
              • Date: {eventData.date || 'N/A'}
            </Text>
            <Text style={styles.modalDetailText}>
              • Member Tickets: {memberQuantity || 'N/A'}
            </Text>
            <Text style={styles.modalDetailText}>
              • Guest Tickets: {guestQuantity || 'N/A'}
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
      source={require('../assets/Booking/Group.png')}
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

        <View style={styles.mainContainer}>
          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.contentContainer}
          >
            {/* Order Summary */}
            <View style={styles.orderSummary}>
              <Text style={styles.sectionTitle}>Order Summary</Text>
              <View style={styles.summaryCard}>
                <View style={styles.eventInfo}>
                  <Text style={styles.eventTitle}>{eventData.title}</Text>
                  <Text style={styles.eventDate}>{eventData.date}</Text>
                  <Text style={styles.eventVenue}>{eventData.venue}</Text>
                </View>

                <View style={styles.ticketBreakdown}>
                  {memberQuantity > 0 && (
                    <View style={styles.ticketRow}>
                      <Text style={styles.ticketLabel}>
                        Member Tickets ({memberQuantity})
                      </Text>
                      <Text style={styles.ticketPrice}>
                        ${(memberQuantity * eventData.member_price).toFixed(2)}
                      </Text>
                    </View>
                  )}

                  {guestQuantity > 0 && (
                    <View style={styles.ticketRow}>
                      <Text style={styles.ticketLabel}>
                        Guest Tickets ({guestQuantity})
                      </Text>
                      <Text style={styles.ticketPrice}>
                        ${(guestQuantity * eventData.guest_price).toFixed(2)}
                      </Text>
                    </View>
                  )}
                </View>

                <View style={styles.divider} />

                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Total Amount</Text>
                  <Text style={styles.totalValue}>
                    ${totalPrice.toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>

            {/* Payment Method Selection */}
            <View style={styles.paymentMethodContainer}>
              <Text style={styles.sectionTitle}>Select Payment Method</Text>
              <View style={styles.paymentMethodOptions}>
                <TouchableOpacity
                  style={[
                    styles.paymentMethodOption,
                    paymentMethod === 'card' && styles.selectedPaymentMethod,
                  ]}
                  onPress={() => setPaymentMethod('card')}
                >
                  <View style={styles.flexRowCenter}>
                    <Image
                      source={require('../assets/Booking/erw.png')}
                      style={styles.paymentIcon}
                    />
                    <Text
                      style={[
                        styles.paymentMethodText,
                        paymentMethod === 'card' &&
                          styles.selectedPaymentMethodText,
                      ]}
                    >
                      Card Payment
                    </Text>
                  </View>
                </TouchableOpacity>

                {/* <TouchableOpacity
                  style={[
                    styles.paymentMethodOption,
                    paymentMethod === 'cash' && styles.selectedPaymentMethod
                  ]}
                  onPress={() => setPaymentMethod('cash')}>
                  <View style={styles.flexRowCenter}>
                    <Image
                      source={require('../assets/Booking/erw.png')}
                      style={styles.paymentIcon}
                    />
                    <Text style={[
                      styles.paymentMethodText,
                      paymentMethod === 'cash' && styles.selectedPaymentMethodText
                    ]}>Cash Payment</Text>
                  </View>
                </TouchableOpacity> */}
              </View>
            </View>

            {/* Payment Header - Only show for card payment */}
            {/* {paymentMethod === 'card' && (
            <View style={styles.paymentHeader}>
              <View style={styles.flexRowCenter}>
                <Image
                  source={require('../assets/Booking/erw.png')}
                  style={styles.paymentIcon}
                />
                <Text style={styles.paymentTitle}>Card Payment</Text>
              </View>
              <View style={styles.flexRowCenter}>
                <Image
                  source={require('../assets/Booking/masterCard.png')}
                  style={styles.cardLogo}
                />
                <Image
                  source={require('../assets/Booking/visa.png')}
                  style={styles.cardLogo}
                />
              </View>
            </View>
            )} */}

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
                  {totalPrice} at the facility when you arrive.
                </Text>
                <View style={styles.cashPaymentDetails}>
                  <Text style={styles.cashPaymentDetail}>
                    • Amount: SGD {totalPrice || 'N/A'}
                  </Text>
                  <Text style={styles.cashPaymentDetail}>
                    • Event: {eventData.title || 'N/A'}
                  </Text>
                  <Text style={styles.cashPaymentDetail}>
                    • Date: {eventData.date || 'N/A'}
                  </Text>
                  <Text style={styles.cashPaymentDetail}>
                    • Member Tickets: {memberQuantity || 'N/A'}
                  </Text>
                  <Text style={styles.cashPaymentDetail}>
                    • Guest Tickets: {guestQuantity || 'N/A'}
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
    backgroundColor: 'transparent',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: 'transparent',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    fontFamily: 'Satoshi-Medium',
  },
  placeholder: {
    width: 40,
  },
  mainContainer: {
    flex: 1,
    position: 'relative',
    marginTop: 20,
  },
  content: {
    flex: 1,
    backgroundColor: 'white',
    marginTop: 35,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  contentContainer: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  flexRowCenter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderSummary: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
    fontFamily: 'Satoshi-Medium',
  },
  summaryCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  eventInfo: {
    marginBottom: 20,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
    fontFamily: 'Satoshi-Medium',
  },
  eventDate: {
    fontSize: 15,
    color: '#4A5568',
    marginBottom: 4,
    fontFamily: 'Satoshi-Medium',
  },
  eventVenue: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Satoshi-Regular',
  },
  ticketBreakdown: {
    marginBottom: 20,
  },
  ticketRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  ticketLabel: {
    fontSize: 15,
    color: '#4A5568',
    fontFamily: 'Satoshi-Medium',
  },
  ticketPrice: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
    fontFamily: 'Satoshi-Medium',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 16,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: 'Satoshi-Bold',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#00B1DE',
    fontFamily: 'Satoshi-Bold',
  },
  paymentMethodContainer: {
    marginBottom: 20,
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
  paymentIcon: {
    width: 20,
    height: 18,
    marginRight: 6,
  },
  paymentHeader: {
    padding: 14,
    marginTop: 8,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  paymentTitle: {
    paddingLeft: 6,
    fontSize: 15,
    fontFamily: 'Satoshi-Medium',
  },
  cardLogo: {
    width: 30,
    height: 20,
    marginLeft: 10,
  },
  cardInputContainer: {
    padding: 12,
    marginVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  label: {
    fontSize: 13,
    color: '#333',
    marginBottom: 6,
    fontFamily: 'Satoshi-Medium',
  },
  cardInputField: {
    height: 45,
    marginVertical: 8,
    borderRadius: 8,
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
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  termsText: {
    marginLeft: 8,
    fontSize: 13,
    color: '#7E7E7E',
    fontFamily: 'Inter_24pt-Regular',
    flex: 1,
  },
  linkText: {
    color: '#029DDD',
    cursor: 'pointer',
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
  disabledButton: {
    backgroundColor: '#ccc',
    opacity: 0.7,
  },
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
