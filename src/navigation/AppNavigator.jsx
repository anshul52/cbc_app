import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from '../screens/SplashScreen';
import AuthLoadingScreen from '../screens/Auth/AuthLoadingScreen';
import OTPVerificationScreen from '../screens/Auth/OTPVerificationScreen';
import FacilitySelectionScreen from '../screens/Booking/FacilitySelectionScreen';
import ProfileSettings from '../screens/Booking/ProfileSettings';
import DateTimePage from '../screens/Booking/DateTimePage';
import LoginScreen from '../screens/Auth/LoginScreen';
import PaymentCompletedScreen from '../screens/Booking/PaymentCompletedScreen';
import PaymentFailedScreen from '../screens/Booking/PaymentFailedScreen';
import CheckoutScreen from '../screens/Booking/CheckoutScreen';
import PaymentDetailPage from '../screens/Booking/PaymentDetailPage';
import BottomTabNavigator from './BottomTabNavigator';
import StaysAndAccodamation from '../screens/StaysAndAccodamation';
import ForgotPassword from '../screens/Auth/ForgotPassword';
import ResetPasswordScreen from '../screens/Auth/ResetPasswordScreen';
import DetailScreen from '../component/Profile/DetailScreen';
import Profile from '../component/Profile/SubScreen/Profile';
import TransactionHistory from '../screens/Profile/TransactionHistory';
import PersonalInformationScreen from '../screens/Profile/PersonalInformationScreen';
import EventDetailPage from '../component/Calendar/EventDetailPage';
import EventBookingScreen from '../screens/EventBookingScreen';
import EventCheckoutScreen from '../screens/EventCheckoutScreen';
import RoomDetails from '../screens/Home/RoomDetails';
import NotificationScreen from '../screens/Profile/NotificationScreen';
import { useAuth } from '../context/AuthContext';
import RoomPaymentDetails from '../screens/Home/RoomPaymentDetails';
import RoomCheckoutScreen from '../screens/Home/RoomCheckoutScreen';
const Stack = createNativeStackNavigator();


// Separate stacks for public and private routes
const PublicStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Splash" component={SplashScreen} />
    <Stack.Screen name="AuthLoading" component={AuthLoadingScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
    <Stack.Screen name="OTP" component={OTPVerificationScreen} />
    <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
  </Stack.Navigator>
);



const PrivateStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MainApp" component={BottomTabNavigator} />
    <Stack.Screen name="FacilitySelection" component={FacilitySelectionScreen} />
    <Stack.Screen name="ProfileSectionDetailPage" component={DetailScreen} />
    <Stack.Screen name="ProfileScreen" component={Profile} />
    <Stack.Screen name="TransactionHistoryScreen" component={TransactionHistory} />
    <Stack.Screen name="PersonalInformationScreen" component={PersonalInformationScreen} />
    <Stack.Screen name="DateTime" component={DateTimePage} />
    <Stack.Screen name="PaymentDetail" component={PaymentDetailPage} />
    <Stack.Screen name="StaysAndAccodamation" component={StaysAndAccodamation} />
    <Stack.Screen name="RoomDetails" component={RoomDetails} />
    <Stack.Screen name="Checkout" component={CheckoutScreen} />
    <Stack.Screen name="PaymentCompleted" component={PaymentCompletedScreen} />
    <Stack.Screen name="PaymentFailed" component={PaymentFailedScreen} />
    <Stack.Screen name="EventDetail" component={EventDetailPage} />
    <Stack.Screen name="EventBooking" component={EventBookingScreen} />
    <Stack.Screen name="EventCheckout" component={EventCheckoutScreen} />
    <Stack.Screen name="NotificationScreen" component={NotificationScreen} />
  </Stack.Navigator>
);


const AppNavigator = () => (
  <Stack.Navigator
    initialRouteName="Splash"
    screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Splash" component={SplashScreen} />
    <Stack.Screen name="AuthLoading" component={AuthLoadingScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="ForgotPassword" component={ForgotPassword} />
    <Stack.Screen name="OTP" component={OTPVerificationScreen} />
    <Stack.Screen name="MainApp" component={BottomTabNavigator} />
    <Stack.Screen
      name="FacilitySelection"
      component={FacilitySelectionScreen}
    />
    <Stack.Screen name="ProfileSectionDetailPage" component={DetailScreen} />
    <Stack.Screen name="ProfileScreen" component={Profile} />
    <Stack.Screen
      name="TransactionHistoryScreen"
      component={TransactionHistory}
    />
    <Stack.Screen
      name="PersonalInformationScreen"
      component={PersonalInformationScreen}
    />
    <Stack.Screen name="DateTime" component={DateTimePage} />
    <Stack.Screen name="PaymentDetail" component={PaymentDetailPage} />
    <Stack.Screen
      name="StaysAndAccodamation"
      component={StaysAndAccodamation}
    />
    <Stack.Screen name="RoomDetails" component={RoomDetails} />
    <Stack.Screen name="RoomPaymentDetails" component={RoomPaymentDetails} />
    <Stack.Screen name="RoomCheckoutScreen" component={RoomCheckoutScreen} />
    <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
    <Stack.Screen name="Checkout" component={CheckoutScreen} />
    <Stack.Screen name="PaymentCompleted" component={PaymentCompletedScreen} />
    <Stack.Screen name="PaymentFailed" component={PaymentFailedScreen} />
    <Stack.Screen name="EventDetail" component={EventDetailPage} />
    <Stack.Screen name="EventBooking" component={EventBookingScreen} />
    <Stack.Screen name="EventCheckout" component={EventCheckoutScreen} />
    <Stack.Screen name="NotificationScreen" component={NotificationScreen} />
  </Stack.Navigator>
);


// const AppNavigator = () => {
//   const { isAuthenticated, isLoading } = useAuth();

//   if (isLoading) {
//     return <AuthLoadingScreen />;
//   }


//   return (
//     <Stack.Navigator screenOptions={{ headerShown: false }}>
//       {isAuthenticated ? (
//         <Stack.Screen name="PrivateRoutes" component={PrivateStack} />
//       ) : (
//         <Stack.Screen name="PublicRoutes" component={PublicStack} />
//       )}
//     </Stack.Navigator>
//   );
// };

export default AppNavigator;
