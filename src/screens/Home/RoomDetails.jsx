import React, {useRef, useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Platform,
  Animated,
  Dimensions,
  StatusBar,
  FlatList,
  TextInput,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';
import Modal from 'react-native-modal';

const {width: screenWidth, height: screenHeight} = Dimensions.get('window');

const RoomDetails = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const {room} = route.params;
  console.log(room); 
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [scrollY] = useState(new Animated.Value(0));
  
  // Booking form state
  const [checkInDate, setCheckInDate] = useState(new Date());
  const [checkOutDate, setCheckOutDate] = useState(new Date(Date.now() + 24 * 60 * 60 * 1000)); // Next day
  const [roomCount, setRoomCount] = useState('1');
  const [adultCount, setAdultCount] = useState('2');
  const [childrenCount, setChildrenCount] = useState('0');

  // Date picker state
  const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
  const [currentDatePicker, setCurrentDatePicker] = useState('checkIn'); // 'checkIn' or 'checkOut'
  const [tempDate, setTempDate] = useState(new Date());

  // Guest selection state
  const [isGuestPickerVisible, setIsGuestPickerVisible] = useState(false);
  const [tempRoomCount, setTempRoomCount] = useState('1');
  const [tempAdultCount, setTempAdultCount] = useState('2');
  const [tempChildrenCount, setTempChildrenCount] = useState('0');

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const imageScale = useRef(new Animated.Value(1.1)).current;
  const detailsSlide = useRef(new Animated.Value(50)).current;
  const bookButtonSlide = useRef(new Animated.Value(100)).current;

  // Use room data passed from StaysAndAccodamation
  const roomData = {
    ...room,
    images: room.images || [room.image], // Use room.images if available, fallback to room.image
    // All other data is now coming from the room object passed from StaysAndAccodamation
  };

  useEffect(() => {
    StatusBar.setBarStyle('light-content');

    // Staggered entrance animations
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(imageScale, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(detailsSlide, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(bookButtonSlide, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    // Header opacity based on scroll
    const headerListener = scrollY.addListener(({value}) => {
      const opacity = value > 100 ? 1 : value / 100;
      headerOpacity.setValue(opacity);
    });

    return () => {
      scrollY.removeListener(headerListener);
    };
  }, []);

  const handleImagePress = index => {
    setSelectedImageIndex(index);
  };

  // Date formatting helper
  const formatDate = (date) => {
    const options = {  day: 'numeric', month: 'short' };
    return date.toLocaleDateString('en-US', options);
  };

  // Calendar picker handlers
  const showDatePicker = (isCheckIn = true) => {
    setCurrentDatePicker(isCheckIn ? 'checkIn' : 'checkOut');
    setTempDate(isCheckIn ? checkInDate : checkOutDate);
    
    if (Platform.OS === 'android') {
      // On Android, we'll use the native picker directly
      // This avoids the modal issues
      console.log('Opening Android native date picker');
    }
    
    setIsDatePickerVisible(true);
  };

  const hideDatePicker = () => {
    setIsDatePickerVisible(false);
  };

  const handleDateConfirm = (date) => {
   
    
    if (currentDatePicker === 'checkIn') {
   
      setCheckInDate(date);
      // Ensure check-out date is after check-in date
      if (date >= checkOutDate) {
        const newCheckOutDate = new Date(date.getTime() + 24 * 60 * 60 * 1000);
        console.log('Adjusting check-out date to:', newCheckOutDate);
        setCheckOutDate(newCheckOutDate);
      }
    } else {
      console.log('Setting check-out date:', date);
      setCheckOutDate(date);
    }
    hideDatePicker();
  };

  const handleDateChange = (event, selectedDate) => {
    console.log('iOS Date change event:', event);
    console.log('iOS Selected date:', selectedDate);
    
    // On iOS, selectedDate is always provided
    if (selectedDate) {
      console.log('Setting temp date on iOS:', selectedDate);
      setTempDate(selectedDate);
    }
  };

  // Guest selection handlers
  const showGuestPicker = () => {
    setTempRoomCount(roomCount);
    setTempAdultCount(adultCount);
    setTempChildrenCount(childrenCount);
    setIsGuestPickerVisible(true);
  };

  const hideGuestPicker = () => {
    setIsGuestPickerVisible(false);
  };

  const handleGuestConfirm = () => {
    setRoomCount(tempRoomCount);
    setAdultCount(tempAdultCount);
    setChildrenCount(tempChildrenCount);
    hideGuestPicker();
  };

  const renderImageThumbnail = ({item, index}) => (
    <TouchableOpacity
      onPress={() => handleImagePress(index)}
      style={[
        styles.thumbnailContainer,
        selectedImageIndex === index && styles.selectedThumbnail,
      ]}>
      <Image source={{uri: item}} style={styles.thumbnailImage} />
    </TouchableOpacity>
  );

  const renderAmenity = ({item}) => (
    <View style={styles.amenityItem}>
      <Text style={styles.amenityText}>{item}</Text>
    </View>
  );

  const renderHighlight = ({item}) => (
    <View style={styles.highlightItem}>
      <Text style={styles.highlightBullet}>•</Text>
      <Text style={styles.highlightText}>{item}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      {/* Animated Header */}
      <Animated.View
        style={[
          styles.header,
          {
            backgroundColor: headerOpacity.interpolate({
              inputRange: [0, 1],
              outputRange: ['transparent', 'rgba(2,157,221,0.95)'],
            }),
          },
        ]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>

        <Animated.Text style={[styles.headerTitle, {opacity: headerOpacity}]}>
          {room.type}
        </Animated.Text>

        {/* 
        <TouchableOpacity style={styles.favoriteButton}>
          <Text style={styles.favoriteIcon}>♡</Text>
        </TouchableOpacity> */}
      </Animated.View>

      <Animated.ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {y: scrollY}}}],
          {useNativeDriver: false},
        )}
        scrollEventThrottle={16}>
        {/* Hero Image Section */}
        <Animated.View
          style={[
            styles.imageSection,
            {
              opacity: fadeAnim,
              transform: [{scale: imageScale}],
            },
          ]}>
          <Image
            source={{uri: roomData.images[selectedImageIndex]}}
            style={styles.roomImage}
            resizeMode="cover"
          />

          {/* Image Overlay */}
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.4)']}
            style={styles.imageGradient}
          />

          {/* Rating Badge
          <View style={styles.ratingBadgeDetail}>
            <Text style={styles.ratingText}>⭐ {room.rating || '4.8'}</Text>
            <Text style={styles.reviewText}>248 reviews</Text>
          </View> */}
 
          
        </Animated.View>

        {/* Image Thumbnails */}
        <Animated.View
          style={[
            styles.thumbnailsSection,
            {transform: [{translateY: slideAnim}]},
          ]}>
          <FlatList
            data={roomData.images || []}
            renderItem={renderImageThumbnail}
            keyExtractor={(item, index) => `image-${index}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.thumbnailsList}
          />
        </Animated.View>

        {/* Details Container */}
        <Animated.View
          style={[
            styles.detailsContainer,
            {
              opacity: fadeAnim,
              transform: [{translateY: detailsSlide}],
            },
          ]}>
          {/* Room Header */}
          <View style={styles.roomHeader}>
            <View style={styles.titleSection}>
              <Text style={styles.roomTitle}>{room.type}</Text>
              <Text style={styles.roomSubtitle}>{room.description}</Text>
            </View>
          </View>

          {/* Check-in/Check-out Times */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Check-in & Check-out</Text>
            <View style={styles.checkInOutContainer}>
              <View style={styles.checkInOutItem}>
                <Text style={styles.checkInOutLabel}>Check In</Text>
                <Text style={styles.checkInOutTime}>{room.checkInTime}</Text>
              </View>
              <View style={styles.checkInOutItem}>
                <Text style={styles.checkInOutLabel}>Check Out</Text>
                <Text style={styles.checkInOutTime}>{room.checkOutTime}</Text>
              </View>
            </View>
          </View>

          {/* Booking Search Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Book Your Stay</Text>
            <View style={styles.bookingCard}>
              {/* Date Selection */}
              <View style={styles.bookingRow}>
                
                <View style={styles.bookingContent}>
                  <Text style={styles.bookingLabel}>Select Dates</Text>
                  <Text style={styles.bookingValue}>
                    {formatDate(checkInDate)} – {formatDate(checkOutDate)}
                  </Text>
                </View>
                <View style={styles.editButtonsContainer}>
                  <TouchableOpacity 
                    style={[styles.editButton, styles.editButtonSmall]}
                    onPress={() => showDatePicker(true)}
                  >
                    <Text style={styles.editButtonText}>Check-in</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.editButton, styles.editButtonSmall]}
                    onPress={() => showDatePicker(false)}
                  >
                    <Text style={styles.editButtonText}>Check-out</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Guest Details */}
              <View style={styles.bookingRow}>
              
                <View style={styles.bookingContent}>
                  <Text style={styles.bookingLabel}>Guests</Text>
                  <Text style={styles.bookingValue}>
                    {roomCount} room · {adultCount} adults · {childrenCount > 0 ? childrenCount : 'No'} children
                  </Text>
                </View>
                <TouchableOpacity 
                  style={styles.editButton}
                  onPress={showGuestPicker}
                >
                  <Text style={styles.editButtonText}>Edit</Text>
                </TouchableOpacity>
              </View>

              {/* Search Button */}
                             <TouchableOpacity style={styles.searchButton} onPress={() => navigation.navigate('RoomPaymentDetails', {
                  room_id: room.id,
                  room_name: room.type,
                  room_price: room.price,
                  room_image: room.image,
                  room_amenities: room.amenities,
                  room_highlights: room.highlights,
                  room_description: room.description,
                  // Booking details
                  check_in_date: checkInDate,
                  check_out_date: checkOutDate,
                  room_count: roomCount,
                  adult_count: adultCount,
                  children_count: childrenCount,
                  total_nights: Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24)),
               })} >
                 <Text style={styles.searchButtonText}>Search</Text>
               </TouchableOpacity>
            </View>
          </View>

          {/* Amenities Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Amenities</Text>
            {room.type === 'The Suite' ? (
              // Categorized amenities for Suite
              <View>
                {/* 1st Bedroom */}
                <View style={styles.categorySection}>
                  <Text style={styles.categoryTitle}>1st Bedroom</Text>
                  <View style={styles.amenitiesList}>
                    {room.amenities
                      ?.filter(item => item.startsWith('1st Bedroom'))
                      .map((item, index) => (
                        <View key={`1st-bedroom-${index}-${item}`} style={styles.amenityItem}>
                          <Text style={styles.amenityText}>
                            {item.replace('1st Bedroom - ', '')}
                          </Text>
                        </View>
                      ))}
                  </View>
                </View>

                {/* 2nd Bedroom */}
                <View style={styles.categorySection}>
                  <Text style={styles.categoryTitle}>2nd Bedroom</Text>
                  <View style={styles.amenitiesList}>
                    {room.amenities
                      ?.filter(item => item.startsWith('2nd Bedroom'))
                      .map((item, index) => (
                        <View key={`2nd-bedroom-${index}-${item}`} style={styles.amenityItem}>
                          <Text style={styles.amenityText}>
                            {item.replace('2nd Bedroom - ', '')}
                          </Text>
                        </View>
                      ))}
                  </View>
                </View>

                {/* Others */}
                <View style={styles.categorySection}>
                  <Text style={styles.categoryTitle}>Others</Text>
                  <View style={styles.amenitiesList}>
                    {room.amenities
                      ?.filter(item => !item.startsWith('1st Bedroom') && !item.startsWith('2nd Bedroom'))
                      .map((item, index) => (
                        <View key={`others-${index}-${item}`} style={styles.amenityItem}>
                          <Text style={styles.amenityText}>{item}</Text>
                        </View>
                      ))}
                  </View>
                </View>
              </View>
            ) : (
              // Regular amenities for other rooms
              <FlatList
                data={room.amenities || []}
                renderItem={renderAmenity}
                keyExtractor={(item, index) => `amenity-${index}-${item}`}
                numColumns={2}
                scrollEnabled={false}
                contentContainerStyle={styles.amenitiesList}
              />
            )}
          </View>

          {/* Highlights Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>What's Included</Text>
            <FlatList
              data={room.highlights || []}
              renderItem={renderHighlight}
              keyExtractor={(item, index) => `highlight-${index}-${item}`}
              scrollEnabled={false}
            />
          </View>

          {/* Bottom Spacing */}
          <View style={styles.bottomSpacing} />
        </Animated.View>
      </Animated.ScrollView>

      {/* Date Picker Modal - iOS */}
      {Platform.OS === 'ios' && (
        <Modal
          isVisible={isDatePickerVisible}
          onBackdropPress={hideDatePicker}
          onBackButtonPress={hideDatePicker}
          style={styles.modal}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Select {currentDatePicker === 'checkIn' ? 'Check-in' : 'Check-out'} Date
              </Text>
            </View>
            
            <DateTimePicker
              value={tempDate}
              mode="date"
              display="spinner"
              onChange={handleDateChange}
              minimumDate={currentDatePicker === 'checkOut' ? checkInDate : new Date()}
              maximumDate={new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)} // 1 year from now
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalButton} onPress={hideDatePicker}>
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonPrimary]} 
                onPress={() => handleDateConfirm(tempDate)}
              >
                <Text style={[styles.modalButtonText, styles.modalButtonTextPrimary]}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}

      {/* Date Picker - Android (Native) */}
      {Platform.OS === 'android' && isDatePickerVisible && (
        <DateTimePicker
          value={tempDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            console.log('Android native picker event:', event);
            console.log('Android native picker selectedDate:', selectedDate);
            
            if (event.type === 'set' && selectedDate) {
              console.log('Android date confirmed:', selectedDate);
              setTempDate(selectedDate);
              handleDateConfirm(selectedDate);
            } else if (event.type === 'dismissed') {
              console.log('Android date picker dismissed');
              hideDatePicker();
            }
          }}
          minimumDate={currentDatePicker === 'checkOut' ? checkInDate : new Date()}
          maximumDate={new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)} // 1 year from now
        />
      )}

      {/* Guest Selection Modal */}
      <Modal
        isVisible={isGuestPickerVisible}
        onBackdropPress={hideGuestPicker}
        onBackButtonPress={hideGuestPicker}
        style={styles.modal}
      >
        <View style={styles.modalContentGuest}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Guests</Text>
          </View>
          
          {/* Rooms */}
          <View style={styles.guestRow}>
            <Text style={styles.guestLabel}>Number of Rooms</Text>
            <View style={styles.guestInputContainer}>
              <TouchableOpacity 
                style={styles.guestButton}
                onPress={() => {
                  const newCount = Math.max(1, parseInt(tempRoomCount) - 1);
                  setTempRoomCount(newCount.toString());
                }}
              >
                <Text style={styles.guestButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.guestCount}>{tempRoomCount}</Text>
              <TouchableOpacity 
                style={styles.guestButton}
                onPress={() => {
                  const newCount = Math.min(5, parseInt(tempRoomCount) + 1);
                  setTempRoomCount(newCount.toString());
                }}
              >
                <Text style={styles.guestButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Adults */}
          <View style={styles.guestRow}>
            <Text style={styles.guestLabel}>Number of Adults</Text>
            <View style={styles.guestInputContainer}>
              <TouchableOpacity 
                style={styles.guestButton}
                onPress={() => {
                  const newCount = Math.max(1, parseInt(tempAdultCount) - 1);
                  setTempAdultCount(newCount.toString());
                }}
              >
                <Text style={styles.guestButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.guestCount}>{tempAdultCount}</Text>
              <TouchableOpacity 
                style={styles.guestButton}
                onPress={() => {
                  const newCount = Math.min(10, parseInt(tempAdultCount) + 1);
                  setTempAdultCount(newCount.toString());
                }}
              >
                <Text style={styles.guestButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Children */}
          <View style={styles.guestRow}>
            <Text style={styles.guestLabel}>Number of Children</Text>
            <View style={styles.guestInputContainer}>
              <TouchableOpacity 
                style={styles.guestButton}
                onPress={() => {
                  const newCount = Math.max(0, parseInt(tempChildrenCount) - 1);
                  setTempChildrenCount(newCount.toString());
                }}
              >
                <Text style={styles.guestButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.guestCount}>{tempChildrenCount}</Text>
              <TouchableOpacity 
                style={styles.guestButton}
                onPress={() => {
                  const newCount = Math.min(8, parseInt(tempChildrenCount) + 1);
                  setTempChildrenCount(newCount.toString());
                }}
              >
                <Text style={styles.guestButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.modalButton} onPress={hideGuestPicker}>
              <Text style={styles.modalButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.modalButton, styles.modalButtonPrimary]} 
              onPress={handleGuestConfirm}
            >
              <Text style={[styles.modalButtonText, styles.modalButtonTextPrimary]}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Enhanced Footer */}
      {/* <Animated.View
        style={[styles.footer, {transform: [{translateY: bookButtonSlide}]}]}>
        <LinearGradient
          colors={['rgba(255,255,255,0.95)', '#ffffff']}
          style={styles.footerGradient}>
          <View style={styles.footerContent}>
            <View style={styles.priceInfo}>
              <Text style={styles.footerPrice}>{room.price || '₹4,500'}</Text>
              <Text style={styles.footerPriceUnit}>per night</Text>
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.bookButton}>
                <LinearGradient
                  colors={['#029DDD', '#0284C7']}
                  style={styles.bookGradient}>
                  <Text style={styles.bookText}>Book Now</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      </Animated.View> */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight + 10,
    paddingHorizontal: 20,
    paddingBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 100,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  backButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Satoshi-Bold',
    color: '#ffffff',
    flex: 1,
    textAlign: 'center',
  },
  favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  favoriteIcon: {
    fontSize: 20,
    color: '#EF4444',
  },
  scrollView: {
    flex: 1,
  },
  imageSection: {
    height: screenHeight * 0.4,
    position: 'relative',
  },
  roomImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E5E7EB',
  },
  imageGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
  },
  ratingBadgeDetail: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 100 : StatusBar.currentHeight + 60,
    right: 20,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
  },
  reviewText: {
    fontSize: 10,
    fontFamily: 'Satoshi-Regular',
    color: '#6B7280',
  },
  discountBadgeDetail: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 100 : StatusBar.currentHeight + 60,
    left: 20,
    backgroundColor: '#EF4444',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  discountText: {
    fontSize: 12,
    fontFamily: 'Satoshi-Bold',
    color: '#fff',
  },
  thumbnailsSection: {
    paddingVertical: 15,
    backgroundColor: '#fff',
  },
  thumbnailsList: {
    paddingHorizontal: 20,
  },
  thumbnailContainer: {
    marginRight: 12,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedThumbnail: {
    borderColor: '#029DDD',
  },
  thumbnailImage: {
    width: 60,
    height: 60,
    backgroundColor: '#F3F4F6',
  },
  detailsContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    paddingTop: 30,
    paddingHorizontal: 20,
  },
  roomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  titleSection: {
    flex: 1,
    marginRight: 16,
  },
  roomTitle: {
    fontSize: 26,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  roomSubtitle: {
    fontSize: 16,
    fontFamily: 'Satoshi-Regular',
    color: '#6B7280',
    lineHeight: 22,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  checkInOutContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  checkInOutItem: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  checkInOutLabel: {
    fontSize: 12,
    fontFamily: 'Satoshi-Regular',
    color: '#6B7280',
    marginBottom: 4,
  },
  checkInOutTime: {
    fontSize: 16,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
  },
  bookingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderBottomWidth: 3,
    borderBottomColor: '#FCD34D',
  },
  bookingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  bookingIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  bookingIcon: {
    fontSize: 20,
  },
  bookingContent: {
    flex: 1,
  },
  bookingLabel: {
    fontSize: 12,
    fontFamily: 'Satoshi-Regular',
    color: '#6B7280',
    marginBottom: 2,
  },
  bookingValue: {
    fontSize: 14,
    fontFamily: 'Satoshi-Medium',
    color: '#1F2937',
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  editButtonText: {
    fontSize: 12,
    fontFamily: 'Satoshi-Medium',
    color: '#6B7280',
  },
  editButtonsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginLeft: 10,
  },
  editButtonSmall: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  guestRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  guestLabel: {
    fontSize: 14,
    fontFamily: 'Satoshi-Medium',
    color: '#1F2937',
    flex: 1,
  },
  guestInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  guestButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  guestButtonText: {
    fontSize: 18,
    fontFamily: 'Satoshi-Bold',
    color: '#6B7280',
  },
  guestCount: {
    fontSize: 16,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    minWidth: 30,
    textAlign: 'center',
  },

  searchButton: {
    backgroundColor: '#029DDD',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  searchButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontFamily: 'Satoshi-Bold',
  },

  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  modalContentGuest: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  modalHeader: {
    alignItems: 'center',
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  modalButtonPrimary: {
    backgroundColor: '#029DDD',
    borderColor: '#029DDD',
  },
  modalButtonText: {
    fontSize: 16,
    fontFamily: 'Satoshi-Medium',
    color: '#6B7280',
  },
  modalButtonTextPrimary: {
    color: '#ffffff',
  },

  amenitiesList: {
    gap: 8,
  },
  categorySection: {
    marginBottom: 24,
  },
  categoryTitle: {
    fontSize: 18,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    marginBottom: 12,
    paddingLeft: 4,
  },
  amenityItem: {
    flex: 0.48,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  amenityText: {
    fontSize: 14,
    fontFamily: 'Satoshi-Medium',
    color: '#374151',
    flex: 1,
  },
  highlightItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  highlightBullet: {
    fontSize: 16,
    color: '#10B981',
    marginRight: 12,
    fontWeight: 'bold',
  },
  highlightText: {
    fontSize: 14,
    fontFamily: 'Satoshi-Regular',
    color: '#374151',
    flex: 1,
    lineHeight: 20,
  },
  bottomSpacing: {
    height: 100,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  footerGradient: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  footerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceInfo: {
    flex: 1,
  },
  footerPrice: {
    fontSize: 20,
    fontFamily: 'Satoshi-Bold',
    color: '#029DDD',
  },
  footerPriceUnit: {
    fontSize: 12,
    fontFamily: 'Satoshi-Regular',
    color: '#6B7280',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  bookButton: {
    borderRadius: 25,
    overflow: 'hidden',
  },
  bookGradient: {
    paddingHorizontal: 32,
    paddingVertical: 15,
    alignItems: 'center',
  },
  bookText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Satoshi-Bold',
  },
});

export default RoomDetails;
