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
  TextInput,
} from 'react-native';
import Back from '../../assets/Booking/Back.svg';
import { CardField, useStripe } from '@stripe/stripe-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import CheckBox from '@react-native-community/checkbox';
import { API_URL } from '../../configs/config';

import BackHeader from '../../component/BackHeader';

export default function CheckoutScreen() {
  const navigation = useNavigation();
  const { confirmPayment } = useStripe();
  const [cardDetails, setCardDetails] = useState({});
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card'); // 'card' or 'cash'
  const route = useRoute();
  const {
    facility = {},
    startTime = '',
    endTime = '',
    priceSummary,
    date = '',
    numberOfSlots = 1,
    formattedBookings,
  } = route.params;

  const convertTo24Hour = time12h => {
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');

    if (hours === '12') {
      hours = '00';
    }

    if (modifier.toLowerCase() === 'pm') {
      hours = String(parseInt(hours, 10) + 12);
    }

    console.log('hours', hours);
    console.log('minutes', minutes);

    return `${hours.padStart(2, '0')}:${minutes}`;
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
        try {
          // Validate required fields for cash payment
          if (!facility?.id) {
            throw new Error('Facility ID is missing');
          }
          if (!date) {
            throw new Error('Booking date is missing');
          }
          if (!formattedBookings) {
            throw new Error('Booking details are missing');
          }
          if (!numberOfSlots) {
            throw new Error('Number of slots is missing');
          }
          if (!priceSummary?.totalAmount) {
            throw new Error('Payment amount is missing');
          }

          // Check API URL configuration
          if (!API_URL) {
            throw new Error('API URL is not configured');
          }

          console.log('Cash payment request data:', {
            amount: Math.round(priceSummary.totalAmount),
            facility_id: facility.id,
            formattedBookings: JSON.stringify(formattedBookings),
            date: date,
            slot: numberOfSlots,
            apiUrl: API_URL,
          });

          const cashResponse = await fetch(
            `${API_URL}/api/payment/cashPayment`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                amount: Math.round(priceSummary.totalAmount),
                facility_id: facility.id,
                formattedBookings: JSON.stringify(formattedBookings),
                date: date,
                slot: numberOfSlots,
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
              errorData.message ||
                `Cash payment failed: ${cashResponse.status}`,
            );
          }

          const cashPaymentData = await cashResponse.json();
          console.log('Cash payment created successfully:', cashPaymentData);

          // Navigate to success screen with cash payment details
          navigation.replace('PaymentCompleted', {
            amount: priceSummary.totalAmount,
            currency: 'SGD',
            paymentMethod: 'cash',
            orderId: cashPaymentData.booking?.orderId || 'Unknown',
            status: 'pending',
            paymentStatus: 'not completed',
          });
          return;
        } catch (cashError) {
          console.error('Cash payment error:', cashError);
          Alert.alert(
            'Cash Payment Error',
            cashError.message ||
              'Failed to create cash payment. Please try again.',
          );
          setLoading(false);
          return;
        }
      }

      // Handle card payment (existing logic)
      const response = await fetch(
        `${API_URL}/api/payment/create-payment-intent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            amount: Math.round(priceSummary.totalAmount),
            currency: 'SGD',
            facility_id: facility.id,
            formattedBookings: JSON.stringify(formattedBookings),
            date: date,
            email: parsedData[0]?.email,
            slot: numberOfSlots,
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
          `${API_URL}/api/payment/status?orderId=${paymentIntent.id}`,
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
          console.log('payment:::', payment);

          if (payment.status === 'completed') {
            navigation.replace('PaymentCompleted', {
              amount: payment?.amount || priceSummary.totalAmount,
              currency: payment?.currency || 'SGD',
            });
          } else {
            navigation.replace('PaymentFailed', {
              reason: 'Payment verification failed',
              amount: payment?.amount || priceSummary.totalAmount,
              currency: payment?.currency || 'SGD',
            });
          }
        } else {
          navigation.replace('PaymentFailed', {
            reason: 'Could not verify payment status',
            amount: priceSummary.totalAmount,
            currency: 'SGD',
          });
        }
      } else {
        navigation.replace('PaymentFailed', {
          reason: `Unexpected status: ${paymentIntent?.status}`,
          amount: payment?.amount || priceSummary.totalAmount,
          currency: payment?.currency || 'SGD',
        });
      }
    } catch (err) {
      // console.error('Payment error', err);
      Alert.alert('Error', 'Something went wrong with the payment');
      navigation.replace('PaymentFailed', {
        reason: 'Something went wrong',
        amount: priceSummary.totalAmount,
        currency: 'SGD',
      });
    } finally {
      setLoading(false);
    }
  };

  const renderPaymentMethodOption = (method, title, icon, description) => (
    <TouchableOpacity
      style={[
        styles.paymentMethodOption,
        paymentMethod === method && styles.selectedPaymentMethod,
      ]}
      onPress={() => setPaymentMethod(method)}
    >
      <View style={styles.paymentMethodHeader}>
        <View style={styles.radioButtonContainer}>
          <View
            style={[
              styles.radioButton,
              paymentMethod === method && styles.radioButtonSelected,
            ]}
          >
            {paymentMethod === method && (
              <View style={styles.radioButtonInner} />
            )}
          </View>
        </View>
        <View style={styles.paymentMethodLeft}>
          <Image source={icon} style={styles.paymentMethodIcon} />
          <View style={styles.paymentMethodInfo}>
            <Text style={styles.paymentMethodTitle}>{title}</Text>
            <Text style={styles.paymentMethodDescription}>{description}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderCashPaymentMessage = () => {
    if (paymentMethod !== 'cash') return null;

    return (
      <View style={styles.cashMessageContainer}>
        <View style={styles.cashMessageHeader}>
          <Image
            source={require('../../assets/Booking/erw.png')}
            style={styles.cashMessageIcon}
          />
          <Text style={styles.cashMessageTitle}>Cash Payment Instructions</Text>
        </View>
        <View style={styles.cashMessageContent}>
          <Text style={styles.cashMessageText}>
            Please pay{' '}
            <Text style={styles.cashAmount}>
              SGD {priceSummary.totalAmount}
            </Text>{' '}
            in cash at the counter.
          </Text>
          <View style={styles.cashWarningContainer}>
            <View style={styles.cashWarningIcon}>
              <Text style={styles.cashWarningText}>⚠️</Text>
            </View>
            <Text style={styles.cashWarningMessage}>
              Your slot will be dropped if payment is not completed within 3
              hours
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <BackHeader
          label="Choose Payment"
          onPress={() => navigation.goBack()}
        />
      </View>
      {/* -------------- */}
      <View style={styles.mainContainer}>
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainer}
        >
          {/* Summary Section */}
          <View style={styles.summarySection}>
            <Text style={styles.summaryTitle}>Summary</Text>
            <View style={styles.facilitySummaryCard}>
              <View style={styles.facilityInfo}>
                <Text style={styles.facilityName}>
                  {facility?.name || 'Badminton Court'}
                </Text>
                <View style={styles.facilityDetails}>
                  <Text style={styles.facilityDetailText}>
                    {numberOfSlots} Hours
                  </Text>
                  <Text style={styles.facilityDetailSeparator}>|</Text>
                  <Text style={styles.facilityDetailText}>{date}</Text>
                </View>
              </View>
              <Image
                source={
                  facility?.image ||
                  require('../../assets/Booking/badminton.png')
                }
                style={styles.facilityThumbnail}
                resizeMode="cover"
              />
            </View>
            <View style={styles.totalCostRow}>
              <Text style={styles.totalCostLabel}>Total Cost</Text>
              <Text style={styles.totalCostAmount}>
                ${priceSummary?.totalAmount || 2000}
              </Text>
            </View>
          </View>

          {/* Payment Method Selection */}
          <View style={styles.paymentMethodSection}>
            <Text style={styles.paymentMethodTitle}>Select payment method</Text>

            {/* Card Payment Option */}
            <TouchableOpacity
              style={[
                styles.paymentMethodCard,
                paymentMethod === 'card' && styles.selectedPaymentMethodCard,
              ]}
              onPress={() => setPaymentMethod('card')}
            >
              <View style={styles.paymentMethodHeader}>
                <View style={styles.cardPaymentHeaderRow}>
                  <View style={styles.paymentMethodLeft}>
                    <View style={styles.cardIconContainer}>
                      <Text style={styles.cardIcon}>💳</Text>
                    </View>
                    <Text style={styles.paymentMethodName}>Card Payment</Text>
                  </View>
                  <View style={styles.paymentMethodRight}>
                    <View style={styles.cardLogosRow}>
                      <Image
                        source={require('../../assets/Booking/masterCard.png')}
                        style={styles.cardLogoSmall}
                      />
                      <Image
                        source={require('../../assets/Booking/visa.png')}
                        style={styles.cardLogoSmall}
                      />
                    </View>
                    <View
                      style={[
                        styles.radioButton,
                        paymentMethod === 'card' && styles.radioButtonSelected,
                      ]}
                    >
                      {paymentMethod === 'card' && (
                        <View style={styles.radioButtonInner} />
                      )}
                      {/* {paymentMethod === 'card' && (
                        <View style={styles.checkmarkContainer}>
                          <Text style={styles.checkmark}>✓</Text>
                        </View>

                      )} */}
                    </View>
                  </View>
                </View>
              </View>

              {/* Card Form - Only show when card is selected */}
              {paymentMethod === 'card' && (
                <View style={styles.cardFormContainer}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Name Card</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="ex John Doe"
                      placeholderTextColor="#9CA3AF"
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Card Number</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="1234 1234 1234 1234"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="numeric"
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Exp Date</Text>
                    <TextInput
                      style={styles.textInput}
                      placeholder="MM/YY"
                      placeholderTextColor="#9CA3AF"
                      keyboardType="numeric"
                    />
                  </View>
                </View>
              )}
            </TouchableOpacity>

            {/* Cash Payment Option */}
            <TouchableOpacity
              style={[
                styles.paymentMethodCard,
                paymentMethod === 'cash' && styles.selectedPaymentMethodCard,
              ]}
              onPress={() => setPaymentMethod('cash')}
            >
              <View style={styles.paymentMethodHeader}>
                <View style={styles.paymentMethodLeft}>
                  <View style={styles.cashIconContainer}>
                    <Text style={styles.cashIcon}>$</Text>
                  </View>
                  <Text style={styles.paymentMethodName}>Cash Payment</Text>
                </View>
                <View style={styles.radioButtonContainer}>
                  <View
                    style={[
                      styles.radioButton,
                      paymentMethod === 'cash' && styles.radioButtonSelected,
                    ]}
                  >
                    {paymentMethod === 'cash' && (
                      <View style={styles.radioButtonInner} />
                    )}
                  </View>
                </View>
              </View>

              {/* Cash Payment Details - Only show when cash is selected */}
              {paymentMethod === 'cash' && (
                <View style={styles.cashPaymentDetailsContainer}>
                  <Text style={styles.cashPaymentTitle}>Cash Payment</Text>
                  <Text style={styles.cashPaymentDescription}>
                    You have selected cash payment. Please pay the amount of{' '}
                    <Text style={styles.cashAmountText}>
                      SGD {priceSummary?.totalAmount || 6}
                    </Text>{' '}
                    at the facility when you arrive
                  </Text>

                  <View style={styles.cashPaymentInfoRows}>
                    <View style={styles.cashInfoRow}>
                      <Text style={styles.cashInfoLabel}>Payment Status</Text>
                      <View style={styles.pendingStatusContainer}>
                        <Text style={styles.pendingStatusText}>Pending</Text>
                      </View>
                    </View>

                    <View style={styles.cashInfoRow}>
                      <Text style={styles.cashInfoLabel}>Amount</Text>
                      <Text style={styles.cashInfoValue}>
                        SGD {priceSummary?.totalAmount || 6}
                      </Text>
                    </View>

                    <View style={styles.cashInfoRow}>
                      <Text style={styles.cashInfoLabel}>Facility</Text>
                      <Text style={styles.cashInfoValue}>
                        {facility?.name || 'Badminton'}
                      </Text>
                    </View>

                    <View style={styles.cashInfoRow}>
                      <Text style={styles.cashInfoLabel}>Date</Text>
                      <Text style={styles.cashInfoValue}>
                        {date || '2025/08/19'}
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Terms */}
          <View style={styles.termsContainer}>
            <CheckBox
              value={agree}
              onValueChange={setAgree}
              tintColors={{ true: '#019ddd', false: '#ccc' }}
              style={styles.checkbox}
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
            {loading ? 'Processing...' : 'Payment Done'}
          </Text>
        </TouchableOpacity>
      </View>
      {/* ------------------ */}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingTop: 10,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    paddingBottom: 10,
  },
  mainContainer: {
    flex: 1,
    position: 'relative',
  },
  content: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  contentContainer: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  // Summary Section
  summarySection: {
    marginBottom: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    padding: 16,
  },
  summaryTitle: {
    fontSize: 18,
    fontFamily: 'Inter_24pt-Bold',
    color: '#333333',
    marginBottom: 16,
  },
  facilitySummaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  facilityInfo: {
    flex: 1,
  },
  facilityName: {
    fontSize: 18,
    fontFamily: 'Inter_24pt-Bold',
    color: '#333333',
    marginBottom: 4,
  },
  facilityDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  facilityDetailText: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666666',
  },
  facilityDetailSeparator: {
    fontSize: 14,
    color: '#cdcfd2',
    marginHorizontal: 8,
  },
  facilityThumbnail: {
    width: 80,
    height: 60,
    borderRadius: 8,
  },
  totalCostRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  totalCostLabel: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666666',
  },
  totalCostAmount: {
    fontSize: 18,
    fontFamily: 'Inter_24pt-Bold',
    color: '#333333',
  },
  // Payment Method Section
  paymentMethodSection: {
    marginBottom: 24,
  },
  paymentMethodTitle: {
    fontSize: 18,
    fontFamily: 'Inter_24pt-Bold',
    color: '#333333',
    marginBottom: 16,
  },
  paymentMethodCard: {
    marginTop: 16,
    backgroundColor: '#fcfdfd',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    // marginBottom: 12,
    overflow: 'hidden',
    padding: 10,
  },
  selectedPaymentMethodCard: {
    borderColor: '#019ddd',
    borderWidth: 1,
  },
  paymentMethodHeader: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  paymentMethodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentMethodRight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 4,
    // flex: 1,
  },
  cardPaymentHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flex: 1,
  },
  cardIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardIcon: {
    fontSize: 20,
  },
  cashIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cashIcon: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  paymentMethodInfo: {
    flex: 1,
  },
  paymentMethodName: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333333',
    marginBottom: 4,
  },
  cardLogosRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardLogoSmall: {
    width: 32,
    height: 20,
    marginRight: 8,
    resizeMode: 'contain',
  },
  checkmarkContainer: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#019ddd',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  radioButtonContainer: {
    alignItems: 'center',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  radioButtonSelected: {
    borderColor: '#019ddd',
  },
  radioButtonInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#019ddd',
  },
  // Card Form
  cardFormContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: 'Inter_24pt-Regular',
    backgroundColor: '#FFFFFF',
  },
  // Cash Payment Details
  cashPaymentDetailsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  cashPaymentTitle: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-Bold',
    color: '#333333',
    marginBottom: 8,
  },
  cashPaymentDescription: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666666',
    lineHeight: 20,
    marginBottom: 16,
  },
  cashAmountText: {
    fontFamily: 'Inter_24pt-Bold',
    color: '#333333',
  },
  cashPaymentInfoRows: {
    marginTop: 8,
  },
  cashInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cashInfoLabel: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666666',
  },
  cashInfoValue: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333333',
  },
  pendingStatusContainer: {
    backgroundColor: '#FEF3E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  pendingStatusText: {
    fontSize: 12,
    fontFamily: 'Inter_24pt-Medium',
    color: '#F59E0B',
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
    backgroundColor: '#019ddd',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 25,
    marginBottom: 30,
  },
  continueButtonText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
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
    marginTop: 16,
    marginBottom: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    marginRight: 8,
  },
  termsText: {
    fontSize: 14,
    color: '#666666',
    fontFamily: 'Inter_24pt-Regular',
    flex: 1,
  },
  linkText: {
    color: '#019ddd',
    textDecorationLine: 'underline',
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
});
