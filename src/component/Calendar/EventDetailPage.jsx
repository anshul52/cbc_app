import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Image,
  Dimensions,
  Platform,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import BackBlack from '../../assets/Booking/BackBlack.svg';
import BackWhite from '../../assets/Booking/BackWhite.png';

const { width } = Dimensions.get('window');

const EventDetailPage = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { event, isPast } = route.params;
  const eventData = event;

  // Check if event is in the past (fallback if isPast not passed)
  const isEventPast = isPast !== undefined ? isPast : new Date(eventData.date) < new Date();

  if (!eventData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>No event data available</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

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
    const API_BASE_URL = 'https://api.cbcmemberships.sg';

    if (event.featured_image) {
      return { uri: API_BASE_URL + '/uploads/banners/' + event.featured_image };
    }
    // Fallback to default image
    return require('../../assets/Booking/event1.jpg');
  };

  // Get price display text
  const getPriceDisplay = (price) => {
    if (price === 0) {
      return 'Free';
    }
    return `$${price}`;
  };

  // Get capacity display text
  const getCapacityDisplay = (capacity) => {
    return `${capacity} capacity`;
  };

  // Get status display
  const getStatusDisplay = (event) => {
    if (!event.status) return 'Not specified';

    const statusColors = {
      'Upcoming': '#00B1DE',
      'Open': '#10B981',
      'Full': '#F59E0B',
      'In Progress': '#3B82F6',
      'Completed': '#6B7280',
      'Cancelled': '#EF4444',
      'Draft': '#9CA3AF'
    };

    return {
      text: event.status,
      color: statusColors[event.status] || '#6B7280'
    };
  };

  const handleBookNow = () => {
    if (isEventPast) {
      Alert.alert('Event Ended', 'This event has already ended and cannot be booked.');
      return;
    }

    if (eventData.capacity - eventData.registrations > 0) {
      navigation.navigate('EventBooking', { eventData });
    }
  };

  const handleContact = () => {
    // Implement contact functionality
    console.log('Contact organizer for event:', eventData.id);
  };

  const statusInfo = getStatusDisplay(eventData);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Header Image */}
        <View style={styles.imageContainer}>
          <Image
            source={getEventImage(eventData)}
            style={styles.eventImage}
          />
          <View style={styles.bannerOverlay} />
          <View style={styles.imageOverlay}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Image source={BackWhite} style={styles.backButtonImage} />
              <Text style={styles.backButtonText}>
                Events
              </Text>
            </TouchableOpacity>

            <View style={styles.headerActions}>
              {/* Past Event Badge */}
              {isEventPast && (
                <View style={styles.pastEventBadge}>
                  <Text style={styles.pastEventText}>Past Event</Text>
                </View>
              )}
              {/* Status Badge */}
              {/* <View style={[styles.statusBadge, { backgroundColor: statusInfo.color }]}>
                <Text style={styles.statusText}>{statusInfo.text}</Text>
              </View> */}
            </View>
          </View>
        </View>

        {/* Event Content */}
        <View style={styles.contentContainer}>
          {/* Event Header */}
          <View style={styles.eventHeader}>
            {/* Event Type Badge */}
            {/* <View style={styles.categoryContainer}>
              <Text style={styles.category}>{eventData.type || 'Event'}</Text>
            </View> */}

            <Text style={styles.eventTitle}>{eventData.title}</Text>

            <View style={styles.eventMeta}>
              <View style={styles.metaItem}>
                <Text style={styles.metaText}>{formatDate(eventData.date)}</Text>
              </View>
              {eventData.time && (
                <>
                  <Text style={styles.eventMetaSeparator}>|</Text>
                  <View style={styles.metaItem}>
                    <Text style={styles.metaText}>{eventData.time.substring(0, 8).trim()}</Text>
                  </View>
                </>
              )}
              <Text style={styles.eventMetaSeparator}>|</Text>
              <View style={styles.metaItem}>
                <Text style={styles.metaText}>{eventData.venue}</Text>
              </View>
            </View>
          </View>

          {/* Description */}
          {eventData.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About This Event</Text>
              <View style={styles.descriptionContainer}>
                <Text style={styles.description}>
                  {eventData.description}
                </Text>
              </View>
            </View>
          )}

          {/* Pricing & Capacity Section */}
          <View style={styles.section}>
            {/* <Text style={styles.sectionTitle}>Pricing & Capacity</Text> */}

            {/* Pricing and Capacity Cards */}
            <View style={styles.pricingAndCapacityContainer}>
              <View style={styles.pricingCard}>
                <Text style={styles.pricingCardTitle}>Price</Text>
                <Text style={styles.pricingCardSubtitle}>Contact for Pricing</Text>
              </View>
              <View style={styles.pricingCard}>
                <Text style={styles.capacityCardTitle}>Capacity</Text>
                <Text style={styles.capacityCardSubtitle}>Limited Capacity</Text>
              </View>
            </View>


            {/* <View style={styles.pricingContainer}>
              <View style={styles.pricingCard}>
                <View style={styles.pricingCardTopBorder} />
                <View style={styles.pricingHeader}>

                  <Text style={styles.pricingLabel}>Member Price</Text>
                </View>
                <Text style={styles.pricingValue}>
                  {getPriceDisplay(eventData.member_price)}
                </Text>
                <Text style={styles.pricingSubtext}>Exclusive for members</Text>
              </View>

              <View style={styles.pricingCard}>
                <View style={styles.pricingCardTopBorder} />
                <View style={styles.pricingHeader}>

                  <Text style={styles.pricingLabel}>Guest Price</Text>
                </View>
                <Text style={styles.pricingValue}>
                  {getPriceDisplay(eventData.guest_price)}
                </Text>
                <Text style={styles.pricingSubtext}>For non-members</Text>
              </View>
            </View> */}

            {/* Capacity & Registration */}
            {/* <View style={styles.capacityContainer}>
              <View style={styles.capacityCard}>
                <View style={styles.capacityCardTopBorder} />
                <View style={styles.capacityHeader}>
                 
                  <Text style={styles.capacityLabel}>Capacity</Text>
                </View>
                <Text style={styles.capacityValue}>
                  {getCapacityDisplay(eventData.capacity)}
                </Text>
                <View style={styles.capacityBar}>
                  <View 
                    style={[
                      styles.capacityFill, 
                      { width: `${Math.min((eventData.registrations / eventData.capacity) * 100, 100)}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.capacitySubtext}>
                  {eventData.registrations} of {eventData.capacity} spots filled
                </Text>
              </View>
              
              <View style={styles.availabilityCard}>
                <View style={styles.availabilityCardTopBorder} />
                <View style={styles.availabilityHeader}>
                  
                  <Text style={styles.availabilityLabel}>Availability</Text>
                </View>
                <Text style={styles.availabilityValue}>
                  {eventData.capacity - eventData.registrations} spots left
                </Text>
                <View style={styles.availabilityStatus}>
                  <View style={[
                    styles.availabilityDot,
                    { backgroundColor: eventData.capacity - eventData.registrations > 0 ? '#10B981' : '#EF4444' }
                  ]} />
                  <Text style={[
                    styles.availabilityStatusText,
                    { color: eventData.capacity - eventData.registrations > 0 ? '#10B981' : '#EF4444' }
                  ]}>
                    {eventData.capacity - eventData.registrations > 0 ? 'Available' : 'Full'}
                  </Text>
                </View>
              </View>
            </View> */}
          </View>

          {/* Rich Content */}
          {eventData.content && (
            // Hidden for now
            <View style={[styles.section, { display: 'none' }]}>
              <Text style={styles.sectionTitle}>Event Details</Text>
              <View style={styles.contentBox}>
                <Text style={styles.contentText}>
                  {eventData.content.replace(/<[^>]*>/g, '')} {/* Strip HTML tags for display */}
                </Text>
              </View>
            </View>
          )}

          {/* Event Information Grid */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Event Information</Text>

            {/* Past Event Message */}
            {isEventPast && (
              <View style={styles.pastEventMessage}>
                <Text style={styles.pastEventMessageText}>
                  This event has already ended. You can view the details but cannot make new bookings.
                </Text>
              </View>
            )}

            <View style={styles.infoGrid}>
              <View style={styles.infoGridItem}>
                <Text style={styles.infoGridLabel}>Event Type</Text>
                <Text style={styles.infoGridValue}>{eventData.type || 'Not specified'}</Text>
              </View>
              <View style={styles.infoGridItem}>
                <Text style={styles.infoGridLabel}>Status</Text>
                <View style={[styles.statusIndicator, { backgroundColor: statusInfo.color }]}>
                  <Text style={styles.statusIndicatorText}>{statusInfo.text}</Text>
                </View>
              </View>
              <View style={styles.infoGridItem}>
                <Text style={styles.infoGridLabel}>Event ID</Text>
                <Text style={styles.infoGridValue}>#{eventData.id}</Text>
              </View>
              <View style={styles.infoGridItem}>
                <Text style={styles.infoGridLabel}>Created</Text>
                <Text style={styles.infoGridValue}>
                  {eventData.created_at ? formatDate(eventData.created_at) : 'Not available'}
                </Text>
              </View>
            </View>
          </View>

          {/* Location Details */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Location Details</Text>
            <View style={styles.locationCard}>
              <View style={styles.locationIconContainer}>
                <View style={styles.locationIconDot} />
              </View>
              <View style={styles.locationInfo}>
                <Text style={styles.locationName}>
                  {eventData.venue}
                </Text>
                <Text style={styles.locationAddress}>
                  {eventData.venue} • {eventData.type} Event
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.contactButton} onPress={handleContact}>
          <Text style={styles.contactButtonText}>Contact</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.bookButton,
            (eventData.capacity - eventData.registrations <= 0 || isEventPast) && styles.bookButtonDisabled
          ]}
          onPress={handleBookNow}
          disabled={eventData.capacity - eventData.registrations <= 0 || isEventPast}
        >
          <Text style={styles.bookButtonText}>
            {isEventPast ? 'Event Ended' : 'Book Now'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollContainer: {
    paddingBottom: 80,
  },
  imageContainer: {
    position: 'relative',
    height: 220,
  },
  eventImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  bannerOverlay: {
    position: 'absolute',
    opacity: 0.5,
    backgroundColor: 'black',
    width: '100%',
    height: '100%',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    fontFamily: 'Satoshi-Medium',
  },
  backButtonImage: {
    width: 25,
    height: 25,
    resizeMode: 'cover',
    aspectRatio: 1,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontFamily: 'Satoshi-Medium',
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  eventHeader: {
    marginBottom: 20,
  },
  categoryContainer: {
    alignSelf: 'flex-start',
    backgroundColor: '#00B1DE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
    shadowColor: '#00B1DE',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  category: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Satoshi-Medium',
    letterSpacing: 0.3,
  },
  eventTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 16,
    lineHeight: 30,
    fontFamily: 'Inter_24pt-Bold',
    letterSpacing: -0.3,
  },
  eventMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  eventMetaSeparator: {
    fontSize: 18,
    opacity: 0.3,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metaIconContainer: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  metaIconDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#00B1DE',
  },
  metaText: {
    fontSize: 15,
    color: '#4A5568',
    fontFamily: 'Satoshi-Medium',
    fontWeight: '500',
  },
  pricingAndCapacityContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  pricingCard: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#fcfdfd',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 1,
    borderColor: '#F1F5F9',
  },
  pricingCardTitle: {
    fontSize: 12,
    fontFamily: 'Satoshi-Medium',
    fontWeight: '500',
    color: '#4A5568',
  },
  pricingCardSubtitle: {
    fontSize: 16,
    flexWrap: 'nowrap',
    fontFamily: 'Satoshi-Medium',
    fontWeight: '800',
    color: 'black',
  },
  capacityCard: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    backgroundColor: '#fcfdfd',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 1,
    borderColor: '#F1F5F9',
  },
  capacityCardTitle: {
    fontSize: 12,
    fontFamily: 'Satoshi-Medium',
    fontWeight: '500',
    color: '#4A5568',
  },
  capacityCardSubtitle: {
    fontSize: 16,
    flexWrap: 'nowrap',
    fontFamily: 'Satoshi-Medium',
    fontWeight: '800',
    color: 'black',
  },
  pricingContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  pricingCardTopBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#00B1DE',
    opacity: 0.8,
  },
  pricingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  pricingIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pricingIcon: {
    fontSize: 20,
    color: '#00B1DE',
  },
  pricingIconText: {
    fontSize: 16,
    color: '#00B1DE',
    fontWeight: '700',
    fontFamily: 'Satoshi-Bold',
  },
  pricingLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'Satoshi-Medium',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  pricingValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: 'Satoshi-Medium',
    marginBottom: 4,
  },
  pricingSubtext: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'Satoshi-Regular',
    fontWeight: '400',
  },
  capacityContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  capacityCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    position: 'relative',
    overflow: 'hidden',
  },
  capacityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  capacityIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  capacityIcon: {
    fontSize: 20,
    color: '#00B1DE',
  },
  capacityIconText: {
    fontSize: 16,
    color: '#00B1DE',
    fontWeight: '700',
    fontFamily: 'Satoshi-Bold',
  },
  capacityLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'Satoshi-Medium',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  capacityValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: 'Satoshi-Medium',
    marginBottom: 4,
  },
  capacityBar: {
    width: '100%',
    height: 10,
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    marginBottom: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  capacityFill: {
    height: '100%',
    borderRadius: 6,
    backgroundColor: '#00B1DE',
    shadowColor: '#00B1DE',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  capacitySubtext: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'Satoshi-Regular',
    fontWeight: '400',
  },
  availabilityCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    position: 'relative',
    overflow: 'hidden',
  },
  availabilityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  availabilityIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  availabilityIcon: {
    fontSize: 20,
    color: '#00B1DE',
  },
  availabilityIconText: {
    fontSize: 16,
    color: '#00B1DE',
    fontWeight: '700',
    fontFamily: 'Satoshi-Bold',
  },
  availabilityLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontFamily: 'Satoshi-Medium',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  availabilityValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: 'Satoshi-Medium',
    marginBottom: 4,
  },
  availabilityStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  availabilityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  availabilityStatusText: {
    fontSize: 12,
    fontFamily: 'Satoshi-Medium',
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
    fontFamily: 'Inter_24pt-SemiBold',
    letterSpacing: -0.2,
  },
  descriptionContainer: {
    borderColor: '#E2E8F0',
  },

  description: {
    fontSize: 16,
    lineHeight: 22,
    fontFamily: 'Satoshi-Regular',
    fontWeight: '600',
    letterSpacing: 0,
    color: '#4A5568',
    textAlign: 'auto',
    marginBottom: 12,
  },
  contentBox: {
    backgroundColor: '#F0F9FF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  contentText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#1E40AF',
    fontFamily: 'Satoshi-Regular',
    fontWeight: '400',
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  infoGridItem: {
    flex: 1,
    minWidth: '48%',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  infoGridLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 6,
    fontFamily: 'Satoshi-Medium',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  infoGridValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    fontFamily: 'Satoshi-Medium',
  },
  statusIndicator: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusIndicatorText: {
    fontSize: 11,
    color: '#fff',
    fontFamily: 'Satoshi-Medium',
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  locationCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  locationIconContainer: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  locationIconDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#00B1DE',
  },
  locationInfo: {
    flex: 1,
  },
  locationName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
    fontFamily: 'Satoshi-Medium',
  },
  locationAddress: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    fontFamily: 'Satoshi-Regular',
    fontWeight: '400',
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
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 6,
  },
  contactButton: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  contactButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#4A5568',
    fontFamily: 'Satoshi-Medium',
  },
  bookButton: {
    flex: 2,
    backgroundColor: '#00B1DE',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#00B1DE',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  bookButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
    fontFamily: 'Satoshi-Medium',
  },
  bookButtonDisabled: {
    backgroundColor: '#E2E8F0',
    opacity: 0.7,
    shadowOpacity: 0,
    elevation: 0,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 16,
    fontFamily: 'Satoshi-Medium',
  },

  capacityCardTopBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#10B981',
    opacity: 0.8,
  },
  availabilityCardTopBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#6366F1',
    opacity: 0.8,
  },
  pastEventBadge: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  pastEventText: {
    fontSize: 12,
    color: '#fff',
    fontFamily: 'Satoshi-Medium',
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  pastEventMessage: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    alignSelf: 'center',
    width: '100%',
    borderWidth: 1,
    borderColor: '#FDA4A4',
  },
  pastEventMessageText: {
    fontSize: 14,
    color: '#991B1B',
    fontFamily: 'Satoshi-Regular',
    fontWeight: '400',
    textAlign: 'center',
  },
});

export default EventDetailPage;
