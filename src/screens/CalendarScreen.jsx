import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import CalendarIcon from '../assets/Booking/CalendarIcon.svg';
import Notification from '../assets/Notification.svg';

const CalendarScreen = () => {
  const navigation = useNavigation();
  const [events, setEvents] = useState({ upcoming: [], past: [] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming');

  // API base URL
  const API_BASE_URL = 'https://api.cbcmemberships.sg';

  // Fetch events from API
  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${API_BASE_URL}/api/marketing/get-events`);
      const data = await response.json();
      console.log(data);
      if (data.success) {
        // Organize events by upcoming and past
        const now = new Date();
        const upcoming = [];
        const past = [];

        data.events.forEach(event => {
          const eventDate = new Date(event.date);

          if (eventDate >= now) {
            upcoming.push(event);
          } else {
            past.push(event);
          }
        });

        // Sort upcoming events by date (earliest first)
        upcoming.sort((a, b) => new Date(a.date) - new Date(b.date));

        // Sort past events by date (most recent first)
        past.sort((a, b) => new Date(b.date) - new Date(a.date));

        setEvents({ upcoming, past });
      } else {
        setError(data.message || 'Failed to fetch events');
      }
    } catch (error) {
      console.error('Error fetching events:', error);
      setError('Failed to fetch events. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Load events on component mount
  useEffect(() => {
    fetchEvents();
  }, []);

  // Handle pull to refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchEvents();
    setRefreshing(false);
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'Date not specified';
    const date = new Date(dateString);
    const day = date.getDate();
    const monthShort = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear();
    return `${day} ${monthShort} ${year}`;
  };

  // Get image source for event
  const getEventImage = (event) => {
    if (event.featured_image) {
      return { uri: API_BASE_URL + '/uploads/banners/' + event.featured_image };
    }
    // Fallback to default image
    return require('../assets/Booking/event1.jpg');
  };

  // Check if event is in the past
  const isEventPast = (eventDate) => {
    const now = new Date();
    const eventDateObj = new Date(eventDate);
    return eventDateObj < now;
  };

  // Event Card Component (keeping original design)
  const EventCard = ({ event }) => {
    const handleEventPress = () => {
      navigation.navigate('EventDetail', { event, isPast: isEventPast(event.date) });
    };

    return (
      <TouchableOpacity style={styles.eventCard} onPress={handleEventPress}>


        {/* Event Content */}
        <View style={styles.eventContent}>
          {/* Event Image */}
          <View style={{ padding: 10 }}>
            <Image
              source={getEventImage(event)}
              style={styles.eventImage}
              resizeMode="cover"
            />
          </View>

          <View style={styles.eventDetails}>
            <Text style={styles.eventTitle} numberOfLines={2}>
              {event.title}
            </Text>
            {/* Event Meta Info */}
            <View style={styles.eventMeta}>
              <Text style={styles.eventTime}>
                {event.time.substring(0, 8).trim() || 'TBD'}
              </Text>
              <Text style={styles.eventMetaSeparator}>|</Text>
              <Text style={styles.eventDate}>
                {formatDate(event.date)}
              </Text>
              <Text style={styles.eventMetaSeparator}>|</Text>
              <Text style={styles.eventLocation} numberOfLines={1}>
                {event.venue}
              </Text>
            </View>
          </View>

          {/* Divider */}

        </View>
        <View style={styles.eventDivider} />
        {/* View Details Button */}
        <Text style={styles.eventButton}>
          View Details
        </Text>
      </TouchableOpacity>

    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#029DDD" />
          <Text style={styles.loadingText}>Loading events...</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchEvents}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Events</Text>
        </View>
        <TouchableOpacity
          style={styles.notificationButton}
          onPress={() => navigation.navigate('NotificationScreen')}>
          <Text style={styles.notificationIcon}>
            <Notification />
          </Text>
          <View style={styles.notificationBadge}>
            <Text style={styles.notificationBadgeText}>3</Text>
          </View>
        </TouchableOpacity>
      </View>
      {/* <View style={styles.header}>
        <Text style={styles.headerTitle}>Events</Text>
      </View> */}

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'upcoming' && styles.activeTab]}
          onPress={() => setActiveTab('upcoming')}>
          <View style={{
            flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
            gap: 10,
          }}>
            <Text
              style={[
                styles.tabText,
                activeTab === 'upcoming' && styles.activeTabText,
              ]}>
              Upcoming
            </Text>
            <View style={styles.tabCount}>
              <Text style={styles.tabCountText}>{events['upcoming'].length}</Text>
            </View>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'past' && styles.activeTab]}
          onPress={() => setActiveTab('past')}>
          <View style={{
            flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
            gap: 10,
          }}>
            <Text
              style={[
                styles.tabText,
                activeTab === 'past' && styles.activeTabText,
              ]}>
              Past
            </Text>
            <View style={styles.tabCount}>
              <Text style={styles.tabCountText}>{events['upcoming'].length}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {events[activeTab].length > 0 ? (
          events[activeTab].map(event => (
            <EventCard key={event.id} event={event} />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <CalendarIcon width={64} height={64} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>No {activeTab} events</Text>
            <Text style={styles.emptySubtitle}>
              You don't have any {activeTab} events at the moment
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#24a8de',
  },
  header: {
    backgroundColor: '#24a8de',
    paddingTop: Platform.OS === 'ios' ? 60 : 30,
    paddingHorizontal: 20,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTextContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: 'Satoshi-Bold',
  },
  notificationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    backgroundColor: 'transparent',
    borderWidth: .5,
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
  headerTitle: {
    fontSize: 24,
    fontFamily: 'Satoshi-Bold',
    color: '#ffffff',
  },
  tabContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  tab: {
    paddingVertical: 12,
    marginRight: 24,
    paddingHorizontal: 25,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: 'rgba(0, 4, 232, 1)',
  },
  tabText: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'Satoshi-Medium',
    color: '#ffffff',
  },
  tabCount: {
    backgroundColor: 'rgba(241, 241, 241, 0.3)',
    padding: 7,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    aspectRatio: 1,
    minWidth: 35,
  },
  tabCountText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  activeTabText: {
    color: '#ffffff',
  },
  content: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    marginTop: 15,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: 'Satoshi-Regular',
    color: '#6B7280',
    marginTop: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    fontFamily: 'Satoshi-Medium',
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  errorText: {
    fontSize: 16,
    fontFamily: 'Satoshi-Medium',
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#029DDD',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Satoshi-Medium',
  },


  eventCard: {
    flexDirection: 'column',
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingBottom: 20,
  },

  eventImage: {
    width: 90,
    height: 90,
    borderRadius: 12,
  },

  eventContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 5,
  },

  eventDetails: {
    paddingVertical: 10,
    justifyContent: 'center',
    flex: 1,
  },

  eventTitle: {
    fontSize: 15,
    flexWrap: 'wrap',
    width: '100%',
    textTransform: 'capitalize',
    fontWeight: '700',
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    marginBottom: 6,
    lineHeight: 20,
  },

  eventMeta: {
    flexDirection: 'row',
    gap: 5,
    marginBottom: 10,
  },

  eventMetaSeparator: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: 'Satoshi-Medium',
    color: '#6B7280',
    marginBottom: 2,
  },

  eventDate: {
    fontSize: 13,
    fontFamily: 'Satoshi-Medium',
    color: '#6B7280',
    marginBottom: 2,
  },

  eventTime: {
    fontSize: 13,
    fontFamily: 'Satoshi-Medium',
    color: '#6B7280',
    marginBottom: 2,
  },

  eventLocation: {
    fontSize: 13,
    fontFamily: 'Satoshi-Regular',
    color: '#6B7280',
  },

  eventDivider: {
    height: 1,
    alignSelf: 'center',
    width: '95%',
    backgroundColor: '#E5E7EB',
    marginVertical: 10,
    marginBottom: 15,
  },

  eventButton: {
    width: 'fit-content',
    alignSelf: 'center',
    fontSize: 14,
    fontWeight: '600',
    borderBottomWidth: 1,
    paddingBottom: 10,
    borderBottomColor: '#E5E7EB',
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    textAlign: 'center',
  },

});

export default CalendarScreen;
