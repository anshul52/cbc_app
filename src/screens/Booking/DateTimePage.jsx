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
} from 'react-native';
import BlackBottom from '../../assets/Booking/BlackBottom.svg';
import BlackUp from '../../assets/Booking/BlackUp.svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Back from '../../assets/Booking/Back.svg';
import Calendar from '../../assets/Booking/calendar.svg';
import { useNavigation } from '@react-navigation/native';
import CalendarComponent from '../../component/DateTimePageCompo/CalendarComponent';
import { API_URL } from '../../configs/config';

const getTodayDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const CourtSelector = ({
  facility,
  numberOfSlots,
  setNumberOfSlots,
  maxAvailableSlots,
  facility_slot,
  totalAvailableSlots,
  selectedCourt,
  setSelectedCourt,
  facilityDetails,
  selectedCourts = [],
  setSelectedCourts,
}) => {
  const handleCourtSelect = courtNumber => {
    if (selectedCourts.includes(courtNumber)) {
      // Remove court from selection
      setSelectedCourts(selectedCourts.filter(court => court !== courtNumber));
    } else {
      // Add court to selection
      setSelectedCourts([...selectedCourts, courtNumber]);
    }
    // Also update single court selection for backward compatibility
    setSelectedCourt(courtNumber);
  };

  const totalCourts = facilityDetails?.sportDetails?.facility_slot || 1;

  // Don't render court selector if there's only one court
  if (totalCourts <= 1) {
    return null;
  }

  const courtNumbers = Array.from({ length: totalCourts }, (_, i) => i + 1);

  return (
    <View style={styles.courtSelectorContainer}>
      <Text style={styles.sectionHeaderText}>Select Court</Text>
      <View style={styles.courtButtonsContainer}>
        {courtNumbers.map(courtNumber => (
          <TouchableOpacity
            key={courtNumber}
            style={[
              styles.courtButton,
              selectedCourts.includes(courtNumber) &&
                styles.selectedCourtButton,
            ]}
            onPress={() => handleCourtSelect(courtNumber)}
          >
            <Text
              style={[
                styles.courtButtonText,
                selectedCourts.includes(courtNumber) &&
                  styles.selectedCourtButtonText,
              ]}
            >
              {facility.facility_unit} {courtNumber}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const PriceCalculation = ({ selectedTimeSlots, facility }) => {
  if (selectedTimeSlots.length === 0) return null;

  // Group slots by date
  const groupedByDate = selectedTimeSlots.reduce((acc, slot) => {
    if (!acc[slot.date]) {
      acc[slot.date] = [];
    }
    acc[slot.date].push(slot);
    return acc;
  }, {});

  const calculateTotalAmount = () => {
    return selectedTimeSlots.reduce((sum, slot) => sum + slot.price, 0);
  };

  const formatDate = dateString => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <View style={styles.priceContainer}>
      <Text style={styles.sectionTitle}>Price Breakdown</Text>

      {Object.entries(groupedByDate).map(([date, slots], dateIndex) => (
        <View key={date} style={styles.dateGroup}>
          {slots.map((slot, index) => (
            <View key={index} style={styles.priceRow}>
              <View style={styles.timeCourtInfo}>
                <Text style={styles.priceTimeText}>{slot.time}</Text>
                <Text style={styles.courtNumberText}>
                  {facility.facility_unit} {slot.courtNumber}
                </Text>
              </View>
              <Text style={styles.priceAmountText}>
                {slot.price === 0 ? 'Free' : ` $ ${slot.price.toFixed(2)}`}
              </Text>
            </View>
          ))}

          <View style={styles.dateSubtotalRow}>
            <Text style={styles.subtotalText}>Subtotal</Text>
            <Text style={styles.subtotalAmountText}>
              $ {slots.reduce((sum, slot) => sum + slot.price, 0).toFixed(2)}
            </Text>
          </View>
        </View>
      ))}

      <View style={styles.totalRow}>
        <Text style={styles.totalText}>Total Amount</Text>
        <Text style={styles.totalAmountText}>
          {' '}
          $ {calculateTotalAmount().toFixed(2)}
        </Text>
      </View>
    </View>
  );
};

const DateTimePage = ({ route }) => {
  const navigation = useNavigation();
  const { facility } = route.params;
  const [facilities, setFacilities] = useState([]);
  const [currentFacilityIndex, setCurrentFacilityIndex] = useState(0);
  // const [selectedDate, setSelectedDate] = useState(new Date().getDate());
  const [selectedDate, setSelectedDate] = useState(getTodayDate());
  const [startTime, setStartTime] = useState('08:00 AM');
  const [endTime, setEndTime] = useState('09:00 AM');
  const [existingBookings, setExistingBookings] = useState([]);
  const [showStartTimeDropdown, setShowStartTimeDropdown] = useState(false);
  const [showEndTimeDropdown, setShowEndTimeDropdown] = useState(false);
  const [availableEndTimes, setAvailableEndTimes] = useState([]);
  const [facilityDetails, setFacilityDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPriceSummary, setShowPriceSummary] = useState(false);
  const [facility_slot, setFacility_slot] = useState(0);
  const [numberOfSlots, setNumberOfSlots] = useState(facility_slot);
  const [selectedCourt, setSelectedCourt] = useState(1);
  const [selectedCourts, setSelectedCourts] = useState([1]); // For multiple court selection

  // Add this state at the top with other states
  const [selectedTimeSlots, setSelectedTimeSlots] = useState([]);
  const [formattedBookings, setFormattedBookings] = useState([]); // Add this new state

  const [priceSummary, setPriceSummary] = useState({
    freeHours: 0,
    paidHours: 0,
    totalAmount: 0,
  });

  useEffect(() => {
    (async () => {
      // const value = await AsyncStorage.getItem('currentSelectedFacility');
      // const today = new Date();
      // console.log('new Date().getDate()', getTodayDate());
      setSelectedDate(getTodayDate());
    })();
  }, []);

  const convertTo12Hour = time24 => {
    const [hours, minutes] = time24.split(':');
    const period = hours >= 12 ? 'PM' : 'AM';
    const hours12 = hours % 12 || 12;
    return `${hours12}:${minutes} ${period}`;
  };

  const convertTo24Hour = time12 => {
    const [time, period] = time12.split(' ');
    let [hours, minutes] = time.split(':');
    hours = parseInt(hours);

    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;

    return `${hours.toString().padStart(2, '0')}:${minutes}:00`;
  };

  const handleDateSelection = dateString => {
    if (!dateString) return;

    const selectedDatee = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Prevent selecting past dates
    if (selectedDatee < today) {
      return;
    }

    // If selecting a different date, clear all selections
    if (selectedDate !== dateString) {
      setSelectedTimeSlots([]); // Clear selected time slots
      setFormattedBookings([]); // Clear formatted bookings
      console.log('Cleared selections for date change');
    }

    setSelectedDate(dateString);
    fetchFacilities(dateString);
  };

  const fetchFacilities = async dateString => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        console.warn('No token found');
        return;
      }

      // const facilityId = facilityId;
      const facilityId = +facility.id;
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/sports/sports-details-day-wise-and-facility-wise?date=${dateString}&facilityId=${facilityId}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (response.ok) {
        setFacilityDetails(data);
        console.log('data:::', data);
        setFacility_slot(data.sportDetails.facility_slot);

        // Reset times when facility details change
        if (data.sportDetails) {
          setExistingBookings(data.sportDetails.existing_bookings || []);
          const { open_time, close_time } = data.sportDetails;
          if (open_time && close_time) {
            setStartTime(convertTo12Hour(open_time));
            setEndTime(convertTo12Hour(open_time.replace('00:', '01:')));
          }
        }
      } else {
        // console.error('Failed to fetch:', data.message);
      }
    } catch (error) {
      // console.error('Error fetching facilities:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPriceForHour = hour => {
    const rule = facilityDetails.sportDetails.pricing_rules.find(r => {
      const startHour = parseInt(r.start_time.split(':')[0]);
      const endHour = parseInt(r.end_time.split(':')[0]);
      return hour >= startHour && hour < endHour;
    });
    return rule ? parseFloat(rule.price) : 0;
  };

  useEffect(() => {
    if (facilityDetails?.sportDetails) {
      const { open_time, close_time } = facilityDetails.sportDetails;

      // Convert facility times to hours
      const [openHour] = open_time.split(':').map(Number);
      const [closeHour] = close_time.split(':').map(Number);

      const slots = [];
      for (let hour = openHour; hour <= closeHour; hour++) {
        const time24 = `${hour.toString().padStart(2, '0')}:00:00`;
        slots.push(convertTo12Hour(time24));
      }

      // Set available times
      setAvailableEndTimes(slots);

      // Set initial start and end times
      const initialStartTime = convertTo12Hour(open_time);
      const nextHourAfterStart = `${(openHour + 1)
        .toString()
        .padStart(2, '0')}:00:00`;
      const initialEndTime = convertTo12Hour(nextHourAfterStart);

      setStartTime(initialStartTime);
      setEndTime(initialEndTime);
    }
  }, [facilityDetails]);

  useEffect(() => {
    if (startTime && endTime) {
      calculatePrice();
    }
  }, [endTime]);

  // Update price summary whenever selected time slots change
  useEffect(() => {
    calculatePriceSummaryFromSlots();
  }, [selectedTimeSlots]);

  const checkSlotAvailability = () => {
    if (!facilityDetails?.sportDetails) {
      return {
        hasConflict: false,
        availableSlots: 0,
        bookedSlots: 0,
        message: '',
        timeBreakdown: [],
      };
    }

    const { existing_bookings, facility_slot } = facilityDetails.sportDetails;

    // Format selected date to match API format
    const selectedDateFormatted = new Date(selectedDate).toLocaleDateString(
      'en-GB',
      {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      },
    );

    // Convert selected times to 24-hour format
    const selectedStartTime = convertTo24Hour(startTime);
    const selectedEndTime = convertTo24Hour(endTime);

    // Get start and end hours for iteration
    const startHour = parseInt(selectedStartTime.split(':')[0]);
    const endHour = parseInt(selectedEndTime.split(':')[0]);

    // Check availability for each hour in the selected range
    let timeBreakdown = [];
    let maxBookedSlotsInRange = 0;

    for (let hour = startHour; hour < endHour; hour++) {
      const hourStart = `${hour.toString().padStart(2, '0')}:00:00`;
      const hourEnd = `${(hour + 1).toString().padStart(2, '0')}:00:00`;

      // Find bookings that overlap with this specific hour
      const overlappingBookings = existing_bookings.filter(booking => {
        if (booking.booked_date_formatted !== selectedDateFormatted) {
          return false;
        }

        const bookingStart = booking.start_time;
        const bookingEnd = booking.end_time;

        // Check if booking overlaps with this hour
        return hourStart < bookingEnd && bookingStart < hourEnd;
      });

      // Calculate booked slots for this hour
      const bookedSlotsThisHour = overlappingBookings.reduce((sum, booking) => {
        return sum + (booking.booked_slot || 1);
      }, 0);

      const availableSlotsThisHour = facility_slot - bookedSlotsThisHour;

      timeBreakdown.push({
        hour: hour,
        hourRange: `${convertTo12Hour(hourStart)} - ${convertTo12Hour(
          hourEnd,
        )}`,
        bookedSlots: bookedSlotsThisHour,
        availableSlots: availableSlotsThisHour,
        isFullyBooked: availableSlotsThisHour === 0,
      });

      // Track the maximum booked slots in any hour of the range
      maxBookedSlotsInRange = Math.max(
        maxBookedSlotsInRange,
        bookedSlotsThisHour,
      );
    }

    // Find the minimum available slots across all hours (bottleneck)
    const minAvailableSlots = Math.min(
      ...timeBreakdown.map(t => t.availableSlots),
    );

    // Check if the requested number of slots can be accommodated
    const hasConflict = minAvailableSlots < numberOfSlots;

    // Generate detailed message
    let message = '';
    const fullyBookedHours = timeBreakdown.filter(t => t.isFullyBooked);
    const partiallyBookedHours = timeBreakdown.filter(
      t => t.bookedSlots > 0 && !t.isFullyBooked,
    );

    if (fullyBookedHours.length === timeBreakdown.length) {
      // All hours are fully booked
      message = `All ${facility_slot} slot${
        facility_slot > 1 ? 's are' : ' is'
      } booked for the entire selected time range.`;
    } else if (fullyBookedHours.length > 0) {
      // Some hours are fully booked
      const fullyBookedRanges = fullyBookedHours
        .map(h => h.hourRange)
        .join(', ');
      message = `Time slots ${fullyBookedRanges} are fully booked. Maximum ${minAvailableSlots} slot${
        minAvailableSlots !== 1 ? 's' : ''
      } available for your selected time range.`;
    } else if (partiallyBookedHours.length > 0) {
      // Some hours have partial bookings
      message = `Some time slots are partially booked. ${minAvailableSlots} slot${
        minAvailableSlots !== 1 ? 's' : ''
      } available for your entire selected time range.`;
    } else {
      // No bookings
      message = `All ${facility_slot} slot${
        facility_slot > 1 ? 's are' : ' is'
      } available for your selected time.`;
    }

    return {
      hasConflict,
      availableSlots: minAvailableSlots,
      bookedSlots: maxBookedSlotsInRange,
      message,
      totalSlots: facility_slot,
      timeBreakdown,
    };
  };

  const validateTimeSelection = () => {
    if (!facilityDetails?.sportDetails) return false;

    const { open_time, close_time } = facilityDetails.sportDetails;
    const [openHour] = open_time.split(':').map(Number);
    const [closeHour] = close_time.split(':').map(Number);

    const selectedStartHour = parseInt(
      convertTo24Hour(startTime).split(':')[0],
    );
    const selectedEndHour = parseInt(convertTo24Hour(endTime).split(':')[0]);

    // return (
    //   selectedStartHour >= openHour &&
    //   selectedEndHour <= closeHour &&
    //   selectedStartHour < selectedEndHour
    // );
    const isInRange =
      selectedStartHour >= openHour &&
      selectedEndHour <= closeHour &&
      selectedStartHour < selectedEndHour;

    if (!isInRange) return false;

    const slotCheck = checkSlotAvailability();
    return (
      isInRange &&
      numberOfSlots <= slotCheck.availableSlots &&
      numberOfSlots > 0
    );
  };

  // New validation function for selected time slots
  const validateSelectedTimeSlots = () => {
    // Must have at least one time slot selected
    if (selectedTimeSlots.length === 0) return false;

    // All selected slots should be valid (this is handled in the time slot selection logic)
    return true;
  };

  const calculatePrice = () => {
    if (!facilityDetails) return;

    const start24 = convertTo24Hour(startTime);
    const end24 = convertTo24Hour(endTime);

    let freeHours = 0;
    let paidHours = 0;
    let totalAmount = 0;

    // Calculate hours between start and end time
    const startHour = parseInt(start24.split(':')[0]);
    const endHour = parseInt(end24.split(':')[0]);

    for (let hour = startHour; hour < endHour; hour++) {
      const price = getPriceForHour(hour);
      if (price === 0) {
        freeHours++;
      } else {
        paidHours++;
        totalAmount += price;
      }
    }

    setPriceSummary({
      freeHours,
      paidHours,
      totalAmount,
    });
    setShowPriceSummary(true);
  };

  // New function to calculate price summary from selected time slots
  const calculatePriceSummaryFromSlots = () => {
    if (selectedTimeSlots.length === 0) {
      setPriceSummary({
        freeHours: 0,
        paidHours: 0,
        totalAmount: 0,
      });
      return;
    }

    let freeHours = 0;
    let paidHours = 0;
    let totalAmount = 0;

    selectedTimeSlots.forEach(slot => {
      if (slot.price === 0) {
        freeHours++;
      } else {
        paidHours++;
        totalAmount += slot.price;
      }
    });

    setPriceSummary({
      freeHours,
      paidHours,
      totalAmount,
    });
    setShowPriceSummary(selectedTimeSlots.length > 0);
  };

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    fetchFacilities(today);
  }, []);

  useEffect(() => {
    if (facilityDetails?.sportDetails) {
      const slotCheck = checkSlotAvailability();
      const maxAvailableSlots = Math.min(
        slotCheck.availableSlots,
        facility_slot,
      );
      setNumberOfSlots(Math.min(1, maxAvailableSlots)); // Start with 1 or 0 if none available
    }
  }, [facilityDetails, startTime, endTime, selectedDate]);

  useEffect(() => {
    if (startTime && endTime && facilityDetails?.sportDetails) {
      const slotCheck = checkSlotAvailability();
      const maxAvailableSlots = slotCheck.availableSlots;

      // If current selection exceeds available slots, reduce it
      if (numberOfSlots > maxAvailableSlots) {
        setNumberOfSlots(Math.max(1, maxAvailableSlots));
      }

      // Update maxSlots based on availability
      setFacility_slot(maxAvailableSlots);
    }
  }, [startTime, endTime, selectedDate]);

  const continueButton = (
    <View style={styles.bottomSummaryContainer}>
      <View style={styles.summaryInfo}>
        <Text style={styles.summaryAmount}>
          SGD {priceSummary.totalAmount.toFixed(2)}
        </Text>
        <Text style={styles.summaryDetails}>
          {selectedTimeSlots.length} Hours | Jan 10, 2025
        </Text>
      </View>
      <TouchableOpacity
        style={[
          styles.bookingButton,
          !validateSelectedTimeSlots() && styles.disabledButton,
        ]}
        disabled={!validateSelectedTimeSlots()}
        onPress={() => {
          const slotCheck = checkSlotAvailability();

          // Sort selected time slots chronologically
          const sortedTimeSlots = [...selectedTimeSlots].sort((a, b) => {
            const aHour = parseInt(a.time.split('-')[0]);
            const bHour = parseInt(b.time.split('-')[0]);
            return aHour - bHour;
          });

          // Get start time from first slot and end time from last slot
          const firstSlot = sortedTimeSlots[0];
          const lastSlot = sortedTimeSlots[sortedTimeSlots.length - 1];

          const startTime = firstSlot.time.split('-')[0] + ':00';
          const endTime = lastSlot.time.split('-')[1] + ':00';

          navigation.navigate('PaymentDetail', {
            facility,
            startTime,
            endTime,
            selectedTimeSlots: sortedTimeSlots,
            priceSummary,
            date: selectedDate,
            numberOfSlots,
            selectedCourt,
            facility_slot_Available: slotCheck.availableSlots,
            totalSlots: slotCheck.totalSlots,
            bookedSlots: slotCheck.bookedSlots,
            timeBreakdown: slotCheck.timeBreakdown,
            formattedBookings: formattedBookings,
            facility_unit: facility.facility_unit,
          });
        }}
      >
        <Text style={styles.bookingButtonText}>Booking Now!</Text>
      </TouchableOpacity>
    </View>
  );
  const slotCheck = checkSlotAvailability();
  const maxAvailableSlots = slotCheck.availableSlots;

  const getDayName = dateString => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const date = new Date(dateString);
    return days[date.getDay()];
  };

  const generateDateList = () => {
    const dates = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to midnight

    // Generate dates for next 7 days
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);

      // Format the date in YYYY-MM-DD format to avoid timezone issues
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const fullDate = `${year}-${month}-${day}`;

      dates.push({
        date: date.getDate(),
        month: date.toLocaleString('default', { month: 'long' }),
        fullDate: fullDate,
        isToday: i === 0,
        monthYear: `${date.toLocaleString('default', {
          month: 'long',
        })} ${date.getFullYear()}`,
      });
    }
    return dates;
  };

  // Scrollable Date Selector Component
  const ScrollableDateSelector = () => {
    const [currentMonth, setCurrentMonth] = useState('January');
    const dates = generateDateList();
    const scrollViewRef = React.useRef(null);

    const handleScroll = event => {
      const scrollX = event.nativeEvent.contentOffset.x;
      const dateWidth = 55; // width + marginHorizontal
      const currentIndex = Math.floor(scrollX / dateWidth);

      if (currentIndex >= 0 && currentIndex < dates.length) {
        const newMonth = dates[currentIndex].month;
        if (newMonth !== currentMonth) {
          setCurrentMonth(newMonth);
        }
      }
    };

    useEffect(() => {
      // Scroll to today's date initially
      if (scrollViewRef.current) {
        scrollViewRef.current.scrollTo({ x: 0, animated: true });
      }
    }, []);

    return (
      <View style={styles.calendarContainer}>
        <View style={styles.monthHeaderContainer}>
          <Text style={styles.monthHeading}>Month</Text>
        </View>
        <View style={styles.calendarHeader}>
          <TouchableOpacity style={styles.navButton}>
            <Text style={styles.navButtonText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.monthTitle}>{currentMonth}</Text>
          <TouchableOpacity style={styles.navButton}>
            <Text style={styles.navButtonText}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.daysOfWeekContainer}>
          <Text style={styles.dayOfWeekText}>Sun</Text>
          <Text style={styles.dayOfWeekText}>Mon</Text>
          <Text style={styles.dayOfWeekText}>Tue</Text>
          <Text style={styles.dayOfWeekText}>Wed</Text>
          <Text style={styles.dayOfWeekText}>Thu</Text>
          <Text style={styles.dayOfWeekText}>Fri</Text>
          <Text style={styles.dayOfWeekText}>Sat</Text>
        </View>

        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.dateScrollView}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          decelerationRate="fast"
        >
          {dates.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.scrollableDateItem,
                selectedDate === item.fullDate &&
                  styles.selectedScrollableDateItem,
              ]}
              onPress={() => handleDateSelection(item.fullDate)}
            >
              <Text
                style={[
                  styles.scrollableDayText,
                  selectedDate === item.fullDate &&
                    styles.selectedScrollableText,
                ]}
              >
                {getDayName(item.fullDate)}
              </Text>
              <Text
                style={[
                  styles.scrollableDateText,
                  selectedDate === item.fullDate &&
                    styles.selectedScrollableText,
                  item.isToday && styles.todayText,
                ]}
              >
                {item.date}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  const generateTimeSlots = () => {
    if (
      !facilityDetails?.sportDetails?.open_time ||
      !facilityDetails?.sportDetails?.close_time
    ) {
      return [];
    }

    // Convert open/close times to hours
    const openHour = parseInt(
      facilityDetails.sportDetails.open_time.split(':')[0],
    );
    const closeHour = parseInt(
      facilityDetails.sportDetails.close_time.split(':')[0],
    );

    const slots = [];
    // Start from opening hour and go until closing hour
    for (let i = openHour; i < closeHour; i++) {
      const startHour = i.toString().padStart(2, '0');
      const endHour = ((i + 1) % 24).toString().padStart(2, '0');
      slots.push(`${startHour}:00-${endHour}:00`);
    }
    return slots;
  };

  const handleTimeSlotSelect = timeSlot => {
    // Check if this time slot is already selected for this specific court and date
    const isSlotSelectedForCourtAndDate = selectedTimeSlots.some(
      slot =>
        slot.time === timeSlot &&
        slot.courtNumber === selectedCourt &&
        slot.date === selectedDate,
    );

    if (isSlotSelectedForCourtAndDate) {
      // Remove the slot for this specific court and date
      setSelectedTimeSlots(prev =>
        prev.filter(
          slot =>
            !(
              slot.time === timeSlot &&
              slot.courtNumber === selectedCourt &&
              slot.date === selectedDate
            ),
        ),
      );
      setFormattedBookings(prev =>
        prev.filter(
          booking =>
            !(
              booking.startTime === timeSlot.split('-')[0] + ':00' &&
              booking.courtNumber === selectedCourt &&
              booking.date === selectedDate
            ),
        ),
      );
      return; // Exit the function after unselecting
    }

    const calculateSlotPrice = timeSlot => {
      if (!facilityDetails?.sportDetails?.pricing_rules) return 0;
      const [startTime] = timeSlot.split('-');
      const hour = parseInt(startTime);
      const rule = facilityDetails.sportDetails.pricing_rules.find(r => {
        const startHour = parseInt(r.start_time.split(':')[0]);
        const endHour = parseInt(r.end_time.split(':')[0]);
        return hour >= startHour && hour < endHour;
      });
      return rule ? parseFloat(rule.price) : 0;
    };

    const price = calculateSlotPrice(timeSlot);
    const [startHour, endHour] = timeSlot.split('-');

    // Create formatted booking with simple time format
    const formattedBooking = {
      courtNumber: selectedCourt,
      startTime: `${startHour}:00`,
      endTime: `${endHour}:00`,
      date: selectedDate,
    };

    setSelectedTimeSlots(prev => [
      ...prev,
      {
        time: timeSlot,
        price: price,
        isPaid: price > 0,
        courtNumber: selectedCourt,
        date: selectedDate,
      },
    ]);

    setFormattedBookings(prev => [...prev, formattedBooking]);
  };

  // Add this useEffect to log the formatted bookings
  useEffect(() => {
    console.log('Formatted Bookings:', formattedBookings);
  }, [formattedBookings]);

  const getSlotAvailability = timeSlot => {
    if (!facilityDetails?.sportDetails?.existing_bookings || !timeSlot) {
      return {
        available: 1,
        total: 1,
      };
    }

    const [slotStart] = timeSlot.split('-');
    if (!slotStart) {
      return {
        available: 1,
        total: 1,
      };
    }

    const slotStartTime = `${slotStart}:00`;

    const selectedDateFormatted = new Date(selectedDate).toLocaleDateString(
      'en-GB',
      {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      },
    );

    // Track bookings for each court
    let bookedCourts = new Set();

    // Check existing bookings
    facilityDetails.sportDetails.existing_bookings.forEach(booking => {
      if (booking.booking_time_json) {
        try {
          const bookedSlots = JSON.parse(booking.booking_time_json);
          bookedSlots.forEach(slot => {
            if (
              slot.date === selectedDate &&
              slot.startTime === slotStartTime &&
              slot.courtNumber === selectedCourt
            ) {
              bookedCourts.add(slot.courtNumber);
            }
          });
        } catch (error) {
          console.log('Error parsing booking_time_json:', error);
        }
      }
    });

    // Check if we have already selected this slot for this court and date
    const isSelectedByUs = selectedTimeSlots.some(
      slot =>
        slot.time === timeSlot &&
        slot.courtNumber === selectedCourt &&
        slot.date === selectedDate,
    );

    // Calculate available slots
    const totalCourts = facilityDetails.sportDetails.facility_slot || 1;
    const bookedCount = bookedCourts.size;
    const availableSlots = totalCourts - bookedCount;

    return {
      available: isSelectedByUs || bookedCourts.has(selectedCourt) ? 0 : 1,
      total: totalCourts,
    };
  };

  const isTimeSlotSelected = timeSlot => {
    // Check if the time slot is selected for this specific court and date
    return selectedTimeSlots.some(
      slot =>
        slot.time === timeSlot &&
        slot.courtNumber === selectedCourt &&
        slot.date === selectedDate,
    );
  };

  const isTimeSlotAvailable = timeSlot => {
    const availability = getSlotAvailability(timeSlot);
    return availability.available > 0;
  };

  // Update the text display for slot availability
  const getSlotAvailabilityText = timeSlot => {
    const availability = getSlotAvailability(timeSlot);
    const totalCourts = facilityDetails?.sportDetails?.facility_slot || 1;
    const availableSlots = availability.available;

    return `${availableSlots}/${totalCourts} courts available`;
  };

  const TimeSelector = ({ selectedCourt }) => {
    const timeSlots = generateTimeSlots();

    if (!facilityDetails?.sportDetails) {
      return (
        <View style={styles.timeSelectorContainer}>
          <Text style={styles.sectionTitle}>Select Time Period</Text>
          <Text>Loading time slots...</Text>
        </View>
      );
    }

    return (
      <View style={styles.timeSelectorContainer}>
        <Text style={styles.sectionTitle}>Select Time Period</Text>
        <View style={styles.timeGrid}>
          {timeSlots.map((timeSlot, index) => {
            const availability = getSlotAvailability(timeSlot);
            const isAvailable = availability.available > 0;
            const isSelected = isTimeSlotSelected(timeSlot);
            const isFullyBooked = availability.available === 0 && !isSelected;

            return (
              <View key={index} style={styles.timeSlotWrapper}>
                <TouchableOpacity
                  style={[
                    styles.timeSlotButton,
                    isAvailable && !isFullyBooked && styles.availableTimeSlot,
                    isSelected && styles.selectedTimeSlot,
                    isFullyBooked && styles.fullyBookedTimeSlot,
                  ]}
                  onPress={() => {
                    if (isSelected || (isAvailable && !isFullyBooked)) {
                      handleTimeSlotSelect(timeSlot);
                    }
                  }}
                  disabled={!isAvailable && !isSelected}
                >
                  <Text
                    style={[
                      styles.timeSlotText,
                      isSelected && styles.selectedTimeSlotText,
                      isFullyBooked && styles.fullyBookedTimeSlotText,
                    ]}
                  >
                    {timeSlot}
                  </Text>
                </TouchableOpacity>
                {/* <Text style={[
                  styles.slotAvailabilityText,
                  isFullyBooked && styles.noSlotsAvailableText
                ]}>
                  {getSlotAvailabilityText(timeSlot)}
                </Text> */}
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  useEffect(() => {
    fetchAllFacilities();
  }, []);

  const fetchAllFacilities = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) return;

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
          available: item.availability_status === '1',
        }));
        setFacilities(mapped);
        const index = mapped.findIndex(f => f.id === facility.id);
        setCurrentFacilityIndex(index >= 0 ? index : 0);
      }
    } catch (error) {
      console.error('Error fetching facilities:', error);
    }
  };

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
            <Back width={16} height={16} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {facilityDetails?.sportDetails?.facility_name || 'Badminton Court'}
          </Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.mainContainer}>
          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.contentContainer}
            nestedScrollEnabled={true}
          >
            <ScrollableDateSelector />
            <CourtSelector
              facility={facility}
              numberOfSlots={numberOfSlots}
              setNumberOfSlots={setNumberOfSlots}
              maxAvailableSlots={maxAvailableSlots}
              facility_slot={facility_slot}
              totalAvailableSlots={facilityDetails?.sportDetails?.facility_slot}
              selectedCourt={selectedCourt}
              setSelectedCourt={setSelectedCourt}
              selectedCourts={selectedCourts}
              setSelectedCourts={setSelectedCourts}
              facilityDetails={facilityDetails}
            />
            <TimeSelector selectedCourt={selectedCourt} />

            <PriceCalculation
              selectedTimeSlots={selectedTimeSlots}
              facilityDetails={facilityDetails}
              facility={facility}
            />
          </ScrollView>

          {!showStartTimeDropdown && !showEndTimeDropdown && continueButton}
        </View>
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: '#00A0E0',
  },
  container: {
    flex: 1,
    // paddingHorizontal: 10,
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
    fontSize: 18,
    fontFamily: 'Inter_24pt-SemiBold',
    textAlign: 'center',
    flex: 1,
  },
  placeholder: {
    width: 40,
  },
  mainContainer: {
    flex: 1,
    position: 'relative',
  },
  content: {
    flex: 1,
    backgroundColor: 'white',
    marginTop: 45,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  contentContainer: {
    paddingTop: 20,
    paddingHorizontal: 10,
    paddingBottom: 100,
  },
  courtInfoCard: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    fontSize: 24,
    fontFamily: 'Inter_24pt-Medium',
    color: '#191D23',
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
  selectDateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 22,
    fontFamily: 'Satoshi-Bold',
    marginTop: 0,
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
  priceText: {
    color: '#FF9800',
    fontSize: 14,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 14,
    marginBottom: 16,
    fontFamily: 'Inter_24pt-SemiBold',
  },
  timeSelectionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeColumn: {
    width: '48%',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 12,
    paddingLeft: 15,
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
    fontSize: 16,
    fontFamily: 'Inter_24pt-Medium',
  },
  DropDownParentComponent: {
    position: 'absolute',
    top: 80,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    zIndex: 1000,
    // elevation: 15,
    paddingVertical: 15,
  },
  timeDropdownContainer: {
    borderRadius: 12,
    maxHeight: 130,
  },
  timeDropdownScroll: {
    maxHeight: 200,
  },
  timeOption: {
    paddingLeft: 15,
    paddingVertical: 6,
  },
  timeSlotContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  selectedTimeOption: {},
  timeText: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-Medium',
  },
  selectedTimeText: {
    fontSize: 16,
    color: '#00A0E0',
    fontWeight: '600',
  },
  freeTag: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  freeTagText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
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
    color: '#00A0E0',
  },
  bottomSummaryContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 1,
  },
  summaryInfo: {
    flex: 1,
  },
  summaryAmount: {
    fontSize: 24,
    fontFamily: 'Inter_24pt-Bold',
    color: '#000',
    marginBottom: 4,
  },
  summaryDetails: {
    fontSize: 12,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666',
  },
  bookingButton: {
    backgroundColor: '#029DDD',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  bookingButtonText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
  },
  calendarContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  monthHeaderContainer: {
    alignItems: 'center',
    marginBottom: 4,
  },
  monthHeading: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-Regular',
    color: '#626977',
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  monthTitle: {
    fontSize: 18,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#000',
  },
  navButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navButtonText: {
    fontSize: 18,
    color: '#666',
    fontWeight: 'bold',
  },
  daysOfWeekContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  dayOfWeekText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontFamily: 'Inter_24pt-Medium',
    color: '#666',
  },
  dateScrollView: {
    flexDirection: 'row',
  },
  scrollableDateItem: {
    width: 45,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 5,
    borderRadius: 8,
  },
  selectedScrollableDateItem: {
    backgroundColor: '#e1f3fb',
    borderWidth: 1,
    borderColor: '#029DDD',
  },
  scrollableDayText: {
    fontSize: 12,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666',
    marginBottom: 2,
  },
  scrollableDateText: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-Medium',
    color: '#000',
  },
  selectedScrollableText: {
    color: '#029DDD',
    fontWeight: 'bold',
  },
  todayText: {
    color: '#029DDD',
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: '#ccc',
    opacity: 0.7,
  },
  slotSelectionContainer: {
    marginBottom: 29,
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
  timeBreakdownContainer: {
    // backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  timeSlotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    // borderBottomWidth: 1,
    // borderBottomColor: '#e9ecef',
  },
  timeSlotText: {
    fontSize: 12,
    fontFamily: 'Inter_24pt-Medium',
    color: '#666',
    flex: 1,
  },
  slotStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slotStatusText: {
    fontSize: 12,
    fontFamily: 'Inter_24pt-Medium',
    marginRight: 8,
  },
  availableText: {
    color: '#28a745',
  },
  fullyBookedText: {
    color: '#dc3545',
  },
  fullyBookedBadge: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  fullyBookedBadgeText: {
    color: 'white',
    fontSize: 10,
    fontFamily: 'Inter_24pt-Medium',
  },
  dateContainer: {
    marginBottom: 20,
  },
  monthText: {
    fontSize: 14,
    fontFamily: 'Satoshi-Medium',
    marginBottom: 10,
    marginLeft: 5,
    color: '#191D23',
  },
  dateScrollView: {
    flexDirection: 'row',
    backgroundColor: '#FAFBFF',
  },
  dateItem: {
    width: 45,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 5,
    borderRadius: 8,
    fontWeight: 500,
    // backgroundColor: '#f5f5f5',
  },
  selectedDateItem: {
    backgroundColor: '#E4A853',
  },
  dayText: {
    fontSize: 12,
    fontFamily: 'Inter_24pt-Regular',
    color: '#000000',
    marginBottom: 2,
    fontWeight: 700,
  },
  dateText: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-Medium',
    color: '#7D7D7D',
    fontWeight: 700,
  },
  selectedText: {
    color: '#FFFFFF',
  },

  dateHeader: {
    flexDirection: 'column',
    backgroundColor: 'red',
  },
  dateHeaderText: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#000000',
    fontWeight: 700,
  },
  timeSelectorContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  timeSlotWrapper: {
    width: '32%',
    marginBottom: 12,
  },
  timeSlotButton: {
    width: '100%',
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  availableTimeSlot: {
    backgroundColor: '#F8F9FA',
    borderColor: '#E0E0E0',
  },
  selectedTimeSlot: {
    backgroundColor: '#e1f3fb',
    borderColor: '#029DDD',
    borderWidth: 1,
  },
  unavailableTimeSlot: {
    backgroundColor: '#FFEBEE',
    borderColor: '#FFCDD2',
  },
  fullyBookedTimeSlot: {
    backgroundColor: '#FFEBEE',
    borderColor: '#FFCDD2',
  },
  timeSlotText: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'Inter_24pt-Medium',
  },
  selectedTimeSlotText: {
    color: '#029DDD',
    fontWeight: 'bold',
  },
  unavailableTimeSlotText: {
    color: '#B71C1C',
  },
  fullyBookedTimeSlotText: {
    color: '#B71C1C',
  },
  slotAvailabilityText: {
    fontSize: 11,
    color: '#666',
    fontFamily: 'Inter_24pt-Regular',
    marginTop: 2,
  },
  noSlotsAvailableText: {
    color: '#FF4D4D',
    fontWeight: '500',
  },
  courtSelectorContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  sectionHeaderText: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#000000',
    marginBottom: 16,
  },
  courtButtonsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  courtButton: {
    width: '48%',
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#F8F9FA',
    marginBottom: 12,
  },
  selectedCourtButton: {
    backgroundColor: '#e1f3fb',
    borderColor: '#029DDD',
    borderWidth: 1,
  },
  courtButtonText: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#666',
  },
  selectedCourtButtonText: {
    color: 'black',
  },
  selectedSlotsContainer: {
    marginTop: 20,
    marginBottom: 10,
    padding: 15,
    backgroundColor: '#FAFBFF',
    borderRadius: 12,
  },
  selectedSlotsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10,
  },
  selectedSlotChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E2A640',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  selectedSlotText: {
    color: 'black',
    fontSize: 12,
    fontFamily: 'Inter_24pt-Medium',
    marginRight: 8,
  },
  removeSlotText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  priceContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  priceTimeText: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Regular',
    color: '#333333',
  },
  priceAmountText: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: 'black',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
    paddingTop: 10,
  },
  totalText: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#000000',
  },
  totalAmountText: {
    fontSize: 16,
    fontFamily: 'Inter_24pt-SemiBold',
    color: 'black',
  },
  fullyBookedTimeSlot: {
    backgroundColor: '#FFE5E5',
    borderWidth: 1,
    borderColor: '#FF4D4D',
  },
  fullyBookedTimeSlotText: {
    color: '#FF4D4D',
    fontWeight: '500',
  },
  dateGroup: {
    // marginBottom: 15,
    // borderBottomWidth: 1,
    // borderBottomColor: '#E0E0E0',
    // paddingBottom: 10,
  },
  dateHeader: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-SemiBold',
    color: '#191D23',
    marginBottom: 10,
    backgroundColor: '#F5F5F5',
    padding: 8,
    borderRadius: 8,
  },
  timeCourtInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  courtNumberText: {
    fontSize: 12,
    fontFamily: 'Inter_24pt-Medium',
    color: '#666666',
    backgroundColor: '#E8E8E8',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  dateSubtotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    marginTop: 5,
  },
  subtotalText: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-Medium',
    color: '#666666',
  },
  subtotalAmountText: {
    fontSize: 14,
    fontFamily: 'Inter_24pt-SemiBold',
    color: 'black',
  },
  availableCourtsText: {
    fontSize: 12,
    fontFamily: 'Inter_24pt-Regular',
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
});

export default DateTimePage;
