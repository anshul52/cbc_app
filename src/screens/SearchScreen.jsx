import React, { useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Dimensions,
  Alert,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { API_URL } from '../configs/config';

import SearchTabIcon from '../assets/Booking/SearchTabIcon.svg';
import Profile from '../assets/Booking/Profile.svg';
import Notification from '../assets/Notification.svg';

const { width } = Dimensions.get('window');

// Static event data
const staticEvents = [
  {
    id: 'event1',
    name: 'New Year Celebration',
    type: 'event',
    image: require('../assets/Booking/promo.png'),
    date: '18 Feb 2025',
    time: '6:30 PM',
    description: 'The Great Room, Alto Asia',
  },
  {
    id: 'event2',
    name: 'Christmas Party',
    type: 'event',
    image: require('../assets/Booking/promo2.jpg'),
    date: '18 Feb 2025',
    time: '6:30 PM',
    description: 'The Great Room, Alto Asia',
  },
  {
    id: 'event3',
    name: 'Christmas Party',
    type: 'event',
    image: require('../assets/Booking/promo3.png'),
    date: '18 Feb 2025',
    time: '6:30 PM',
    description: 'The Great Room, Alto Asia',
  },
  {
    id: 'event4',
    name: 'Christmas Party',
    type: 'event',
    image: require('../assets/Booking/promo.png'),
    date: '18 Feb 2025',
    time: '6:30 PM',
    description: 'The Great Room, Alto Asia',
  },
];

const SearchResultItem = ({ item, onPress }) => {
  const isEvent = item.type === 'event';

  return (
    <View style={styles.resultCard}>
      <View
        style={{
          borderBottomWidth: 1,
          borderBottomColor: '#e5e5e5',
          marginBottom: 8,
        }}
      >
        <Text style={styles.resultTitle}>{item.name}</Text>
        <Text style={styles.resultDetails}>
          {isEvent
            ? `${item.time} | ${item.date} | ${
                item.description || 'The Great Room, Alto Asia'
              }`
            : `${item.capacity_text || 'Available'} | ${item.name}`}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.viewDetailsButton}
        onPress={() => onPress(item)}
      >
        <Text style={styles.viewDetailsText}>View Details</Text>
      </TouchableOpacity>
    </View>
  );
};

