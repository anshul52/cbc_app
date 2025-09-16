import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  FlatList,
  BackHandler,
  Platform,
  Alert,
} from 'react-native';
import { API_URL } from '../../configs/config';
import { useNavigation } from '@react-navigation/native';
import PaymentStatusCard from '../../component/Profile/PaymentStatusCard';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BackHeader from '../../component/BackHeader';

const { width } = Dimensions.get('window');

const TransactionHistory = () => {
  const navigation = useNavigation();
  const [userData, setUserData] = useState(null);
  const [bookedDetails, setBookedDetails] = useState([]);
  const [activeTab, setActiveTab] = useState('success');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('userData')
      .then(userData => {
        if (userData) {
          const parsedData = JSON.parse(userData);
          setUserData(parsedData);
        } else {
          console.warn('No user data found');
        }
      })
      .catch(error => {
        // console.error('Error fetching user data:', error);
      });
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = await AsyncStorage.getItem('authToken');
        if (!token) {
          console.warn('No token found');
          return;
        }

        console.log('token::::', token);

        const response = await fetch(`${API_URL}/api/user/booked-details`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        // Handle both data.data and direct data response structures
        const finalData = data.data || data || [];
        console.log('finalData::::', finalData);
        setBookedDetails(finalData);
      } catch (error) {
        console.error('Failed to fetch booked details:', error);
        Alert.alert('Error', 'Unable to load booked facility details.');
      } finally {
        //
      }
    };

    fetchData();
  }, []);

  const renderTabButton = (tabName, label, count) => (
    <TouchableOpacity
      style={[
        styles.tabButton,
        activeTab === tabName && styles.activeTabButton,
      ]}
      onPress={() => setActiveTab(tabName)}
    >
      <Text
        style={[
          styles.tabButtonText,
          activeTab === tabName && styles.activeTabButtonText,
        ]}
      >
        {label}
      </Text>
      {activeTab === tabName && <View style={styles.tabUnderline} />}
    </TouchableOpacity>
  );

  const getFilteredData = () => {
    if (activeTab === 'success') {
      const successItems = bookedDetails.filter(
        item =>
          item.bookingStatus === 'confirmed' ||
          (item.paymentStatus === 'completed' &&
            item.bookingStatus !== 'failed'),
      );
      return successItems;
    } else if (activeTab === 'failed') {
      const failedItems = bookedDetails.filter(
        item =>
          item.bookingStatus === 'failed' || item.paymentStatus === 'failed',
      );
      return failedItems;
    } else if (activeTab === 'pending') {
      const pendingItems = bookedDetails.filter(
        item =>
          item.bookingStatus === 'pending' ||
          item.paymentStatus === 'pending' ||
          item.paymentStatus === 'not completed',
      );
      return pendingItems;
    }
    return bookedDetails;
  };

  const getTabCount = status => {
    if (status === 'success') {
      return bookedDetails.filter(
        item =>
          item.bookingStatus === 'confirmed' ||
          (item.paymentStatus === 'completed' &&
            item.bookingStatus !== 'failed'),
      ).length;
    } else if (status === 'failed') {
      return bookedDetails.filter(
        item =>
          item.bookingStatus === 'failed' || item.paymentStatus === 'failed',
      ).length;
    } else if (status === 'pending') {
      return bookedDetails.filter(
        item =>
          item.bookingStatus === 'pending' ||
          item.paymentStatus === 'pending' ||
          item.paymentStatus === 'not completed',
      ).length;
    }
    return 0;
  };

  const renderEmptyState = () => (
    <View style={styles.emptyStateContainer}>
      <Text style={styles.emptyStateText}>No History Available</Text>
      <Text style={styles.emptyStateSubtext}>
        {activeTab === 'success' && 'No confirmed bookings found'}
        {activeTab === 'failed' && 'No failed bookings found'}
        {activeTab === 'pending' && 'No pending transactions'}
      </Text>
    </View>
  );

  const fetchData = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        console.warn('No token found');
        return;
      }

      const response = await fetch(`${API_URL}/api/user/booked-details`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      // Handle both data.data and direct data response structures
      const finalData = data.data || data || [];
      setBookedDetails(finalData);
    } catch (error) {
      console.error('Failed to fetch booked details:', error);
      Alert.alert('Error', 'Unable to load booked facility details.');
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
  };

  return (
    <SafeAreaView style={styles.SafeAreaViewContainer}>
      <View style={styles.mainContainer}>
        <FlatList
          data={getFilteredData()}
          keyExtractor={(item, index) =>
            `${item.bookingId}-${item.facilityId}-${index}`
          }
          renderItem={({ item }) => (
            <PaymentStatusCard data={{ ...item, onRefresh: onRefresh }} />
          )}
          ListEmptyComponent={renderEmptyState}
          ListHeaderComponent={
            <>
              {/* Header */}
              <View style={styles.header}>
                <BackHeader
                  label="Transaction History"
                  onPress={() => navigation.goBack()}
                />
              </View>

              {/* Tab Buttons */}
              <View style={styles.tabContainer}>
                {renderTabButton('success', 'Success', getTabCount('success'))}
                {renderTabButton('failed', 'Failed', getTabCount('failed'))}
                {renderTabButton(
                  'pending',
                  'Cash Pending',
                  getTabCount('pending'),
                )}
              </View>

              {/* Section Title */}
              <View style={styles.section}>
                <Text style={styles.BookedFacilityText}>Booked Facility</Text>
              </View>
            </>
          }
          ListFooterComponent={<View style={{ paddingBottom: 100 }} />}
          contentContainerStyle={{ paddingBottom: 20 }}
          onRefresh={onRefresh}
          refreshing={refreshing}
        />

        {/* {LogoutButton} */}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  SafeAreaViewContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  mainContainer: {
    flex: 1,
    position: 'relative',
  },
  container: {
    paddingTop: 50,
    flex: 1,
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 10 : 20,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 30,
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  activeTabButton: {
    // No background styling for active tab
  },
  tabButtonText: {
    fontSize: 16,
    fontFamily: 'Satoshi-Regular',
    color: '#9CA3AF',
    textAlign: 'center',
  },
  activeTabButtonText: {
    color: '#1F2937',
    fontFamily: 'Satoshi-Medium',
    fontWeight: '600',
  },
  tabUnderline: {
    position: 'absolute',
    bottom: -1,
    left: '25%',
    right: '25%',
    height: 2,
    backgroundColor: '#1F2937',
    borderRadius: 1,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 20,
    marginTop: 10,
  },
  BookedFacilityText: {
    fontSize: 18,
    fontFamily: 'Satoshi-Medium',
    color: '#1F2937',
    fontWeight: '600',
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    marginTop: 100,
  },
  emptyStateText: {
    fontSize: 18,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    fontFamily: 'Satoshi-Regular',
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default TransactionHistory;
