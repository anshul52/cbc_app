import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Platform,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';

const RoomPaymentDetails = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {
    room_id,
    room_name,
    room_price,
    room_image,
    room_description,
    check_in_date,
    check_out_date,
    room_count,
    adult_count,
    children_count,
    total_nights,
  } = route.params;

  console.log('Payment Details - Received Data:', route.params);

  const formatDate = (date) => {
    if (!date) return 'Not selected';
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  const calculateTotalPrice = () => {
    if (!room_price || !total_nights) return 0;
    const price = parseInt(room_price.replace(/[^\d]/g, ''));
    return price * total_nights * room_count;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment Details</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Room Summary */}
        <View style={styles.roomSummary}>
          <Image 
            source={{uri: room_image}} 
            style={styles.roomImage}
            resizeMode="cover"
          />
          <View style={styles.roomInfo}>
            <Text style={styles.roomName}>{room_name}</Text>
            <Text style={styles.roomDescription} numberOfLines={2}>
              {room_description}
            </Text>
            <Text style={styles.roomPrice}>{room_price}</Text>
          </View>
        </View>

        {/* Booking Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Booking Details</Text>
          <View style={styles.bookingCard}>
            <View style={styles.bookingRow}>
              <Text style={styles.bookingLabel}>Check-in Date:</Text>
              <Text style={styles.bookingValue}>{formatDate(check_in_date)}</Text>
            </View>
            <View style={styles.bookingRow}>
              <Text style={styles.bookingLabel}>Check-out Date:</Text>
              <Text style={styles.bookingValue}>{formatDate(check_out_date)}</Text>
            </View>
            <View style={styles.bookingRow}>
              <Text style={styles.bookingLabel}>Total Nights:</Text>
              <Text style={styles.bookingValue}>{total_nights} nights</Text>
            </View>
            <View style={styles.bookingRow}>
              <Text style={styles.bookingLabel}>Rooms:</Text>
              <Text style={styles.bookingValue}>{room_count} room(s)</Text>
            </View>
            <View style={styles.bookingRow}>
              <Text style={styles.bookingLabel}>Guests:</Text>
              <Text style={styles.bookingValue}>{adult_count} adults, {children_count} children</Text>
            </View>
          </View>
        </View>

        {/* Price Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price Breakdown</Text>
          <View style={styles.priceCard}>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Price per night:</Text>
              <Text style={styles.priceValue}>{room_price}</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Number of nights:</Text>
              <Text style={styles.priceValue}>{total_nights}</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Number of rooms:</Text>
              <Text style={styles.priceValue}>{room_count}</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Subtotal:</Text>
              <Text style={styles.priceValue}>₹{calculateTotalPrice()}</Text>
            </View>
 
            <View style={[styles.priceRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValue}>₹{Math.round(calculateTotalPrice() )}</Text>
            </View>
          </View>
        </View>

        {/* Payment Button */}
        <View style={styles.paymentSection}>
          <TouchableOpacity style={styles.payButton} onPress={() => navigation.navigate('RoomCheckoutScreen', {
            room_id: room_id,
            check_in_date: check_in_date,
            check_out_date: check_out_date,
            room_count: room_count,
            adult_count: adult_count,
            children_count: children_count,
            total_nights: total_nights,
            amount: calculateTotalPrice(),
            currency: 'SGD',
            date:new Date()
          })}>
            <Text style={styles.payButtonText}>Proceed to Payment</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 30,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  backButtonText: {
    fontSize: 18,
    color: '#1F2937',
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  roomSummary: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  roomImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 16,
  },
  roomInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  roomName: {
    fontSize: 18,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  roomDescription: {
    fontSize: 14,
    fontFamily: 'Satoshi-Regular',
    color: '#6B7280',
    marginBottom: 8,
    lineHeight: 20,
  },
  roomPrice: {
    fontSize: 16,
    fontFamily: 'Satoshi-Bold',
    color: '#029DDD',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  bookingCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bookingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  bookingLabel: {
    fontSize: 14,
    fontFamily: 'Satoshi-Medium',
    color: '#6B7280',
  },
  bookingValue: {
    fontSize: 14,
    fontFamily: 'Satoshi-Medium',
    color: '#1F2937',
    fontWeight: '500',
  },
  priceCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  priceLabel: {
    fontSize: 14,
    fontFamily: 'Satoshi-Medium',
    color: '#6B7280',
  },
  priceValue: {
    fontSize: 14,
    fontFamily: 'Satoshi-Medium',
    color: '#1F2937',
    fontWeight: '500',
  },
  totalRow: {
    borderBottomWidth: 0,
    paddingTop: 12,
    marginTop: 8,
    borderTopWidth: 2,
    borderTopColor: '#E5E7EB',
  },
  totalLabel: {
    fontSize: 16,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
  },
  totalValue: {
    fontSize: 18,
    fontFamily: 'Satoshi-Bold',
    color: '#029DDD',
  },
  paymentSection: {
    marginTop: 20,
    marginBottom: 40,
  },
  payButton: {
    backgroundColor: '#029DDD',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#029DDD',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  payButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontFamily: 'Satoshi-Bold',
  },
});

export default RoomPaymentDetails;
