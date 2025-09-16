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
  ImageBackground,
  Alert,
  Modal,
  Dimensions,
} from 'react-native';
import Calendar from '../../assets/Booking/calendar.svg';
import Back from '../../assets/Booking/Back.svg';
import { useNavigation } from '@react-navigation/native';
import { API_URL } from '../../configs/config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BackHeader from '../../component/BackHeader';

const { width, height } = Dimensions.get('window');

const BookingSummary = ({
  formattedBookings,
  selectedTimeSlots,
  facility_unit,
  facility,
}) => {
  // Group bookings by court
  const groupedByCourt = formattedBookings.reduce((acc, booking, index) => {
    const courtKey = `${facility_unit} ${booking.courtNumber}`;
    if (!acc[courtKey]) {
      acc[courtKey] = [];
    }
    acc[courtKey].push({
      ...booking,
      price: selectedTimeSlots[index]?.price || 0,
    });
    return acc;
  }, {});

  const totalHours = formattedBookings.length;
  const totalCost = selectedTimeSlots.reduce(
    (sum, slot) => sum + slot.price,
    0,
  );

  return (
    <View style={[styles.bookingSummaryContainer]}>
      {/* Main Title and Subtitle */}
      <View style={styles.titleSection}>
        <Text style={styles.mainTitle} numberOfLines={2}>
          Review Your
          {'\n'}Booking
        </Text>
        <Text style={styles.subtitle}>Make sure your booking is correct</Text>
      </View>

      {/* Facility Summary Card */}
      <View style={styles.facilitySummaryCard}>
        <View style={styles.facilityInfo}>
          <Text style={styles.facilityName}>
            {facility?.name || 'Badminton Court'}
          </Text>
          <View style={styles.facilityDetails}>
            <Text style={styles.facilityDetailText}>{totalHours} Hours</Text>
            <Text style={styles.facilityDetailSeparator}>|</Text>
            <Text style={styles.facilityDetailText}>Jan 10, 2025</Text>
          </View>
        </View>
        <Image
          source={
            facility?.image || require('../../assets/Booking/badminton.png')
          }
          style={styles.facilityThumbnail}
          resizeMode="cover"
        />
      </View>

      {/* Court Details */}
      {Object.entries(groupedByCourt).map(([courtName, bookings]) => (
        <View key={courtName} style={styles.courtDetailCard}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 8,
            }}
          >
            <Text style={styles.courtDetailTitle}>
              {facility?.name || 'Badminton Court'} -{' '}
            </Text>
            <Text style={styles.courtDetailTitle}>{courtName}</Text>
          </View>

          {/* Slots row */}
          {/* <View style={[styles.timePeriodRow, bookings.length > 0 && styles.rowDivider]}>
            <Text style={styles.timePeriodLabel}>Slots</Text>
            <Text style={styles.timeSlotText}>
              {`${bookings.length} ${bookings.length > 1 ? 'Slots' : 'Slot'}`}
            </Text>
          </View> */}

          {/* Time rows with dividers between multiple slots */}
          {bookings.map((booking, index) => (
            <View
              key={index}
              style={[
                styles.timePeriodRow,
                index !== bookings.length - 1 && styles.rowDivider,
              ]}
            >
              <Text style={styles.timePeriodLabel}>Time Period</Text>
              <Text style={styles.timeSlotText}>
                {`${booking.startTime} - ${booking.endTime}`}
              </Text>
            </View>
          ))}
        </View>
      ))}

      {/* Total Section */}
      <View style={styles.totalSectionCard}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Hours Book</Text>
          <Text style={styles.totalValue}>{totalHours} Hours</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Cost</Text>
          <Text style={styles.totalCost}>${totalCost.toFixed(0)}</Text>
        </View>
      </View>
    </View>
  );
};

