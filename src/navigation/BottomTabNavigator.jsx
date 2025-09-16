import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {Image, View, Platform, Dimensions} from 'react-native';

// Import image and icons
import erw from '../assets/Booking/erw.png';
import CalendarIcon from '../assets/Booking/CalendarIcon.svg';
import SearchTabIcon from '../assets/Booking/SearchTabIcon.svg';
import ProfileTabIcon from '../assets/Booking/ProfileTabIcon.svg';
import HomeIcon from '../assets/Booking/HomeIcon.svg';

// Import screens
import FacilitySelectionScreen from '../screens/Booking/FacilitySelectionScreen';
import CalendarScreen from '../screens/CalendarScreen';
import SearchScreen from '../screens/SearchScreen';
import ProfileSettings from '../screens/Booking/ProfileSettings';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const {width} = Dimensions.get('window');

const screenOptions = {headerShown: false};

// Wrapper component to add bottom padding for tab bar
const ScreenWrapper = ({children}) => {
  const tabBarHeight = Platform.OS === 'ios' ? 88 : 70;

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: '#fff',
      }}>
      <View
        style={{
          flex: 1,
          paddingBottom: tabBarHeight,
        }}>
        {children}
      </View>
    </View>
  );
};

// Wrapper components for each screen
const HomeScreenWrapper = props => (
  <ScreenWrapper>
    <FacilitySelectionScreen {...props} />
  </ScreenWrapper>
);

const CalendarScreenWrapper = props => (
  <ScreenWrapper>
    <CalendarScreen {...props} />
  </ScreenWrapper>
);

const SearchScreenWrapper = props => (
  <ScreenWrapper>
    <SearchScreen {...props} />
  </ScreenWrapper>
);

const ProfileScreenWrapper = props => (
  <ScreenWrapper>
    <ProfileSettings {...props} />
  </ScreenWrapper>
);

// Stack Navigators with proper component references
const HomeStack = () => (
  <Stack.Navigator screenOptions={screenOptions}>
    <Stack.Screen name="HomeMain" component={HomeScreenWrapper} />
  </Stack.Navigator>
);

const CalendarStack = () => (
  <Stack.Navigator screenOptions={screenOptions}>
    <Stack.Screen name="CalendarMain" component={CalendarScreenWrapper} />
  </Stack.Navigator>
);

const SearchStack = () => (
  <Stack.Navigator screenOptions={screenOptions}>
    <Stack.Screen name="SearchMain" component={SearchScreenWrapper} />
  </Stack.Navigator>
);

const ProfileStack = () => (
  <Stack.Navigator screenOptions={screenOptions}>
    <Stack.Screen name="ProfileSettings" component={ProfileScreenWrapper} />
  </Stack.Navigator>
);

const TabIcon = ({focused, icon: Icon, size}) => {
  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        width: size * 2,
        height: size * 2,
        backgroundColor: focused ? 'rgba(2, 157, 221, 0.08)' : 'transparent',
        borderRadius: 12,
        marginTop: -10,
      }}>
      <View
        style={{
          padding: 8,
          borderRadius: size,
        }}>
        <Icon
          width={focused ? size * 1.1 : size}
          height={focused ? size * 1.1 : size}
          color={focused ? '#029DDD' : '#8E8E93'}
        />
      </View>
      {focused && (
        <View
          style={{
            position: 'absolute',
            bottom: 2,
            width: 20,
            height: 3,
            borderRadius: 1.5,
            backgroundColor: '#029DDD',
          }}
        />
      )}
    </View>
  );
};

const BottomTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarIcon: ({focused, color, size}) => {
          const icons = {
            Home: HomeIcon,
            Calendar: CalendarIcon,
            Search: SearchTabIcon,
            Profile: ProfileTabIcon,
          };

          return (
            <TabIcon focused={focused} icon={icons[route.name]} size={24} />
          );
        },
        tabBarActiveTintColor: '#029DDD',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: Platform.OS === 'ios' ? '600' : '500',
          fontFamily:
            Platform.OS === 'ios' ? 'Satoshi-Medium' : 'sans-serif-medium',
          marginTop: 8,
          marginBottom: Platform.OS === 'ios' ? 0 : 8,
        },
        tabBarStyle: {
          height: Platform.OS === 'ios' ? 88 : 70,
          paddingHorizontal: width * 0.04,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 12,
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: 'rgba(229, 231, 235, 0.8)',
          position: 'absolute',
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: -2,
          },
          shadowOpacity: 0.05,
          shadowRadius: 12,
          elevation: 10,
        },
        tabBarItemStyle: {
          paddingTop: 0,
          height: Platform.OS === 'ios' ? 50 : 45,
        },
      })}>
      <Tab.Screen
        name="Home"
        component={HomeStack}
        options={{
          tabBarLabel: 'Home',
        }}
      />
      <Tab.Screen
        name="Calendar"
        component={CalendarStack}
        options={{
          tabBarLabel: 'Events',
        }}
      />
      <Tab.Screen
        name="Search"
        component={SearchStack}
        options={{
          tabBarLabel: 'Search',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStack}
        options={{
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;
