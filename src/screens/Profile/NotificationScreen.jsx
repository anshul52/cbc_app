import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
  Image,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BackHeader from '../../component/BackHeader';
import PaymentSuccessful from '../../assets/Notifications/PaymentSuccessful.png';
import PaymentFailed from '../../assets/Notifications/PaymentFailed.png';
import Maintenance from '../../assets/Notifications/Maintenance.png';

const NotificationScreen = () => {
  const navigation = useNavigation();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Mock notifications data - replace with actual API call
    const mockNotifications = [
      {
        id: 1,
        type: 'booking',
        title: 'Booking Confirmed',
        message: 'Your facility booking for Tennis Court has been confirmed for tomorrow at 2:00 PM.',
        time: '2 hours ago',
        isRead: false,
        status: 'success',
      },
      {
        id: 2,
        type: 'payment',
        title: 'Payment Successful',
        message: 'Payment of $25.00 for Swimming Pool booking has been processed successfully.',
        time: '1 day ago',
        isRead: true,
        status: 'success',
      },
      {
        id: 3,
        type: 'reminder',
        title: 'Upcoming Booking Reminder',
        message: 'Reminder: You have a Gym session scheduled for today at 6:00 PM.',
        time: '3 hours ago',
        isRead: false,
        status: 'info',
      },
      {
        id: 4,
        type: 'system',
        title: 'Maintenance Notice',
        message: 'Scheduled maintenance for Basketball Court on Friday. Alternative facilities available.',
        time: '2 days ago',
        isRead: true,
        status: 'warning',
      },
      {
        id: 5,
        type: 'booking',
        title: 'Booking Cancelled',
        message: 'Your Badminton Court booking has been cancelled due to facility unavailability.',
        time: '1 week ago',
        isRead: true,
        status: 'error',
      },
    ];
    setNotifications(mockNotifications);
  }, []);

  const getFilteredNotifications = () => {
    return notifications;
  };

  const getNotificationIcon = (type, status) => {
    switch (type) {
      case 'payment':
        return status === 'success' ? PaymentSuccessful : PaymentFailed;
      case 'system':
        return Maintenance;
      case 'booking':
        return status === 'success' ? PaymentSuccessful : PaymentFailed;
      case 'reminder':
        return PaymentSuccessful;
      default:
        return PaymentSuccessful;
    }
  };





  const renderNotificationItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.notificationItem,
        !item.isRead && styles.unreadNotification,
      ]}
      onPress={() => {
        // Mark as read logic here
        const updatedNotifications = notifications.map(n =>
          n.id === item.id ? { ...n, isRead: true } : n,
        );
        setNotifications(updatedNotifications);
      }}>
      <View style={styles.notificationHeader}>
        <View style={styles.notificationIconContainer}>
          <Image
            source={getNotificationIcon(item.type, item.status)}
            style={styles.notificationIcon}
          />
        </View>
        <View style={styles.notificationContent}>
          {/* <Text style={styles.notificationTitle}>{item.title}</Text> */}
          <Text style={styles.notificationMessage}>{item.message}</Text>
          <Text style={styles.notificationTime}>{item.time}</Text>
        </View>
        {!item.isRead && <View style={styles.unreadDot} />}
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyStateContainer}>
      <Text style={styles.emptyStateIcon}>🔔</Text>
      <Text style={styles.emptyStateText}>No Notifications</Text>
      <Text style={styles.emptyStateSubtext}>
        You're all caught up! Check back later for new updates.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <BackHeader
          label="Notifications"
          onPress={() => navigation.goBack()}
        />
      </View>

      {/* Notifications List */}
      <FlatList
        data={getFilteredNotifications()}
        keyExtractor={item => item.id.toString()}
        renderItem={renderNotificationItem}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 10 : 20,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 20,
  },
  notificationItem: {
    backgroundColor: '#FFFFFF',
    // borderRadius: 16,
    padding: 5,
    paddingHorizontal: 10,
    marginBottom: 16,
    borderBottomWidth: .8,
    borderColor: '#d9d9d9',
  },
  unreadNotification: {
    borderLeftColor: 'rgba(2, 157, 221, 1)',
    backgroundColor: '#FFFFFF',
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  notificationIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#f2f2f2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  notificationIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  notificationContent: {
    // flex: 1,
    flexDirection: 'column',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    gap: 4,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
    fontFamily: 'Satoshi-Medium',
    lineHeight: 22,
  },
  notificationTime: {
    fontSize: 14,
    color: '#9CA3AF',
    fontFamily: 'Satoshi-Regular',
    marginTop: 2,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(2, 157, 221, 1)',
    marginTop: 6,
    marginLeft: 8,
  },
  notificationMessage: {
    fontSize: 14,
    color: 'black',
    lineHeight: 20,
    fontFamily: 'Satoshi-Medium',
    flexShrink: 1,
    width: '48%',
    textAlign: 'auto',
    flexWrap: 'wrap',
  },
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    marginTop: 100,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 24,
    opacity: 0.3,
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

export default NotificationScreen;
