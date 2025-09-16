import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

const EventBookingScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { eventData } = route.params;

  // Check if event is in the past
  const isEventPast = new Date(eventData.date) < new Date();

  // Redirect if event is in the past
  useEffect(() => {
    if (isEventPast) {
      Alert.alert(
        'Event Ended',
        'This event has already ended and cannot be booked.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    }
  }, [isEventPast, navigation]);

  const [memberQuantity, setMemberQuantity] = useState(0);
  const [guestQuantity, setGuestQuantity] = useState(0);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    calculateTotal();
  }, [memberQuantity, guestQuantity]);

  const calculateTotal = () => {
    const memberTotal = memberQuantity * eventData.member_price;
    const guestTotal = guestQuantity * eventData.guest_price;
    setTotalPrice(memberTotal + guestTotal);
  };

  const incrementMember = () => {
    const availableSpots = eventData.capacity - eventData.registrations;
    const currentTotal = memberQuantity + guestQuantity;
    
    if (currentTotal < availableSpots) {
      setMemberQuantity(prev => prev + 1);
    } else {
      Alert.alert('No Spots Available', 'You have reached the maximum available spots for this event.');
    }
  };

  const decrementMember = () => {
    if (memberQuantity > 0) {
      setMemberQuantity(prev => prev - 1);
    }
  };

  const incrementGuest = () => {
    const availableSpots = eventData.capacity - eventData.registrations;
    const currentTotal = memberQuantity + guestQuantity;
    
    if (currentTotal < availableSpots) {
      setGuestQuantity(prev => prev + 1);
    } else {
      Alert.alert('No Spots Available', 'You have reached the maximum available spots for this event.');
    }
  };

  const decrementGuest = () => {
    if (guestQuantity > 0) {
      setGuestQuantity(prev => prev - 1);
    }
  };

  const handleCheckout = () => {
    if (memberQuantity === 0 && guestQuantity === 0) {
      Alert.alert('No Tickets Selected', 'Please select at least one ticket to proceed.');
      return;
    }
    
    // Navigate to checkout/payment screen
    navigation.navigate('EventCheckout', {
      eventData,
      memberQuantity,
      guestQuantity,
      totalPrice,
    });
  };

  const getEventImage = () => {
    if (eventData.featured_image) {
      return { uri: 'https://api.cbcmemberships.sg' + "/uploads/banners/" + eventData.featured_image };
    }
    return require('../assets/appLogo.png');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getPriceDisplay = (price) => {
    if (price === 0) {
      return 'Free';
    }
    return `$${price}`;
  };

  const availableSpots = eventData.capacity - eventData.registrations;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isEventPast ? 'Event Ended' : 'Book Event'}
          </Text>
          <View style={styles.placeholder} />
        </View>

        {/* Event Summary */}
        <View style={styles.eventSummary}>
          <Image source={getEventImage()} style={styles.eventImage} />
          <View style={styles.eventInfo}>
            <Text style={styles.eventTitle}>{eventData.title}</Text>
            <Text style={styles.eventDate}>{formatDate(eventData.date)}</Text>
            <Text style={styles.eventVenue}>{eventData.venue}</Text>
            
            {/* Past Event Message */}
            {isEventPast && (
              <View style={styles.pastEventMessage}>
                <Text style={styles.pastEventMessageText}>
                  This event has already ended and cannot be booked.
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Ticket Selection */}
        <View style={styles.ticketSection}>
          <Text style={styles.sectionTitle}>Select Tickets</Text>
          
          {/* Member Tickets */}
          <View style={styles.ticketCard}>
            <View style={styles.ticketHeader}>
              <View style={styles.ticketType}>
                 
                <View>
                  <Text style={styles.ticketLabel}>Member Tickets</Text>
                  <Text style={styles.ticketPrice}>
                    {getPriceDisplay(eventData.member_price)} each
                  </Text>
                </View>
              </View>
              <View style={styles.quantityControls}>
                <TouchableOpacity
                  style={[styles.quantityButton, (memberQuantity === 0 || isEventPast) && styles.quantityButtonDisabled]}
                  onPress={decrementMember}
                  disabled={memberQuantity === 0 || isEventPast}
                >
                  <Text style={styles.quantityButtonText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.quantityText}>{memberQuantity}</Text>
                <TouchableOpacity
                  style={[styles.quantityButton, ((memberQuantity + guestQuantity) >= availableSpots || isEventPast) && styles.quantityButtonDisabled]}
                  onPress={incrementMember}
                  disabled={(memberQuantity + guestQuantity) >= availableSpots || isEventPast}
                >
                  <Text style={styles.quantityButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
            {memberQuantity > 0 && (
              <View style={styles.ticketSubtotal}>
                <Text style={styles.subtotalLabel}>Subtotal:</Text>
                <Text style={styles.subtotalValue}>
                  ${(memberQuantity * eventData.member_price).toFixed(2)}
                </Text>
              </View>
            )}
          </View>

          {/* Guest Tickets */}
          <View style={styles.ticketCard}>
            <View style={styles.ticketHeader}>
              <View style={styles.ticketType}>
                 
                <View>
                  <Text style={styles.ticketLabel}>Guest Tickets</Text>
                  <Text style={styles.ticketPrice}>
                    {getPriceDisplay(eventData.guest_price)} each
                  </Text>
                </View>
              </View>
              <View style={styles.quantityControls}>
                <TouchableOpacity
                  style={[styles.quantityButton, (guestQuantity === 0 || isEventPast) && styles.quantityButtonDisabled]}
                  onPress={decrementGuest}
                  disabled={guestQuantity === 0 || isEventPast}
                >
                  <Text style={styles.quantityButtonText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.quantityText}>{guestQuantity}</Text>
                <TouchableOpacity
                  style={[styles.quantityButton, ((memberQuantity + guestQuantity) >= availableSpots || isEventPast) && styles.quantityButtonDisabled]}
                  onPress={incrementGuest}
                  disabled={(memberQuantity + guestQuantity) >= availableSpots || isEventPast}
                >
                  <Text style={styles.quantityButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
            {guestQuantity > 0 && (
              <View style={styles.ticketSubtotal}>
                <Text style={styles.subtotalLabel}>Subtotal:</Text>
                <Text style={styles.subtotalValue}>
                  ${(guestQuantity * eventData.guest_price).toFixed(2)}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Order Summary */}
        <View style={styles.orderSummary}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Member Tickets ({memberQuantity})</Text>
              <Text style={styles.summaryValue}>
                ${(memberQuantity * eventData.member_price).toFixed(2)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Guest Tickets ({guestQuantity})</Text>
              <Text style={styles.summaryValue}>
                ${(guestQuantity * eventData.guest_price).toFixed(2)}
              </Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>${totalPrice.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        {/* Terms */}
        <View style={styles.termsSection}>
          <Text style={styles.termsText}>
            By proceeding, you agree to our event terms and conditions. 
            All sales are final and non-refundable.
          </Text>
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.totalDisplay}>
          <Text style={styles.totalDisplayLabel}>Total Amount</Text>
          <Text style={styles.totalDisplayValue}>${totalPrice.toFixed(2)}</Text>
        </View>
        <TouchableOpacity
          style={[
            styles.checkoutButton,
            (memberQuantity === 0 && guestQuantity === 0) || isEventPast && styles.checkoutButtonDisabled
          ]}
          onPress={handleCheckout}
          disabled={(memberQuantity === 0 && guestQuantity === 0) || isEventPast}
        >
          <Text style={styles.checkoutButtonText}>
            {isEventPast ? 'Event Ended' : 'Proceed to Checkout'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContainer: {
    paddingBottom: 200,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  backButtonText: {
    fontSize: 20,
    color: '#4A5568',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    fontFamily: 'Satoshi-Medium',
  },
  placeholder: {
    width: 40,
  },
  eventSummary: {
    backgroundColor: '#fff',
    margin: 20,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  eventImage: {
    width: '100%',
    height: 160,
    resizeMode: 'cover',
  },
  eventInfo: {
    padding: 20,
  },
  eventTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
    fontFamily: 'Satoshi-Medium',
  },
  eventDate: {
    fontSize: 16,
    color: '#4A5568',
    marginBottom: 6,
    fontFamily: 'Satoshi-Medium',
  },
  eventVenue: {
    fontSize: 15,
    color: '#6B7280',
    marginBottom: 8,
    fontFamily: 'Satoshi-Regular',
  },
  availableSpots: {
    fontSize: 14,
    color: '#10B981',
    fontWeight: '600',
    fontFamily: 'Satoshi-Medium',
  },
  ticketSection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
    fontFamily: 'Satoshi-Medium',
  },
  ticketCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ticketType: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  ticketIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  ticketIconText: {
    fontSize: 18,
  },
  ticketLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
    fontFamily: 'Satoshi-Medium',
  },
  ticketPrice: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Satoshi-Regular',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  quantityButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#00B1DE',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#00B1DE',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  quantityButtonDisabled: {
    backgroundColor: '#E2E8F0',
    shadowOpacity: 0,
    elevation: 0,
  },
  quantityButtonText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '600',
    fontFamily: 'Satoshi-Medium',
  },
  quantityText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    minWidth: 30,
    textAlign: 'center',
    fontFamily: 'Satoshi-Medium',
  },
  ticketSubtotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  subtotalLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Satoshi-Medium',
  },
  subtotalValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    fontFamily: 'Satoshi-Medium',
  },
  orderSummary: {
    marginHorizontal: 20,
    marginBottom: 40,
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
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 15,
    color: '#4A5568',
    fontFamily: 'Satoshi-Medium',
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
    fontFamily: 'Satoshi-Medium',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 16,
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
  termsSection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  termsText: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
    fontFamily: 'Satoshi-Regular',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 6,
  },
  totalDisplay: {
    flex: 1,
    justifyContent: 'center',
  },
  totalDisplayLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 2,
    fontFamily: 'Satoshi-Medium',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  totalDisplayValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#00B1DE',
    fontFamily: 'Satoshi-Bold',
  },
  checkoutButton: {
    flex: 2,
    backgroundColor: '#00B1DE',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#00B1DE',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  checkoutButtonDisabled: {
    backgroundColor: '#E2E8F0',
    shadowOpacity: 0,
    elevation: 0,
  },
  checkoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    fontFamily: 'Satoshi-Medium',
  },
  pastEventMessage: {
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
    alignItems: 'center',
  },
  pastEventMessageText: {
    fontSize: 13,
    color: '#991B1B',
    fontFamily: 'Satoshi-Regular',
  },
});

export default EventBookingScreen; 