const PaymentDetailPage = ({ route }) => {
  const navigation = useNavigation();
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const {
    facility,
    startTime,
    endTime,
    selectedTimeSlots,
    priceSummary,
    date,
    numberOfSlots,
    formattedBookings,
    facility_unit,
  } = route.params;

  const makeFreeBooking = async ({
    facilityId,
    startTime,
    endTime,
    date,
    numberOfSlots = 1,
    formattedBookings,
  }) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        console.warn('No token found');
        return;
      }
      const response = await fetch(`${API_URL}/api/payment/freebooking`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          facility_id: facilityId,
          date: new Date(date).toISOString(),
          slot: numberOfSlots,
          formattedBookings: JSON.stringify(formattedBookings),
        }),
      });

      if (!response.ok) {
        throw new Error('Free booking failed');
      }

      const data = await response.json();

      if (data.success) {
        // console.log('Free booking response:', data);
        // Alert.alert('Booking Confirmed', data.message, [
        //   {
        //     text: 'OK',
        //     onPress: () => navigation.navigate('FacilitySelection'),
        //   },
        // ]);
      }
    } catch (error) {
      console.log('error', error);
      // console.error('Error making free booking:', error);
      Alert.alert(
        'Booking Failed',
        'An error occurred during free booking.' + error,
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <BackHeader label="Summary" onPress={() => navigation.goBack()} />
      </View>
      <View style={styles.mainContainer}>
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contentContainer}
          nestedScrollEnabled={true}
        >
          {/* Booking Summary Container */}
          <BookingSummary
            formattedBookings={formattedBookings}
            selectedTimeSlots={selectedTimeSlots}
            facility_unit={facility_unit}
            facility={facility}
          />
        </ScrollView>

        {/* Continue Button */}
        <TouchableOpacity
          style={styles.continueButton}
          onPress={() => {
            if (priceSummary.totalAmount === 0) {
              setShowConfirmationModal(true);
              return;
            }
            navigation.navigate('Checkout', {
              facility: facility,
              startTime: startTime,
              endTime: endTime,
              priceSummary: priceSummary,
              date: date,
              numberOfSlots: selectedTimeSlots.length,
              formattedBookings,
            });
          }}
        >
          <Text style={styles.continueButtonText}>
            {priceSummary.totalAmount === 0
              ? 'Confirm Booking'
              : 'Proceed To Payment'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Beautiful Confirmation Modal for Free Bookings */}
      <Modal
        visible={showConfirmationModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowConfirmationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalIconContainer}>
                <Text style={styles.modalIcon}>🎾</Text>
              </View>
              <Text style={styles.modalTitle}>Confirm Free Booking</Text>
              <Text style={styles.modalSubtitle}>
                You're about to confirm your free booking
              </Text>
            </View>

            {/* Modal Content */}
            <View style={styles.modalContent}>
              <View style={styles.bookingDetailsContainer}>
                <View style={styles.bookingDetailRow}>
                  <View style={styles.detailTextContainer}>
                    <Text style={styles.detailLabel}>Facility</Text>
                    <Text style={styles.detailValue}>
                      {facility?.name || 'Selected Facility'}
                    </Text>
                  </View>
                </View>

                <View style={styles.bookingDetailRow}>
                  <View style={styles.detailTextContainer}>
                    <Text style={styles.detailLabel}>Date</Text>
                    <Text style={styles.detailValue}>{date}</Text>
                  </View>
                </View>

                <View style={styles.bookingDetailRow}>
                  <View style={styles.detailTextContainer}>
                    <Text style={styles.detailLabel}>Time Slots</Text>
                    <Text style={styles.detailValue}>
                      {numberOfSlots} slot(s)
                    </Text>
                  </View>
                </View>

                <View style={styles.bookingDetailRow}>
                  <View style={styles.detailTextContainer}>
                    <Text style={styles.detailLabel}>Total Amount</Text>
                    <Text style={[styles.detailValue, styles.freeAmount]}>
                      FREE
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.confirmationMessage}>
                <Text style={styles.confirmationText}>
                  This booking will be confirmed immediately without any payment
                  required.
                </Text>
              </View>
            </View>

            {/* Modal Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowConfirmationModal(false)}
                disabled={isProcessing}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.confirmButton,
                  isProcessing && styles.disabledButton,
                ]}
                onPress={async () => {
                  setIsProcessing(true);
                  try {
                    await makeFreeBooking({
                      facilityId: facility?.id,
                      startTime,
                      endTime,
                      date,
                      numberOfSlots,
                      formattedBookings,
                    });
                    setShowConfirmationModal(false);
                    setShowSuccessModal(true);

                    // Auto-hide success modal after 5 seconds
                    setTimeout(() => {
                      setShowSuccessModal(false);
                      navigation.navigate('MainApp');
                    }, 5000);
                  } catch (error) {
                    console.log('Error in confirmation:', error);
                  } finally {
                    setIsProcessing(false);
                  }
                }}
                disabled={isProcessing}
              >
                <Text style={styles.confirmButtonText}>
                  {isProcessing ? 'Confirming...' : 'Confirm'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Success Modal for Confirmed Free Bookings */}
      <Modal
        visible={showSuccessModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {/* Success Header */}
            <View style={styles.successHeader}>
              <View style={styles.successIconContainer}>
                <Text style={styles.successIcon}>✅</Text>
              </View>
              <Text style={styles.successTitle}>Booking Confirmed!</Text>
              <Text style={styles.successSubtitle}>
                Your free booking has been successfully confirmed
              </Text>
            </View>

            {/* Success Content */}
            <View style={styles.successContent}>
              <View style={styles.successMessageContainer}>
                <Text style={styles.successMessage}>
                  🎉 Thank you for your booking! You can now enjoy your facility
                  reservation.
                </Text>
              </View>

              <View style={styles.bookingSummaryContainer}>
                <Text style={styles.summaryTitle}>Booking Summary:</Text>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Facility:</Text>
                  <Text style={styles.summaryValue}>
                    {facility?.name || 'Selected Facility'}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Date:</Text>
                  <Text style={styles.summaryValue}>{date}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Slots:</Text>
                  <Text style={styles.summaryValue}>
                    {numberOfSlots} slot(s)
                  </Text>
                </View>
              </View>
            </View>

            {/* Success Actions */}
            <View style={styles.successActions}>
              <TouchableOpacity
                style={styles.bookAgainButton}
                onPress={() => {
                  setShowSuccessModal(false);
                  navigation.navigate('MainApp');
                }}
              >
                <Text style={styles.bookAgainButtonText}>Book Again</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.goBackButton}
                onPress={() => {
                  setShowSuccessModal(false);
                  navigation.navigate('MainApp');
                }}
              >
                <Text style={styles.goBackButtonText}>Go Back</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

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
    backgroundColor: 'white',
  },
  contentContainer: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  courtInfoCard: {
    flexDirection: 'column',
    // alignItems: 'start',
    justifyContent: 'start',
    backgroundColor: 'white',
    marginBottom: 8,
  },
  courtImage: {
    width: '100%',
    height: 152,
    borderRadius: 8,
  },
  statusTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    marginTop: 12,
    borderRadius: 100,
  },
  title: {
    fontSize: 19,
    fontFamily: 'Satoshi-Bold',
    marginTop: 20,
    marginBottom: 17,
  },
  statusText: {
    fontSize: 12,
    fontFamily: 'Satoshi-Medium',
  },
  image: {
    width: '100%',
    height: 170,
    borderRadius: 10,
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
    color: '#FF9800',
    fontSize: 14,
    fontWeight: '500',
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
    // backgroundColor: 'blue',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 12,
  },
  timeLabel: {
    fontSize: 12,
    marginBottom: 8,
  },
  timeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectedTimeDisplay: {
    fontSize: 14,
    fontFamily: 'Satoshi-Bold',
  },
  timeDropdownContainer: {
    position: 'absolute',
    top: 80,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    zIndex: 999,
    maxHeight: 200,
    // shadowColor: '#000',
    // shadowOffset: {width: 0, height: 2},
    // shadowOpacity: 0.1,
    // shadowRadius: 4,
    // elevation: 5,
  },
  timeDropdownScroll: {
    maxHeight: 200,
  },
  timeOption: {
    padding: 12,
    // borderBottomWidth: 1,
    // borderBottomColor: '#f0f0f0',
  },
  timeSlotContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  selectedTimeOption: {
    // backgroundColor: '#f0f8ff',
  },
  timeText: {
    fontSize: 16,
  },
  selectedTimeText: {
    color: '#00A0E0',
    fontWeight: '600',
  },
  freeTag: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  freeText: {
    color: '#00CE26',
  },
  facilityName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    padding: 16,
  },
  summaryContainer: {
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    marginBottom: 20,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#333',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  totalRow: {
    marginTop: 8,
    borderBottomWidth: 0,
  },
  totalText: {
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    // marginVertical: 12,
  },
  slotSelectionContainer: {
    marginBottom: 2,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  slotCounterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  slotButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#00A0E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledSlotButton: {
    backgroundColor: '#ccc',
  },
  slotButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  disabledSlotButtonText: {
    color: '#999',
  },
  slotCountDisplay: {
    marginHorizontal: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    minWidth: 60,
    alignItems: 'center',
  },
  slotCountText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  limitText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    fontStyle: 'italic',
  },
  timeSlotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  timeSlotTimeText: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#333',
  },
  timeSlotPriceText: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#00A0E0',
  },
  courtInfoText: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333',
  },
  labelText: {
    fontSize: 16,
    color: '#737373',
    fontFamily: 'Inter_24pt-Regular',
  },
  valueText: {
    fontSize: 16,
    color: '#000',
    fontFamily: 'Inter_24pt-Medium',
  },
  facilityHeaderContainer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginTop: -20,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  facilityName: {
    fontSize: 18,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#333',
    marginBottom: 4,
  },
  bookingTitle: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666',
  },
  detailsContainer: {
    padding: 16,
  },
  infoSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  courtIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#00A0E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  courtIconText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'Inter_24pt-Medium',
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333',
  },
  timeSlotSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#333',
    marginBottom: 16,
  },
  timeSlotList: {
    gap: 12,
  },
  timeSlotItem: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
  },
  timeSlotInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333',
  },
  priceTag: {
    backgroundColor: '#E2F5FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  freeTag: {
    backgroundColor: '#E5FFE5',
  },
  priceText: {
    fontSize: 12,
    fontFamily: 'Inter_24pt-Medium',
    color: '#00A0E0',
  },
  freeText: {
    color: '#00CE26',
  },
  paymentSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  summaryContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#333',
  },
  totalAmount: {
    fontSize: 18,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#00A0E0',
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  continueButtonText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
  },
  ticketContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginHorizontal: 16,
    marginVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  ticketHeader: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  facilityImage: {
    width: '100%',
    height: 150,
  },
  facilityInfo: {
    padding: 16,
    backgroundColor: '#00A0E0',
  },
  facilityName: {
    fontSize: 20,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  bookingId: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#E2F5FF',
  },
  ticketDotsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    position: 'relative',
  },
  ticketDot: {
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#E0E0E0',
  },
  leftCircle: {
    position: 'absolute',
    left: -10,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F0F0F0',
  },
  rightCircle: {
    position: 'absolute',
    right: -10,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F0F0F0',
  },
  ticketContent: {
    padding: 16,
  },
  ticketSection: {
    marginBottom: 24,
  },
  ticketRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  ticketItem: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 12,
    borderRadius: 12,
    marginHorizontal: 6,
  },
  ticketLabel: {
    fontSize: 12,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666666',
    marginBottom: 4,
  },
  ticketValue: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333333',
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#333333',
    marginBottom: 12,
  },
  timeSlotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeSlotCard: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 12,
    width: '48%',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333333',
    marginBottom: 8,
  },
  priceTag: {
    backgroundColor: '#E2F5FF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  freeTag: {
    backgroundColor: '#E5FFE5',
  },
  priceText: {
    fontSize: 12,
    fontFamily: 'Inter_24pt-Medium',
    color: '#00A0E0',
  },
  freeText: {
    color: '#00CE26',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  summaryLabel: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666666',
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333333',
  },
  totalLabel: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#333333',
  },
  totalAmount: {
    fontSize: 18,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#00A0E0',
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  continueButtonText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
  },
  facilityNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgeContainer: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontFamily: 'Inter_24pt-Medium',
  },
  iconTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemIcon: {
    marginRight: 8,
    tintColor: '#00A0E0',
  },
  courtIconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#00A0E0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  sectionTitleIcon: {
    width: 4,
    height: 16,
    backgroundColor: '#00A0E0',
    borderRadius: 2,
    marginRight: 8,
  },
  qrCodeSection: {
    alignItems: 'center',
    marginTop: 16,
  },
  qrCodeContainer: {
    alignItems: 'center',
  },
  qrCode: {
    width: 100,
    height: 100,
    backgroundColor: '#F5F5F5',
    marginBottom: 8,
  },
  qrText: {
    fontSize: 12,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666666',
  },
  titleSection: {
    marginBottom: 24,
  },
  mainTitle: {
    fontSize: 32,
    lineHeight: 38,
    fontFamily: 'Inter_24pt-Bold',
    color: '#0F172A',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666666',
  },
  facilitySummaryCard: {
    // backgroundColor: '#f5f5f5',
    borderRadius: 12,
    // padding: 16,
    marginVertical: 16,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // borderWidth: 1,
    // borderColor: '#F0F0F0',
  },
  facilityInfo: {
    flex: 1,
  },
  facilityOverline: {
    fontSize: 12,
    color: '#98A2B3',
    fontFamily: 'Inter_24pt-Medium',
    marginBottom: 4,
  },
  facilityName: {
    fontSize: 20,
    fontFamily: 'Inter_24pt-Bold',
    color: '#333333',
    marginBottom: 0,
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
    width: 100,
    height: 60,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  courtDetailCard: {
    backgroundColor: '#fcfdfd',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
    borderColor: '#F0F0F0',
  },
  courtDetailTitle: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-Bold',
    color: '#333333',
    // marginLeft: 12,
  },
  timePeriodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  timePeriodLabel: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666666',
  },
  timeSlotText: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333333',
  },
  totalSectionCard: {
    backgroundColor: '#fcfdfd',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: '#EAEAEA',
    paddingBottom: 8,
    marginBottom: 8,
  },
  dateGroup: {
    marginBottom: 10,

    // paddingBottom: 16,
  },
  dateHeader: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#666',
    backgroundColor: '#F5F5F5',
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  bookingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bookingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeText: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#333',
  },
  courtBadge: {
    backgroundColor: '#E8E8E8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  courtBadgeText: {
    fontSize: 12,
    fontFamily: 'Inter_24pt-Medium',
    color: '#666',
  },
  bookingPrice: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#00A0E0',
  },
  subtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  subtotalLabel: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666',
  },
  subtotalAmount: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#00A0E0',
  },
  totalSection: {
    paddingTop: 0,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalLabel: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666666',
  },
  totalValue: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333333',
  },
  totalCost: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333333',
  },
  grandTotalLabel: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#333',
  },
  grandTotalAmount: {
    fontSize: 18,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#00A0E0',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: 20,
    width: '80%',
    maxWidth: 400,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10,
  },
  modalHeader: {
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E0F7FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalIcon: {
    fontSize: 30,
  },
  modalTitle: {
    fontSize: 22,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#333',
    marginBottom: 5,
  },
  modalSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666',
    textAlign: 'center',
  },
  modalContent: {
    padding: 20,
  },
  bookingDetailsContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
  },
  bookingDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  detailIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E0F7FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  detailIcon: {
    fontSize: 20,
  },
  detailTextContainer: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333',
  },
  confirmationMessage: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  confirmationText: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666',
    textAlign: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  cancelButton: {
    backgroundColor: '#E0E0E0',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 25,
    width: '45%',
  },
  cancelButtonText: {
    color: '#333',
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
    textAlign: 'center',
  },
  confirmButton: {
    backgroundColor: '#00A0E0',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 25,
    width: '45%',
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
    textAlign: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  freeAmount: {
    color: '#00CE26',
  },
  successHeader: {
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  successIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E0F7FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  successIcon: {
    fontSize: 30,
  },
  successTitle: {
    fontSize: 22,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#333',
    marginBottom: 5,
  },
  successSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666',
    textAlign: 'center',
  },
  successContent: {
    padding: 20,
  },
  successMessageContainer: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  successMessage: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666',
    textAlign: 'center',
  },
  successActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  bookAgainButton: {
    backgroundColor: '#00A0E0',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 25,
    width: '45%',
  },
  bookAgainButtonText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
    textAlign: 'center',
  },
  goBackButton: {
    backgroundColor: '#E0E0E0',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 25,
    width: '45%',
  },
  goBackButtonText: {
    color: '#333',
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
    textAlign: 'center',
  },
  bookingSummaryContainer: {
    borderRadius: 12,
    padding: 4,
  },
  summaryTitle: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#333',
    marginBottom: 12,
    textAlign: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333',
  },
});

export default PaymentDetailPage;
