import React, { useEffect, useState, useRef, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BannerCarousel from '../../component/Home/BannerCarousel';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  ScrollView,
  Dimensions,
  Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { API_URL } from '../../configs/config';
import Profile from '../../assets/Booking/Profile.svg';
import NotificationBlack from '../../assets/NotificationBlack.svg';

const { width } = Dimensions.get('window');

const BookingDetailsModal = ({ visible, booking, onClose }) => {
  if (!booking) return null;

  const date = new Date(booking.date);
  const formattedDate = date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const timeDisplay = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  // Parse court booking details from boking_time_json
  let courtBookingDetails = [];
  if (booking.boking_time_json) {
    try {
      courtBookingDetails = JSON.parse(booking.boking_time_json);
    } catch (error) {
      console.log('Error parsing boking_time_json:', error);
    }
  }

  const getStatusConfig = status => {
    switch (status) {
      case 'confirmed':
        return {
          color: '#059669',
          bgColor: '#D1FAE5',
          icon: '✅',
          label: 'Confirmed',
        };
      case 'pending':
        return {
          color: '#D97706',
          bgColor: '#FEF3C7',
          icon: '⏳',
          label: 'Pending',
        };
      case 'cancelled':
        return {
          color: '#DC2626',
          bgColor: '#FEE2E2',
          icon: '❌',
          label: 'Cancelled',
        };
      default:
        return {
          color: '#6B7280',
          bgColor: '#F3F4F6',
          icon: '📅',
          label: status,
        };
    }
  };

  const statusConfig = getStatusConfig(booking.status);

  // Format time helper function
  const formatTime = timeStr => {
    if (!timeStr) return 'N/A';
    const timeParts = timeStr.split(':');
    const hours = parseInt(timeParts[0]);
    const minutes = timeParts[1] || '00';
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHour = hours % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  // Format date helper function
  const formatDate = dateStr => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Header - Fixed at top */}
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Booking Details</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Scrollable Content */}
          <ScrollView
            style={styles.modalScrollView}
            showsVerticalScrollIndicator={true}
            bounces={false}
            contentContainerStyle={styles.modalScrollContent}
            indicatorStyle="black" // Better scroll indicator on iOS
          >
            {/* Facility Image */}
            {booking.image && (
              <Image
                source={{ uri: booking.image }}
                style={styles.modalImage}
                resizeMode="cover"
              />
            )}

            {/* Details */}
            <View style={styles.modalDetails}>
              <Text style={styles.facilityName}>{booking.facility_name}</Text>

              <View style={styles.detailRow}>
                <View style={styles.detailIcon}></View>
                <View>
                  <Text style={styles.detailLabel}>Date</Text>
                  <Text style={styles.detailValue}>{formattedDate}</Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <View style={styles.detailIcon}></View>
                <View>
                  <Text style={styles.detailLabel}>Time</Text>
                  <Text style={styles.detailValue}>{timeDisplay}</Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <View style={styles.detailIcon}>
                  <Text>{statusConfig.icon}</Text>
                </View>
                <View>
                  <Text style={styles.detailLabel}>Status</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: statusConfig.bgColor },
                    ]}
                  >
                    <Text
                      style={[styles.statusText, { color: statusConfig.color }]}
                    >
                      {statusConfig.label}
                    </Text>
                  </View>
                </View>
              </View>

              {booking.order_id && (
                <View style={styles.detailRow}>
                  <View style={styles.detailIcon}></View>
                  <View>
                    <Text style={styles.detailLabel}>Booking ID</Text>
                    <Text style={styles.detailValue}>{booking.order_id}</Text>
                  </View>
                </View>
              )}

              {/* Court Booking Details Section */}
              {courtBookingDetails.length > 0 && (
                <>
                  <View style={styles.sectionDivider} />
                  <Text style={styles.sectionTitle}>Court Bookings</Text>
                  {courtBookingDetails.map((court, index) => (
                    <View key={index} style={styles.courtBookingContainer}>
                      <View style={styles.courtBookingHeader}>
                        <Text style={styles.courtNumber}>
                          Court {court.courtNumber}
                        </Text>
                        <Text style={styles.courtDate}>
                          {formatDate(court.date)}
                        </Text>
                      </View>
                      <View style={styles.courtTimeRow}>
                        <View style={styles.courtTimeContainer}>
                          <Text style={styles.courtTimeLabel}>Start</Text>
                          <Text style={styles.courtTimeValue}>
                            {formatTime(court.startTime)}
                          </Text>
                        </View>
                        <View style={styles.courtTimeSeparator}>
                          <Text style={styles.courtTimeSeparatorText}>—</Text>
                        </View>
                        <View style={styles.courtTimeContainer}>
                          <Text style={styles.courtTimeLabel}>End</Text>
                          <Text style={styles.courtTimeValue}>
                            {formatTime(court.endTime)}
                          </Text>
                        </View>
                      </View>
                      {index < courtBookingDetails.length - 1 && (
                        <View style={styles.courtMiniDivider} />
                      )}
                    </View>
                  ))}
                </>
              )}

              {/* Scroll indicator at bottom */}
              {courtBookingDetails.length > 2 && (
                <View style={styles.scrollIndicator}>
                  <Text style={styles.scrollIndicatorText}>
                    ↓ Scroll for more details
                  </Text>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const UpcomingBookingCard = ({ booking, onPress }) => {
  // Parse court booking details from boking_time_json first
  let courtBookingDetails = [];
  if (booking.boking_time_json) {
    try {
      courtBookingDetails = JSON.parse(booking.boking_time_json);
    } catch (error) {
      console.log('Error parsing boking_time_json:', error);
    }
  }

  // Use court booking time if available, otherwise fallback to general booking date
  let displayDate, displayTime;

  if (courtBookingDetails.length > 0) {
    // Use the first court booking for display
    const firstCourt = courtBookingDetails[0];
    displayDate = new Date(firstCourt.date);
    displayTime = firstCourt.startTime;
  } else {
    // Fallback to general booking date
    displayDate = new Date(booking.date);
    displayTime = new Date(booking.date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  // Format time from the court booking time
  const formatTime = timeStr => {
    if (!timeStr) return 'N/A';
    const timeParts = timeStr.split(':');
    const hours = parseInt(timeParts[0]);
    const minutes = timeParts[1] || '00';
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHour = hours % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const timeDisplay = formatTime(displayTime);
  const formattedDate = displayDate.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  // Get court info for display
  const getCourtInfo = () => {
    if (courtBookingDetails.length > 0) {
      const firstCourt = courtBookingDetails[0];
      return `Court ${firstCourt.courtNumber}`;
    }
    return 'Court 1'; // fallback
  };

  return (
    <View style={styles.upcomingCard}>
      {/* Top Section: Title row with image on right */}
      <View style={styles.upcomingTopSection}>
        <View style={styles.upcomingLeftContent}>
          <View style={styles.upcomingTitleRow}>
            <Text style={styles.upcomingFacilityName}>
              {booking.facility_name}
            </Text>
            <View style={styles.courtInfoBox}>
              <Text style={styles.courtInfoText}>{getCourtInfo()}</Text>
            </View>
          </View>

          {/* Details Row */}
          <Text style={styles.upcomingDetails}>
            {timeDisplay} | {formattedDate}
          </Text>
        </View>

        {/* Right Side: Image */}
        <Image
          source={{ uri: booking.image || booking.imgSrc }}
          style={styles.upcomingFacilityImage}
          resizeMode="cover"
        />
      </View>

      {/* Bottom: View Details Button */}
      <TouchableOpacity
        style={styles.upcomingViewDetailsButton}
        onPress={onPress}
      >
        <Text style={styles.upcomingViewDetailsText}>View Details</Text>
      </TouchableOpacity>
    </View>
  );
};

const FacilityItem = ({
  item,
  handleSelect,
  facility_capacity = 0,
  isBookable = true,
}) => {
  return (
    <TouchableOpacity
      style={[styles.card, !isBookable && styles.infoCard]}
      onPress={() => (isBookable ? handleSelect(item) : null)}
      disabled={!isBookable}
    >
      <View style={styles.imageContainer}>
        <Image source={item.image} style={styles.image} resizeMode="cover" />
      </View>

      {/* Center content */}
      <View style={styles.cardContent}>
        <Text style={styles.title} numberOfLines={1}>
          {item.name}
        </Text>
        {/* {item.facility_capacity >= 0 && (
          <View style={styles.capacityContainer}>
            <Text style={styles.capacity}>{item.capacity_text}</Text>
          </View>
        )} */}

        {/* Show facility type for non-bookable facilities */}
        {!isBookable && (
          <View style={styles.facilityInfo}>
            <Text style={styles.facilityType}>Free Access</Text>
          </View>
        )}
      </View>

      {/* Right side with status and action */}
      <View style={styles.rightSection}>
        {isBookable ? (
          <>
            {/* <View style={[
              styles.statusContainer,
              item.available ? styles.availableContainer : styles.unavailableContainer
            ]}>
              <View style={[
                styles.statusDot,
                { backgroundColor: item.available ? '#10B981' : '#EF4444' }
              ]} />
              <Text
                style={[
                  styles.statusText,  
                  item.available ? styles.availableColor : styles.unavailableColor
                ]}>
                {item.available ? 'Available' : 'Unavailable'}
              </Text>
            </View> */}

            {/* Book button */}
            <TouchableOpacity
              style={[styles.bookButton, { opacity: item.available ? 1 : 0.5 }]}
              onPress={() => handleSelect(item)}
              disabled={!item.available}
            >
              <Text style={styles.bookButtonText}>Book</Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.infoSection}>
            <View
              style={[
                styles.statusContainer,
                item.available
                  ? styles.availableContainer
                  : styles.unavailableContainer,
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: item.available ? '#10B981' : '#EF4444' },
                ]}
              />
              <Text
                style={[
                  styles.statusText,
                  item.available
                    ? styles.availableColor
                    : styles.unavailableColor,
                ]}
              >
                {item.available ? 'Available' : 'Unavailable'}
              </Text>
            </View>
            <Text style={styles.infoText}>Free Access</Text>
            <Text style={styles.infoSubtext}>No booking required</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const BookNowCard = ({ title, onPress }) => {
  return (
    <TouchableOpacity style={styles.bookNowCard} onPress={onPress}>
      {/* Content */}
      {/* Image */}
      <View style={styles.bookNowContent}>
        <Image
          source={require('../../assets/StaysAndAccomodation.png')}
          style={styles.bookNowImage}
          resizeMode="cover"
        />
        <View style={{ flexDirection: 'column', marginLeft: 10, flex: 1 }}>
          <Text style={styles.bookNowTitle}>{title}</Text>
          <Text style={styles.bookNowSubtitle}>
            Luxury stays & comfortable accommodation
          </Text>
        </View>
      </View>
      {/* Book Now button */}
      <TouchableOpacity style={styles.bookNowButton}>
        <Text style={styles.bookNowButtonText}>Book Now!</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const SectionHeader = ({ title }) => (
  <View style={styles.sectionHeaderContainer}>
    <View style={styles.sectionHeaderRow}>
      <Text style={styles.sectionHeader}>{title}</Text>
    </View>
    <View style={styles.sectionHeaderLine} />
  </View>
);

const FacilitySelectionScreen = () => {
  const [filteredFacilities, setFilteredFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [upcomingBookings, setUpcomingBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [userData, setUserData] = useState(null);
  const navigation = useNavigation();

  // Group all data fetching logic
  const fetchUpcomingBookings = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        console.warn('No token found');
        return;
      }

      console.log('auth token', token);
      console.log('api url', API_URL);
      const response = await fetch(`${API_URL}/api/user/booked-details`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      console.log('data', data);

      if (response.ok) {
        // Filter only confirmed and pending bookings
        const upcomingBookings = data.data
          .filter(booking =>
            ['confirmed', 'pending', 'cancelled'].includes(
              booking.bookingStatus,
            ),
          )
          .map(booking => ({
            id: booking.bookingId,
            date: booking.bookedDate, // Keep the ISO string format
            facility_name: booking.facilityName,
            status: booking.bookingStatus,
            payment_status: booking.paymentStatus,
            image: booking.imgSrc,
            start_time: booking.startTime,
            end_time: booking.endTime,
            order_id: booking.orderId,
            boking_time_json: booking.boking_time_json,
            amount: booking.amount,
            imgSrc: booking.imgSrc,
            facilityName: booking.facilityName,
            bookingStatus: booking.bookingStatus,
            paymentStatus: booking.paymentStatus,
          }))
          .filter(booking => {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const bookingDate = new Date(booking.date);
            bookingDate.setHours(0, 0, 0, 0);
            return bookingDate >= today;
          })
          .sort((a, b) => {
            let aCourtDetails = [];
            let bCourtDetails = [];

            try {
              if (a.boking_time_json) {
                aCourtDetails = JSON.parse(a.boking_time_json);
              }
              if (b.boking_time_json) {
                bCourtDetails = JSON.parse(b.boking_time_json);
              }
            } catch (error) {
              console.log('Error parsing boking_time_json during sort:', error);
            }

            // Get the earliest court booking time for each booking
            let aEarliestTime = null;
            let bEarliestTime = null;

            if (aCourtDetails.length > 0) {
              // Find the earliest court booking for booking A
              aEarliestTime = aCourtDetails.reduce((earliest, court) => {
                const courtDateTime = new Date(
                  `${court.date} ${court.startTime}`,
                );
                if (!earliest || courtDateTime < earliest) {
                  return courtDateTime;
                }
                return earliest;
              }, null);
            }

            if (bCourtDetails.length > 0) {
              // Find the earliest court booking for booking B
              bEarliestTime = bCourtDetails.reduce((earliest, court) => {
                const courtDateTime = new Date(
                  `${court.date} ${court.startTime}`,
                );
                if (!earliest || courtDateTime < earliest) {
                  return courtDateTime;
                }
                return earliest;
              }, null);
            }

            // If both have court details, compare by earliest court time
            if (aEarliestTime && bEarliestTime) {
              return aEarliestTime - bEarliestTime;
            }

            // If only one has court details, prioritize the one with court details
            if (aEarliestTime && !bEarliestTime) {
              return -1; // A comes first
            }
            if (!aEarliestTime && bEarliestTime) {
              return 1; // B comes first
            }

            // If neither has court details, fall back to general date comparison
            const aDate = new Date(a.date);
            const bDate = new Date(b.date);
            return aDate - bDate;
          });

        setUpcomingBookings(upcomingBookings);
      }
    } catch (error) {
      console.error('Error fetching upcoming bookings:', error);
    }
  }, []);

  const fetchFacilities = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        console.warn('No token found');
        return;
      }

      const response = await fetch(`${API_URL}/api/sports/get-all-facilities`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        const mapped = data.facilities.map(item => ({
          id: item.id.toString(),
          name: item.name,
          image: { uri: `${item.img_src}` },
          available: item.availability_status === '1',
          capacity_text: `${item.capacity} ${item.unit}`,
          facility_capacity: item.capacity,
          facility_unit: item.unit,
          is_free_access: item.is_free_acces === '1',
        }));

        setFilteredFacilities(mapped);
      }
    } catch (error) {
      console.error('Error fetching facilities:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Group all useEffect hooks together
  useEffect(() => {
    fetchFacilities();
    fetchUpcomingBookings();
  }, [fetchFacilities, fetchUpcomingBookings]);

  const handlePromoPress = useCallback(link => {
    console.log('Opening promo link:', link);
  }, []);

  const handleSelect = useCallback(
    item => {
      if (!item.available) {
        Alert.alert(
          'Unavailable Facility',
          'This facility is currently unavailable for booking. For assistance, please contact Changi Beach Club between 9:00 AM and 6:00 PM at 6546 5215 or 6546 5216.',
        );
        return;
      }
      AsyncStorage.setItem('currentSelectedFacility', JSON.stringify(item));
      navigation.navigate('DateTime', { facility: item });
    },
    [navigation],
  );

  const organizeFacilities = useCallback(facilities => {
    const bookableFacilities = facilities.filter(item => !item.is_free_access);
    const freeAccessVenues = facilities.filter(item => item.is_free_access);

    const sections = [];

    if (bookableFacilities.length > 0) {
      sections.push({
        title: 'Sports Facilities',
        data: bookableFacilities,
      });
    }

    sections.push({
      title: 'Book Now',
      data: [],
      isBookNowSection: true,
    });

    if (freeAccessVenues.length > 0) {
      sections.push({
        title: 'Free Access Venue',
        data: freeAccessVenues,
      });
    }

    return sections;
  }, []);
  useEffect(() => {
    getUserDetails();
  }, []);

  const getUserDetails = async () => {
    let data = null;
    const token = await AsyncStorage.getItem('authToken');

    if (token) {
      const response = await fetch(`${API_URL}/api/user/userDetails`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const text = await response.text();
      console.log('Raw Response:', text);

      try {
        data = JSON.parse(text);
        setUserData(data);
        AsyncStorage.setItem('userData', JSON.stringify(data.user[0]));
      } catch (err) {
        console.error("Response is not JSON, maybe it's HTML?", err);
      }
    }
    return data;
  };
  console.log('filteredFacilities', filteredFacilities);
  return (
    <>
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <View style={styles.headerTextContainer}>
            {/* <TouchableOpacity
              style={styles.profileButton}
              onPress={() => navigation.navigate('ProfileSettings')}>
              <Image
                source={{ uri: userData?.user[0]?.profile_picture }}
                style={{ width: 40, height: 40, borderRadius: 20 }}
              />
            </TouchableOpacity> */}
            {/* <View style={styles.headerTextContainer}>
              <Text style={styles.welcome}>Welcome to CBC!</Text>
              <Text style={styles.subtext}>Select to book your facilities</Text>
            </View> */}
            <View></View>
            <TouchableOpacity
              style={styles.notificationButton}
              onPress={() => navigation.navigate('NotificationScreen')}
            >
              <NotificationBlack />
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>3</Text>
              </View>
            </TouchableOpacity>
          </View>
          <View style={styles.greetingContainer}>
            <Text style={styles.greeting}>
              Hi,{' '}
              <Text style={styles.fullName}>
                {userData?.user[0]?.fullName || 'Full Name'}
              </Text>
            </Text>
            <Text style={styles.subtext}>Select to book your facilities</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#029DDD"
            style={{ marginTop: 50 }}
          />
        ) : filteredFacilities.length === 0 ? (
          <Text style={styles.noResultText}>No results found.</Text>
        ) : (
          <>
            <FlatList
              ListHeaderComponent={() => (
                <>
                  <BannerCarousel />
                  <View style={styles.upcomingSection}>
                    <View style={styles.upcomingTitleContainer}>
                      <Text style={styles.upcomingTitle}>
                        Upcoming Bookings
                      </Text>
                      {upcomingBookings.length > 0 && (
                        <View style={styles.upcomingCountBox}>
                          <Text style={styles.upcomingCountText}>
                            {upcomingBookings.length}
                          </Text>
                        </View>
                      )}
                    </View>
                    <View style={styles.upcomingHeader}>
                      <View style={styles.upcomingDivider} />
                      {upcomingBookings.length > 0 ? (
                        <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={styles.upcomingScrollContent}
                          bounces={false}
                          decelerationRate="fast"
                        >
                          {upcomingBookings.map((booking, index) => (
                            <>
                              <UpcomingBookingCard
                                key={booking.id || index}
                                booking={booking}
                                onPress={() => {
                                  setSelectedBooking(booking);
                                  setIsModalVisible(true);
                                }}
                              />
                            </>
                          ))}
                        </ScrollView>
                      ) : (
                        <View style={styles.noUpcomingContainer}>
                          <Text style={styles.noUpcomingText}>
                            No upcoming bookings
                          </Text>
                          <Text style={styles.noUpcomingSubtext}>
                            Book a facility to see it here
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </>
              )}
              data={organizeFacilities(filteredFacilities)}
              keyExtractor={(section, index) => section.title}
              renderItem={({ item: section }) => (
                <View style={styles.section}>
                  {section.title === 'Free Access Venue' && (
                    <SectionHeader title={section.title} />
                  )}
                  {section.isBookNowSection ? (
                    <View style={styles.bookNowSection}>
                      <BookNowCard
                        title="Stays & Accommodation"
                        onPress={() =>
                          navigation.navigate('StaysAndAccodamation')
                        }
                      />
                    </View>
                  ) : (
                    <View
                      style={{
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        gap: 10,
                      }}
                    >
                      {section.data.map(facility => (
                        <FacilityItem
                          key={facility.id}
                          item={facility}
                          handleSelect={handleSelect}
                          facility_capacity={facility.facility_capacity}
                          // isBookable={!facility.is_free_access}
                        />
                      ))}
                    </View>
                  )}
                </View>
              )}
              contentContainerStyle={styles.listContainer}
              showsVerticalScrollIndicator={true}
              style={styles.flatList}
            />
          </>
        )}
      </View>

      <BookingDetailsModal
        visible={isModalVisible}
        booking={selectedBooking}
        onClose={() => {
          setIsModalVisible(false);
          setSelectedBooking(null);
        }}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerContainer: {
    paddingTop: 40,
    paddingHorizontal: 20,
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 0.77,
    borderColor: '#D5D5D5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcome: {
    fontSize: 18,
    fontFamily: 'Satoshi-Medium',
    marginBottom: 4,
  },
  availableColor: {
    color: '#029DDD',
    backgroundColor: 'rgba(2, 157, 221, 0.1)', // add opacity of background color to 10%
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 28,
  },
  unavailableColor: {
    color: '#F15B5B',
    backgroundColor: 'rgba(241, 91, 91, 0.1)', // add opacity of background color to 10%
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 28,
  },
  subtext: {
    fontSize: 14,
    color: '#8E8E93',
    fontFamily: 'Satoshi-Regular',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 15,
    marginBottom: 25,
  },
  greetingContainer: {
    flexDirection: 'column',
    marginBottom: 25,
  },
  greeting: {
    textTransform: 'capitalize',
    fontSize: 32,
    fontWeight: '700',
    color: '#111827', // dark text
  },
  fullName: {
    fontWeight: '700',
    color: '#111827',
  },
  subtext: {
    fontSize: 14,
    color: '#6B7280', // gray
    marginTop: 4,
  },
  headerTextContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    justifyContent: 'center',
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 40,
    padding: 5,
    marginBottom: 20,
    borderWidth: 1.5,
    borderColor: '#D5D5D5',
  },
  searchInput: {
    marginLeft: 10,
    fontSize: 18,
    flex: 1,
    fontFamily: 'Satoshi-Regular',
  },
  flatList: {
    flex: 1,
    // paddingHorizontal: 20,
  },
  card: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    width: '46.5%',
    margin: '1%',
    minWidth: 150,
    maxWidth: '46.5%',
    borderWidth: 1,
    borderColor: '#DEDEDE',
    borderRadius: 12,
    marginBottom: 16,
    backgroundColor: '#F2F2F2',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    position: 'relative',
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
    width: 60,
    height: 60,
    borderRadius: 12,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  facilityIcon: {
    fontSize: 28,
    color: '#fff',
  },
  availabilityDot: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  cardContent: {
    flex: 1,
    marginLeft: 16,
    marginRight: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Satoshi-Medium',
    marginBottom: 4,
    color: '#1F2937',
    lineHeight: 20,
  },
  capacityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  capacityIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  capacity: {
    fontSize: 14,
    color: '#101828CC',
    fontFamily: 'Satoshi-Regular',
    textAlign: 'center',
  },
  facilityInfo: {
    marginTop: 4,
  },
  facilityType: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'Satoshi-Regular',
  },
  rightSection: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  statusText: {
    fontSize: 12,
    fontFamily: 'Satoshi-Medium',
    textTransform: 'capitalize',
  },
  availableContainer: {
    backgroundColor: 'rgba(26, 188, 156, 0.1)',
  },
  unavailableContainer: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  bookButton: {
    backgroundColor: 'rgba(2, 157, 221, 0.12)',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 30,
    alignSelf: 'flex-end',
    minWidth: 70,
    marginTop: 4,
    alignItems: 'center',
  },
  bookButtonText: {
    color: '#029DDD',
    fontSize: 13,
    fontFamily: 'Satoshi-Medium',
    fontWeight: '700',
  },
  listContainer: {
    paddingVertical: 8,
    paddingBottom: Platform.OS === 'ios' ? 220 : 80, // Add padding for fixed promo section (150px height + 70px tab bar + extra spacing)
  },
  noResultText: {
    fontSize: 16,
    fontFamily: 'Satoshi-Medium',
    color: '#999',
    textAlign: 'center',
    marginTop: 80,
  },
  sectionHeader: {
    fontSize: 16,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  section: {
    marginBottom: 8,
  },
  sectionHeaderContainer: {
    marginBottom: 8,
    paddingHorizontal: 20,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoHeaderBadge: {
    backgroundColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  infoHeaderBadgeText: {
    fontSize: 10,
    fontFamily: 'Satoshi-Medium',
    color: '#6B7280',
  },
  sectionHeaderLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#DDDDDD',
    marginBottom: 8,
  },
  bookNowCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    padding: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  bookNowImage: {
    width: 100,
    height: 100,
    borderRadius: 10,
    marginBottom: 12,
  },
  bookNowContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  bookNowTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Satoshi-Bold',
    color: '#111827',
    marginBottom: 4,
  },
  bookNowSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    fontFamily: 'Satoshi-Regular',
    marginBottom: 12,
  },
  bookNowButton: {
    backgroundColor: '#029DDD',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignSelf: 'center',
  },
  bookNowButtonText: {
    fontSize: 14,
    fontFamily: 'Satoshi-Bold',
    color: '#FFFFFF',
  },

  upcomingSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
    marginTop: 25,
    marginBottom: 20,
  },
  upcomingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  upcomingTitle: {
    fontSize: 18,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    paddingHorizontal: 20,
    // marginBottom: 10,
  },
  upcomingDivider: {
    width: 3,
    height: 40,
    backgroundColor: '#029DDD',
    marginRight: 15,
    borderRadius: 2,
  },
  upcomingScrollContent: {
    paddingRight: 20,
    // paddingLeft: 5,
  },
  upcomingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    width: '100%',
    borderWidth: 1,
    borderColor: '#F0F0F0',
    flexDirection: 'column',
  },
  // New upcoming card styles
  upcomingCardContent: {
    flex: 1,
    width: '100%',
  },
  upcomingTopRowContainer: {
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    marginBottom: 8, // Increased margin for better spacing
  },
  upcomingTopSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingBottom: 12,
  },
  upcomingLeftContent: {
    flex: 1,
    marginRight: 16,
  },
  upcomingTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  upcomingFacilityName: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-Bold',
    color: '#333333',
    marginRight: 12,
  },
  courtInfoBox: {
    backgroundColor: '#e8e7e7',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 60,
    alignItems: 'center',
  },
  courtInfoText: {
    fontSize: 12,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333333',
  },
  upcomingDetails: {
    fontSize: 12,
    color: '#666666',
    fontFamily: 'Inter_24pt-Regular',
  },
  upcomingViewDetailsButton: {
    backgroundColor: 'transparent',
    paddingVertical: 12,
    alignSelf: 'center',
  },
  upcomingViewDetailsText: {
    fontSize: 14,
    color: '#374151',
    fontFamily: 'Satoshi-Bold',
    textAlign: 'center',
  },
  upcomingFacilityImage: {
    width: 80,
    height: 60,
    borderRadius: 8,
  },
  upcomingDateContainer: {
    flex: 1,
  },
  upcomingDay: {
    fontSize: 14,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    marginBottom: 2,
  },
  todayText: {
    color: '#029DDD',
    backgroundColor: 'rgba(2, 157, 221, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  timeSlotContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(2, 157, 221, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 4,
  },
  timeIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  upcomingTime: {
    fontSize: 12,
    fontFamily: 'Satoshi-Medium',
    color: '#029DDD',
  },
  upcomingIconContainer: {
    width: 35,
    height: 35,
    borderRadius: 18,
    backgroundColor: 'rgba(2, 157, 221, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  upcomingIcon: {
    fontSize: 18,
    color: '#029DDD',
  },
  upcomingFacilityImage: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
  },
  upcomingBottomSection: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 8,
  },
  upcomingTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  upcomingFacilityName: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-Bold',
    color: '#333333',
    flex: 1,
    marginRight: 8,
  },
  courtInfoBox: {
    backgroundColor: '#e8e7e7',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 60,
    alignItems: 'center',
  },
  courtInfoText: {
    fontSize: 12,
    fontFamily: 'Inter_24pt-Medium',
    color: '#333333',
  },
  upcomingDetails: {
    fontSize: 12,
    color: '#666666',
    fontFamily: 'Inter_24pt-Regular',
    marginBottom: 16,
  },
  upcomingViewDetailsButton: {
    backgroundColor: 'transparent',
    borderBottomWidth: 1,
    borderBottomColor: '#D1D5DB',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: 'center',
  },
  upcomingViewDetailsText: {
    fontSize: 14,
    color: '#374151',
    fontFamily: 'Satoshi-Bold',
    textAlign: 'center',
  },
  upcomingFacilityImage: {
    width: 80,
    height: 60,
    borderRadius: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  statusIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  upcomingStatus: {
    fontSize: 10,
    fontFamily: 'Satoshi-Medium',
    textTransform: 'capitalize',
  },
  promoSection: {
    height: 160, // Fixed height to accommodate slide and dots
    marginBottom: 20,
  },
  fixedPromoSection: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 88 : 0, // Position exactly above bottom tab bar
    left: 0,
    right: 0,
    height: 60,
    backgroundColor: '#fff',
    // paddingVertical: 15,
    // borderTopWidth: 1,
    // borderTopColor: '#E5E7EB',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  promoContainer: {
    height: 160, // Fixed height to accommodate slide and dots
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  promoSlide: {
    width: width - 40, // Account for horizontal padding
    height: 160, // Increased height for better visibility
    position: 'absolute',
  },
  promoTouchable: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    overflow: 'hidden',
  },
  promoImage: {
    width: '100%',
    height: '100%',
  },
  promoErrorContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  promoErrorText: {
    color: '#6b7280',
    fontSize: 14,
    fontFamily: 'Satoshi-Medium',
  },
  promoDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  promoDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 4,
  },
  promoActiveDot: {
    backgroundColor: '#029DDD',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  notificationButton: {
    position: 'absolute',
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    backgroundColor: 'transparent',
    borderWidth: 0.5,
    borderColor: '#D5D5D5',
    borderRadius: 10,
    backgroundColor: 'transparent', // ensure background is transparent so shadow is outside
  },
  notificationIcon: {
    fontSize: 20,
    color: '#fff',
  },
  notificationBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#F15B5B',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'Satoshi-Medium',
  },
  upcomingTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    // paddingHorizontal: 20,
  },
  upcomingCountBox: {
    backgroundColor: '#e8e7e7',
    borderRadius: 4,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -10,
  },
  upcomingCountText: {
    color: '#333333',
    fontSize: 14,
    fontFamily: 'Inter_24pt-Bold',
  },
  infoCard: {
    opacity: 0.7,
    backgroundColor: '#F0F9FF', // Light blue background for info cards
    borderColor: '#D1E4FF', // Lighter border for info cards
  },
  infoBadge: {
    position: 'absolute',
    top: 5,
    left: 5,
    backgroundColor: '#029DDD',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    zIndex: 1,
  },
  infoBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontFamily: 'Satoshi-Medium',
  },
  infoSection: {
    alignItems: 'center',
    marginTop: 10,
  },
  infoText: {
    fontSize: 12,
    fontFamily: 'Satoshi-Medium',
    color: '#6B7280',
  },
  infoSubtext: {
    fontSize: 10,
    fontFamily: 'Satoshi-Regular',
    color: '#8E8E93',
    marginTop: 2,
  },
  noUpcomingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  noUpcomingText: {
    fontSize: 16,
    fontFamily: 'Satoshi-Bold',
    color: '#6B7280',
    marginBottom: 4,
  },
  noUpcomingSubtext: {
    fontSize: 14,
    fontFamily: 'Satoshi-Regular',
    color: '#8E8E93',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%', // Increased height to allow more content
    minHeight: '80%', // Ensure minimum height for small content
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: 'white', // Ensure header is always visible
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
  },
  closeButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: '#F3F4F6',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#6B7280',
  },
  modalImage: {
    width: '100%',
    height: 200,
  },
  modalDetails: {
    padding: 20,
  },
  facilityName: {
    fontSize: 24,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  detailLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
    fontFamily: 'Satoshi-Regular',
  },
  detailValue: {
    fontSize: 16,
    color: '#1F2937',
    fontFamily: 'Satoshi-Medium',
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  courtBookingContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  courtBookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  courtNumber: {
    fontSize: 14,
    fontFamily: 'Satoshi-Medium',
    color: '#1F2937',
  },
  courtDate: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'Satoshi-Regular',
  },
  courtTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  courtTimeContainer: {
    flex: 1,
    alignItems: 'center',
  },
  courtTimeLabel: {
    fontSize: 10,
    color: '#6B7280',
    fontFamily: 'Satoshi-Regular',
    marginBottom: 4,
  },
  courtTimeValue: {
    fontSize: 14,
    fontFamily: 'Satoshi-Medium',
    color: '#1F2937',
  },
  courtTimeSeparator: {
    width: 20,
    alignItems: 'center',
  },
  courtTimeSeparatorText: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'Satoshi-Regular',
  },
  courtMiniDivider: {
    height: 10,
  },
  courtSummaryRow: {
    flexDirection: 'column',
    marginTop: 6,
    paddingHorizontal: 2,
  },
  courtSummaryText: {
    fontSize: 11,
    fontFamily: 'Satoshi-Medium',
    color: '#6B7280',
    marginBottom: 3,
  },
  courtPreviewText: {
    fontSize: 10,
    fontFamily: 'Satoshi-Regular',
    color: '#8E8E93',
    lineHeight: 12,
  },
  modalScrollView: {
    flex: 1,
  },
  modalScrollContent: {
    paddingBottom: 20, // Add padding at bottom for better scrolling
  },
  scrollIndicator: {
    alignItems: 'center',
    paddingVertical: 10,
    backgroundColor: '#F0F9FF', // Light blue background for indicator
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  scrollIndicatorText: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'Satoshi-Regular',
  },
});

export default FacilitySelectionScreen;
