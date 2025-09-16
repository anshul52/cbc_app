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
} from 'react-native';
import { API_URL } from '../../../configs/config';

import BackBlack from '../../../assets/Booking/BackBlack.svg';
import RedBackArrow from '../../../assets/Booking/RedBackArrow.svg';
import { useNavigation } from '@react-navigation/native';
import DummyProfile from '../../../assets/Booking/DummyProfile.svg';
import PaymentStatusCard from '../../../component/Profile/PaymentStatusCard';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const TransactionHistory = () => {
  const navigation = useNavigation();
  const [userData, setUserData] = useState(null);
  const [bookedDetails, setBookedDetails] = useState([]);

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
        console.log('response::::', data);

        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }
        setBookedDetails(data.data);
      } catch (error) {
        console.error('Failed to fetch booked details:', error);
        Alert.alert('Error', 'Unable to load booked facility details.');
      } finally {
        //
      }
    };

    fetchData();
  }, []);
  const handleExit = () => {
    BackHandler.exitApp(); // 👈 Exits the app
  };
  const LogoutButton = (
    <TouchableOpacity
      style={[styles.logoutButton]}
      onPress={async () => {
        try {
          await AsyncStorage.removeItem('authToken');
          await AsyncStorage.removeItem('userData');
          navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          });
        } catch (error) {
          // console.error('Error logging out:', error);
        }
      }}
    >
      <Text style={styles.continueButtonText}>Log Out</Text>
    </TouchableOpacity>
  );
  return (
    <SafeAreaView style={styles.SafeAreaViewContainer}>
      <View style={styles.mainContainer}>
        <FlatList
          data={bookedDetails}
          keyExtractor={(item, index) =>
            `${item.bookingId}-${item.facilityId}-${index}`
          }
          renderItem={({ item }) => <PaymentStatusCard data={item} />}
          ListHeaderComponent={
            <>
              {/* Header */}
              <View style={styles.header}>
                <TouchableOpacity
                  style={styles.backButton}
                  onPress={() => navigation.goBack()}
                >
                  <BackBlack width={13} height={13} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Profile</Text>
                <TouchableOpacity
                  style={styles.backButton}
                  //   onPress={handleExit}
                >
                  {/* <RedBackArrow width={18} height={18} /> */}
                </TouchableOpacity>
              </View>

              {/* Membership Status */}
              <View style={styles.section}>
                {/* <View style={styles.MemberShipBox}>
                  <Text style={styles.label}>Membership Status</Text>
                  <View style={styles.activeContainer}>
                    <View style={styles.greenDot} />
                    <Text style={styles.activeText}>Active</Text>
                  </View>
                </View>
                <Text style={styles.statusText}>Valid Until</Text>
                <View style={styles.statusRow}>
                  <Text style={styles.statusDate}>27 Juny 2025</Text>
                </View>
                <Text style={styles.statusText}>
                  Next payment on:{' '}
                  <Text style={styles.linkText}>26 Juny 2025</Text>
                </Text> */}
                <Text style={styles.BookedFacilityText}>Booked Facility</Text>
              </View>
            </>
          }
          ListFooterComponent={<View style={{ paddingBottom: 100 }} />}
          contentContainerStyle={{ paddingBottom: 20 }}
        />

        {/* {LogoutButton} */}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  SafeAreaViewContainer: {
    flex: 1,
    // paddingHorizontal: 10,
  },
  mainContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#fff',
  },
  container: {
    backgroundColor: '#fff',
    paddingTop: 50,
    flex: 1,
  },
  header: {
    marginTop: 45,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
    paddingHorizontal: 20,
  },
  backButton: {
    width: 35,
    height: 35,
    borderRadius: 20,
    // borderWidth: 1,
    // borderColor: '#EDEDED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    fontSize: 24,
    color: '#000',
  },
  headerText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerTitle: {
    color: 'black',
    fontFamily: 'Inter_24pt-SemiBold',
    fontSize: 16,
  },
  MemberShipBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  activeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#32C846',
    marginRight: 6,
  },
  activeText: {
    color: '#32C846',
    fontSize: 12,
    fontFamily: 'Satoshi-Regular',
  },
  placeholder: {
    width: 40,
  },
  profileIconContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  profileCircle: {
    backgroundColor: '#DDF2FD',
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileIcon: {
    fontSize: 40,
    color: '#0090D2',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Satoshi-Medium',
  },
  statusRow: {
    backgroundColor: '#F2F4F7',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    marginTop: 10,
  },
  statusText: {
    fontSize: 14,
    fontFamily: 'Satoshi-Medium',
  },
  BookedFacilityText: {
    fontSize: 14,
    paddingTop: 20,
    fontFamily: 'Satoshi-Medium',
  },
  statusDate: {
    fontSize: 12,
    fontFamily: 'Satoshi-Regular',
  },
  linkText: {
    color: '#1A9BF7',
  },
  paymentBox: {
    backgroundColor: '#F5F7FA',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  payNow: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#880E4F',
  },
  facilityContainer: {
    backgroundColor: '#F9FBFF',
    borderRadius: 15,
    margin: 20,
    marginTop: 0,
    padding: 20,
  },
  facilityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thumbnail: {
    width: 50,
    height: 50,
    borderRadius: 8,
    marginRight: 10,
  },
  facilityTitle: {
    fontSize: 16,
    fontFamily: 'Satoshi-Bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 15,
  },
  paymentStatus: {
    fontSize: 14,
    marginBottom: 10,
  },
  completed: {
    color: 'green',
    fontWeight: 'bold',
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 5,
  },
  detailLabel: {
    color: '#999',
  },
  detailValue: {
    fontWeight: '500',
  },
  // ------------
  logoutButton: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FBCECE',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 25,
    marginBottom: 30,
    zIndex: 1,
  },
  continueButtonText: {
    color: '#F15B5B',
    fontSize: 16,
    fontFamily: 'Satoshi-Medium',
  },
  disabledButton: {
    backgroundColor: '#ccc',
    opacity: 0.7,
  },
});

export default TransactionHistory;