// Reusable SearchChip component
const SearchChip = ({ text, onPress, onDelete, showDelete = true }) => {
  return (
    <TouchableOpacity style={styles.searchChip} onPress={() => onPress(text)}>
      <Text style={styles.searchChipText} numberOfLines={1}>
        {text}
      </Text>
      {showDelete && (
        <TouchableOpacity
          style={styles.chipDeleteButton}
          onPress={() => onDelete(text)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.chipDeleteButtonText}>×</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const SearchScreen = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [facilities, setFacilities] = useState([]);
  const [filteredResults, setFilteredResults] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [popularSearches, setPopularSearches] = useState([
    'Tennis',
    'Swimming',
    'Badminton',
    'Events',
  ]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [userData, setUserData] = useState(null);
  const navigation = useNavigation();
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
  // Load recent searches from AsyncStorage
  const loadRecentSearches = useCallback(async () => {
    try {
      const saved = await AsyncStorage.getItem('recentSearches');
      if (saved) {
        setRecentSearches(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading recent searches:', error);
    }
  }, []);

  // Save search to recent searches
  const saveRecentSearch = useCallback(
    async query => {
      if (!query.trim()) return;

      try {
        const trimmedQuery = query.trim();
        const updated = [
          trimmedQuery,
          ...recentSearches.filter(s => s !== trimmedQuery),
        ].slice(0, 10);
        setRecentSearches(updated);
        await AsyncStorage.setItem('recentSearches', JSON.stringify(updated));
      } catch (error) {
        console.error('Error saving recent search:', error);
      }
    },
    [recentSearches],
  );

  // Delete recent search
  const deleteRecentSearch = useCallback(
    async search => {
      try {
        const updated = recentSearches.filter(s => s !== search);
        setRecentSearches(updated);
        await AsyncStorage.setItem('recentSearches', JSON.stringify(updated));
      } catch (error) {
        console.error('Error deleting recent search:', error);
      }
    },
    [recentSearches],
  );

  // Delete popular search
  const deletePopularSearch = useCallback(
    suggestion => {
      const updated = popularSearches.filter(s => s !== suggestion);
      setPopularSearches(updated);
    },
    [popularSearches],
  );

  // Fetch facilities from API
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
          type: 'facility',
          image: { uri: `${item.img_src}` },
          available: item.availability_status === '1',
          capacity_text: `${item.capacity} ${item.unit}`,
          facility_capacity: item.capacity,
          facility_unit: item.unit,
          is_free_access: item.is_free_acces === '1',
        }));

        setFacilities(mapped);
      }
    } catch (error) {
      console.error('Error fetching facilities:', error);
    }
  }, []);

  // Search through facilities and events
  const performSearch = useCallback(
    query => {
      if (!query.trim()) {
        setFilteredResults([]);
        return;
      }

      setSearching(true);

      const lowerQuery = query.toLowerCase();
      const allItems = [...facilities, ...staticEvents];

      const filtered = allItems.filter(
        item =>
          item.name.toLowerCase().includes(lowerQuery) ||
          (item.description &&
            item.description.toLowerCase().includes(lowerQuery)) ||
          (item.capacity_text &&
            item.capacity_text.toLowerCase().includes(lowerQuery)),
      );

      setFilteredResults(filtered);
      setSearching(false);
    },
    [facilities],
  );

  // Handle search input changes
  const handleSearchChange = useCallback(
    text => {
      setSearchQuery(text);
      performSearch(text);
    },
    [performSearch],
  );

  // Handle search submission
  const handleSearchSubmit = useCallback(() => {
    if (searchQuery.trim()) {
      saveRecentSearch(searchQuery);
    }
  }, [searchQuery, saveRecentSearch]);

  // Handle recent search selection
  const handleRecentSearchPress = useCallback(
    search => {
      setSearchQuery(search);
      performSearch(search);
    },
    [performSearch],
  );

  // Handle item selection
  const handleItemPress = useCallback(
    item => {
      if (item.type === 'event') {
        // Navigate to event details or show event info
        Alert.alert(
          'Event Details',
          `${item.name}\n\nDate: ${item.date}\nTime: ${item.time}\n\n${item.description}`,
        );
      } else {
        // Navigate to facility booking
        AsyncStorage.setItem('currentSelectedFacility', JSON.stringify(item));
        navigation.navigate('DateTime', { facility: item });
      }
    },
    [navigation],
  );

  useEffect(() => {
    fetchFacilities();
    loadRecentSearches();
  }, [fetchFacilities, loadRecentSearches]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {/* <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => navigation.navigate('ProfileSettings')}>
            <Image
              source={{ uri: userData?.user[0]?.profile_picture }}
              style={{ width: 36, height: 36, borderRadius: 18 }}
            />
          </TouchableOpacity>
        </View> */}
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Search</Text>
        </View>
        <TouchableOpacity
          style={styles.notificationButton}
          onPress={() => navigation.navigate('NotificationScreen')}
        >
          <Text style={styles.notificationIcon}>
            <Notification />
          </Text>
          <View style={styles.notificationBadge}>
            <Text style={styles.notificationBadgeText}>3</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <SearchTabIcon width={18} height={18} color="#6B7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search facilities..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={handleSearchChange}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => {
                setSearchQuery('');
                setFilteredResults([]);
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.clearButtonText}>×</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.content}>
        {loading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#029DDD" />
            <Text style={styles.loadingText}>Loading facilities...</Text>
          </View>
        ) : searchQuery.length === 0 ? (
          <View style={styles.mainContent}>
            {recentSearches.length > 0 && (
              <View style={styles.recentSection}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Recent Searches</Text>
                  <TouchableOpacity
                    onPress={() => {
                      setRecentSearches([]);
                      AsyncStorage.removeItem('recentSearches');
                    }}
                  >
                    <Text style={styles.clearAllText}>Clear All</Text>
                  </TouchableOpacity>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipsScrollContainer}
                  style={styles.chipsScrollView}
                >
                  {recentSearches.map((search, index) => (
                    <SearchChip
                      key={index}
                      text={search}
                      onPress={handleRecentSearchPress}
                      onDelete={deleteRecentSearch}
                      showDelete={true}
                    />
                  ))}
                </ScrollView>
              </View>
            )}
            <View style={styles.suggestionsSection}>
              <Text style={styles.sectionTitle}>Popular Searches</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsScrollContainer}
                style={styles.chipsScrollView}
              >
                {popularSearches.map(suggestion => (
                  <SearchChip
                    key={suggestion}
                    text={suggestion}
                    onPress={text => {
                      setSearchQuery(text);
                      performSearch(text);
                    }}
                    onDelete={text => {
                      deletePopularSearch(text);
                    }}
                    showDelete={true}
                  />
                ))}
              </ScrollView>
            </View>
          </View>
        ) : searching ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#029DDD" />
            <Text style={styles.loadingText}>Searching...</Text>
          </View>
        ) : filteredResults.length === 0 ? (
          <View style={styles.centerContainer}>
            <SearchTabIcon width={48} height={48} color="#D1D5DB" />
            <Text style={styles.noResultsTitle}>No Results Found</Text>
            <Text style={styles.noResultsSubtitle}>
              Try different keywords or check your spelling
            </Text>
          </View>
        ) : (
          <View style={styles.resultsContainer}>
            <View style={styles.resultsHeader}>
              <Text style={styles.resultsTitle}>Search Result</Text>
            </View>
            <FlatList
              data={filteredResults}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <SearchResultItem item={item} onPress={handleItemPress} />
              )}
              contentContainerStyle={styles.listContainer}
              showsVerticalScrollIndicator={false}
              style={styles.flatList}
            />
          </View>
        )}
      </View>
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
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  profileButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  headerTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
    fontFamily: 'Satoshi-Bold',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontFamily: 'Satoshi-Regular',
  },
  notificationButton: {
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
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    position: 'relative',
    top: 40,
  },
  searchInputContainer: {
    top: -40,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    marginLeft: 12,
    fontSize: 16,
    flex: 1,
    fontFamily: 'Satoshi-Regular',
    color: '#1F2937',
    paddingVertical: 0,
  },
  clearButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearButtonText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  centerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingHorizontal: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
    fontFamily: 'Satoshi-Medium',
    marginTop: 16,
  },
  mainContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    backgroundColor: '#FFFFFF',
  },
  recentSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
  },
  clearAllText: {
    fontSize: 14,
    color: 'black',
    borderBottomWidth: 1,
    borderBottomColor: 'black',
    fontFamily: 'Satoshi-Medium',
  },
  // New reusable chip styles
  chipsScrollView: {
    marginTop: 12,
  },
  chipsScrollContainer: {
    paddingRight: 20,
  },
  searchChip: {
    backgroundColor: 'rgba(237, 237, 237, 1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(237, 237, 237, 1)',
    minWidth: 80, // Ensure consistent minimum width
  },
  searchChipText: {
    fontSize: 14,
    color: '#374151',
    fontFamily: 'Satoshi-Medium',
    marginRight: 4,
  },
  chipDeleteButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipDeleteButtonText: {
    fontSize: 14,
    color: 'rgba(112, 112, 112, 1)',
    fontWeight: '600',
  },
  suggestionsSection: {
    marginBottom: 24,
  },
  resultsContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  resultsHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  resultsTitle: {
    fontSize: 16,
    fontFamily: 'Satoshi-Medium',
    color: '#1F2937',
    fontWeight: '600',
  },
  flatList: {
    flex: 1,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  resultCard: {
    backgroundColor: '#fcfcfc',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F5F5F5',
  },
  resultImage: {
    width: 56,
    height: 56,
    borderRadius: 12,
  },
  resultContent: {
    flex: 1,
    marginLeft: 16,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  resultTitle: {
    fontSize: 18,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    fontWeight: '600',
    marginBottom: 8,
  },
  resultDetails: {
    fontSize: 12,
    color: '#626977',
    fontFamily: 'Satoshi-Medium',
    marginBottom: 16,
  },
  viewDetailsButton: {
    backgroundColor: 'transparent',
    borderBottomWidth: 1,
    borderBottomColor: '#D1D5DB',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: 'center',
  },
  viewDetailsText: {
    fontSize: 14,
    color: '#374151',
    fontFamily: 'Satoshi-Bold',
    textAlign: 'center',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  facilityBadge: {
    backgroundColor: '#029DDD',
  },
  eventBadge: {
    backgroundColor: '#10B981',
  },
  typeText: {
    fontSize: 10,
    fontFamily: 'Satoshi-Medium',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  resultDate: {
    fontSize: 13,
    color: '#6B7280',
    fontFamily: 'Satoshi-Regular',
    marginBottom: 4,
  },
  resultDescription: {
    fontSize: 13,
    color: '#9CA3AF',
    fontFamily: 'Satoshi-Regular',
    lineHeight: 18,
  },
  resultCapacity: {
    fontSize: 13,
    color: '#6B7280',
    fontFamily: 'Satoshi-Regular',
    marginBottom: 6,
  },
  availabilityContainer: {
    alignSelf: 'flex-start',
  },
  availableColor: {
    color: '#029DDD',
    backgroundColor: 'rgba(2, 157, 221, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  unavailableColor: {
    color: '#F15B5B',
    backgroundColor: 'rgba(241, 91, 91, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  availabilityText: {
    fontSize: 11,
    fontFamily: 'Satoshi-Medium',
  },
  noResultsTitle: {
    fontSize: 20,
    fontFamily: 'Satoshi-Bold',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  noResultsSubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    fontFamily: 'Satoshi-Regular',
    lineHeight: 20,
  },
});

export default SearchScreen;
