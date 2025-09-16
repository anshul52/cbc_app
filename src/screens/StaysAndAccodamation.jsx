import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Platform,
  Animated,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { API_URL } from '../configs/config';

import AsyncStorage from '@react-native-async-storage/async-storage';

const RoomCard = ({ room, onPress, index }) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const pressAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Staggered animation for each card
    const delay = index * 150;

    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 600,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 600,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [index]);

  const handlePressIn = () => {
    Animated.spring(pressAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(pressAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[
        styles.roomCardContainer,
        {
          opacity: opacityAnim,
          transform: [{ scale: scaleAnim }, { translateY: slideAnim }],
        },
      ]}
    >
      <Animated.View
        style={{
          transform: [{ scale: pressAnim }],
        }}
      >
        <TouchableOpacity
          style={styles.roomCard}
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={1}
        >
          <View style={styles.imageContainer}>
            <Image
              source={{ uri: room.image }}
              style={styles.roomImage}
              resizeMode="cover"
            />
          </View>
          <View style={styles.roomInfo}>
            <View style={styles.roomDetails}>
              <Text style={styles.roomType}>{room.type}</Text>
              <Text style={styles.roomDescription} numberOfLines={1}>
                {room.description}
              </Text>
            </View>
            <TouchableOpacity style={styles.bookNowButton}>
              <Text style={styles.bookNowText} onPress={onPress}>
                Book Now
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
};

const StaysAndAccommodation = () => {
  const navigation = useNavigation();
  const headerAnim = useRef(new Animated.Value(-50)).current;
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const [rooms, setRooms] = useState([]);

  const fetchRooms = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');

      if (!token) {
        console.warn('No auth token found');
        setRooms([]);
        return;
      }

      const response = await fetch(`${API_URL}/api/room/get-all-rooms`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      console.log('API Response:', data); // Debug log to see the actual response structure

      // Check if data.rooms exists and is an array
      if (!data.rooms || !Array.isArray(data.rooms)) {
        console.warn('No rooms data found or invalid format:', data);
        setRooms([]);
        return;
      }

      // Parse highlights & amenities before setting state
      const parsedRooms = data.rooms.map(room => ({
        ...room,
        highlights: room.highlights ? JSON.parse(room.highlights) : [],
        amenities: room.amenities ? JSON.parse(room.amenities) : [],
      }));

      setRooms(parsedRooms);
      console.log('Parsed rooms:', parsedRooms);
    } catch (error) {
      console.error('Error fetching rooms:', error);
      setRooms([]); // Set empty array on error
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    // Header animation
    Animated.parallel([
      Animated.timing(headerAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleRoomPress = room => {
    navigation.navigate('RoomDetails', { room });
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.header,
          {
            opacity: headerOpacity,
            transform: [{ translateY: headerAnim }],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          {/* <Text style={styles.backButtonText}>←</Text> */}
          <Text style={styles.backButtonText}>{'<'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Guest Rooms</Text>
      </Animated.View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {rooms.map((room, index) => (
          <RoomCard
            key={room.id}
            room={room}
            index={index}
            onPress={() => handleRoomPress(room)}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 30,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  backButtonText: {
    fontSize: 18,
    color: '#1F2937',
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 20,
  },
  roomCardContainer: {
    // Container for animation
  },
  roomCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
  },
  imageContainer: {
    position: 'relative',
  },
  roomImage: {
    width: '100%',
    height: 160,
    backgroundColor: '#F3F4F6',
  },
  roomInfo: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roomDetails: {
    flex: 1,
    marginRight: 12,
  },
  roomType: {
    fontSize: 18,
    fontFamily: 'Satoshi-Bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  roomDescription: {
    fontSize: 13,
    fontFamily: 'Satoshi-Regular',
    color: '#6B7280',
  },
  bookNowButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#029DDD',
    borderRadius: 25,
    shadowColor: '#029DDD',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  bookNowText: {
    fontSize: 13,
    fontFamily: 'Satoshi-Bold',
    color: '#fff',
  },
});

export default StaysAndAccommodation;
