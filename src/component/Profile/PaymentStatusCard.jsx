import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import BlackBottom from '../../assets/Booking/BlackBottom.svg';
import BlackUp from '../../assets/Booking/BlackUp.svg';

const formatDate = dateStr => {
  if (!dateStr) return 'N/A';

  try {
    let date;
    if (dateStr.includes('T') || dateStr.includes(' ')) {
      date = new Date(dateStr);
    } else {
      const [year, month, day] = dateStr.split('-');
      date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    }

    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }

    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Singapore',
    });
  } catch (error) {
    return 'Invalid Date';
  }
};

const formatTime = timeStr => {
  if (!timeStr) return 'N/A';
  const timeParts = timeStr.split(':');
  const hours = parseInt(timeParts[0]);
  const minutes = timeParts[1] || '00';
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
};

const PaymentStatusCard = ({ data }) => {
  const [showDetails, setShowDetails] = useState(false);

  if (!data) return null;

  const {
    facilityName = 'Facility',
    imgSrc,
    paymentStatus = 'N/A',
    bookingStatus = 'N/A',
    amount = '0.00',
    paymentDate,
    bookedDate,
    booking_json,
    orderId,
    boking_time_json,
  } = data;

  // Parse booking JSON if available
  let bookingDetails = [];
  if (booking_json) {
    try {
      bookingDetails = JSON.parse(booking_json);
    } catch (error) {
      console.log('Error parsing booking_json:', error);
    }
  }

  // Parse court booking details
  let courtBookingDetails = [];
  if (boking_time_json) {
    try {
      courtBookingDetails = JSON.parse(boking_time_json);
    } catch (error) {
      console.log('Error parsing boking_time_json:', error);
    }
  }

  // Get status info
  const getStatusInfo = () => {
    if (paymentStatus === 'completed' || bookingStatus === 'confirmed') {
      return { status: 'completed', color: '#def7e2', text: 'Completed', textColor: '#33c846' };
    } else if (paymentStatus === 'pending' || paymentStatus === 'not completed' || bookingStatus === 'pending') {
      return { status: 'pending', color: '#F59E0B', text: 'Pending' };
    } else if (paymentStatus === 'failed' || bookingStatus === 'failed') {
      return { status: 'failed', color: '#EF4444', text: 'Failed' };
    } else {
      return { status: 'unknown', color: '#6B7280', text: 'Unknown' };
    }
  };

  const statusInfo = getStatusInfo();
  const actualBookingDate = courtBookingDetails.length > 0 ? courtBookingDetails[0].date : bookedDate;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        {/* <Image source={{ uri: imgSrc }} style={styles.facilityImage} /> */}
        <View style={styles.headerContent}>
          <View style={styles.facilityNameContainer}>
            <Text style={styles.facilityName}>{facilityName}</Text>
            <Text style={styles.courtInfo}>
              {courtBookingDetails.length > 0 ? `Court ${courtBookingDetails[0].courtNumber}` : 'Court 1'}
            </Text>
          </View>
          <Text style={styles.timeInfo}>
            {courtBookingDetails.length > 0 ?
              `${formatTime(courtBookingDetails[0].startTime)} - ${formatTime(courtBookingDetails[0].endTime)} | ${formatDate(courtBookingDetails[0].date)}` :
              `09:00 - 10:00 | ${formatDate(actualBookingDate)}`
            }
          </Text>
        </View>
        <Image source={{ uri: imgSrc }} style={styles.courtImage} />
      </View>

      {/* Payment Status */}
      <View style={styles.statusRow}>
        <Text style={styles.statusLabel}>Payment Status</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusInfo.color }]}>
          <Text style={[styles.statusText, { color: statusInfo.textColor }]}>{statusInfo.text}</Text>
        </View>
      </View>

      {/* Court Booking Date */}
      <View style={styles.statusRow}>
        <Text style={styles.statusLabel}>Court Booking Date</Text>
        <Text style={styles.dateText}>{formatDate(actualBookingDate)}</Text>
      </View>

      {/* Detail Transaction Toggle */}
      <TouchableOpacity
        onPress={() => setShowDetails(!showDetails)}
        style={styles.detailToggle}>
        <Text style={styles.detailToggleText}>Detail Transaction</Text>
        <View style={styles.arrowContainer}>
          {showDetails ? (
            <BlackUp width={12} height={12} />
          ) : (
            <BlackBottom width={12} height={12} />
          )}
        </View>
      </TouchableOpacity>

      {/* Expanded Details */}
      {showDetails && (
        <View style={styles.expandedDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Total Payment</Text>
            <Text style={styles.detailValue}>${amount}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Payment Method</Text>
            <Text style={styles.detailValue}>
              {amount == 0 ? 'None' :
                (paymentStatus === 'pending' || paymentStatus === 'not completed') ? 'Cash' : 'Card'}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Order ID</Text>
            <Text style={styles.detailValue}>{orderId || 'N/A'}</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fcfcfc',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#f2f2f2',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  facilityImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 16,
  },
  headerContent: {
    flex: 1,
  },
  facilityNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  facilityName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    fontFamily: 'Satoshi-Bold',
    // marginBottom: 4,
  },
  courtInfo: {
    backgroundColor: '#eef0ee',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 5,
    fontSize: 14,
    color: '#1F2937',
    fontFamily: 'Satoshi-Bold',
    // marginBottom: 4,
  },
  timeInfo: {
    fontSize: 12,
    color: '#626977',
    fontFamily: 'Satoshi-Regular',
  },
  courtImage: {
    width: 80,
    height: 60,
    borderRadius: 8,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusLabel: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Satoshi-Regular',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontFamily: 'Satoshi-Medium',
    fontWeight: '600',
  },
  dateText: {
    fontSize: 14,
    color: '#1F2937',
    fontFamily: 'Satoshi-Medium',
    fontWeight: '600',
  },
  detailToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailToggleText: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Satoshi-Regular',
  },
  arrowContainer: {
    padding: 4,
  },
  expandedDetails: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    fontFamily: 'Satoshi-Regular',
  },
  detailValue: {
    fontSize: 13,
    color: '#1F2937',
    fontFamily: 'Satoshi-Medium',
    fontWeight: '500',
  },
});

export default PaymentStatusCard;