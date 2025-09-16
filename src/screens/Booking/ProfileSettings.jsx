import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  BackHandler,
  ScrollView,
  Linking,
  Platform,
  Image,
  ImageBackground,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import DummyProfile from '../../assets/Booking/DummyProfile.svg';
import RedBackArrow from '../../assets/Booking/RedBackArrow.svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HelpSupportModal from '../../component/Modal/ProfileSetting/HelpSupportModal';
import AppVersionModal from '../../component/Modal/ProfileSetting/AppVersionModal';
import BackWhite from '../../assets/Booking/BackWhite.png';

const MENU = [
  { key: 'Personal Information', action: 'PersonalInformationScreen', png: require('../../assets/Profile/Menu/PersonaInfo.png') },
  { key: 'Transaction History', action: 'TransactionHistoryScreen', png: require('../../assets/Profile/Menu/TransactionHistory.png') },
  { key: 'Help & Support', action: 'help', png: require('../../assets/Profile/Menu/Help&Support.png') },
  { key: 'Terms & Conditions', action: 'terms', png: require('../../assets/Profile/Menu/PrivacyPolicy.png') },
  { key: 'Privacy Policy', action: 'privacy', png: require('../../assets/Profile/Menu/PrivacyPolicy.png') },
  { key: 'App Version', action: 'version', png: require('../../assets/Profile/Menu/AppVersion.png') },
];

export default function ProfileSettings() {
  const navigation = useNavigation();
  const [helpVisible, setHelpVisible] = useState(false);
  const [versionVisible, setVersionVisible] = useState(false);
  const [userData, setUserData] = useState({});

  useEffect(() => {
    AsyncStorage.getItem('userData')
      .then(userData => {
        if (userData) {
          const parsedData = JSON.parse(userData);
          console.log('-----------', parsedData[0]);

          setUserData(parsedData);
        } else {
          console.warn('No user data found');
        }
      })
      .catch(error => { });
  }, []);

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
      }}>
      <Text style={styles.continueButtonText}>Log Out</Text>
    </TouchableOpacity>
  );
  const handleExit = () => {
    BackHandler.exitApp();
  };

  const handleMenuNavigation = action => {
    switch (action) {
      case 'PersonalInformationScreen':
        navigation.navigate('PersonalInformationScreen');
        break;
      case 'TransactionHistoryScreen':
        navigation.navigate('TransactionHistoryScreen');
        break;
      case 'help':
        setHelpVisible(true);
        break;
      case 'terms':
        Linking.openURL('https://changibc.org.sg/terms-and-conditions');
        break;
      case 'privacy':
        Linking.openURL('https://changibc.org.sg/privacy-policy');
        break;
      case 'version':
        setVersionVisible(true);
        break;
      default:
        console.log('Unknown action:', action);
    }
  };
  // borderWidth: 2,
  //   borderColor: 'red',
  return (
    <SafeAreaView style={styles.safe}>

      <View style={styles.topWrapper}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Image source={BackWhite} style={styles.backButtonImage} />
            <Text style={styles.headerTitle}>Profile Settings</Text>
          </TouchableOpacity>
          {/* <TouchableOpacity style={styles.backButton} onPress={handleExit}>
            <RedBackArrow width={18} height={18} />
            </TouchableOpacity> */}
        </View>

        <ImageBackground
          source={require('../../assets/ProfileTopBackground.png')}
          style={styles.backgroundImage}
          resizeMode="cover"
        ></ImageBackground>
        {/* Header Card */}
        <View style={styles.headerCardWrapper}>
          <View style={styles.headerCard}>
            <View style={styles.headerTop}>
              <View style={styles.profileCircle}>
                {console.log('userData', userData)}
                <Image
                  source={{ uri: userData?.profile_picture }}
                  style={{ width: 72, height: 72, borderRadius: 36 }}
                />
              </View>

              <View style={styles.headerText}>
                <Text style={styles.name}>{userData?.fullName || 'N/A'}</Text>
                {/* <Text style={styles.phone}>{userData?.phone || 'N/A'}</Text> */}
                <Text style={styles.emailWrapper} numberOfLines={1}>
                  <Text style={styles.emailLabel}>Email:</Text>
                  <Text style={styles.email}>{userData?.email || 'N/A'}</Text>
                </Text>
              </View>
            </View>
            <View style={styles.membershipIdWrapper}>
              <Text style={styles.membershipIdLabel}>Membership Id</Text>
              <Text style={styles.membershipId}>VTM-1615S</Text>
            </View>
          </View>
        </View>
      </View>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}>
        {/* Menu list */}
        <View style={styles.menuWrap}>
          <Text style={styles.menuTitle}>Menu</Text>
          {MENU.map((m, index) => (

            <TouchableOpacity
              key={m.key}
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => handleMenuNavigation(m.action)}>
              <View style={styles.menuLeft}>
                <View style={styles.menuIconWrapper}>
                  <Image source={m.png} style={styles.menuIcon} />
                </View>
                <Text style={styles.menuLabel}>{m.key}</Text>
              </View>
              <Text style={styles.menuArrow}>›</Text>
            </TouchableOpacity>
          ))}

          {/* Divider */}
          {/* <View style={styles.divider} /> */}

          {/* Logout Button */}
          <TouchableOpacity
            style={styles.logoutButton}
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
            }}>
            <Text style={styles.logoutButtonText}>Log Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Help Support Modal */}
      <HelpSupportModal
        visible={helpVisible}
        onClose={() => setHelpVisible(false)}
      />
      <AppVersionModal
        visible={versionVisible}
        onClose={() => setVersionVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fffff',
  },
  container: {
    padding: 16,
    paddingBottom: 24,
  },
  topWrapper: {
    paddingTop: 16,
    position: 'relative',
    zIndex: 10,
  },
  backgroundImage: {
    position: 'absolute',
    zIndex: -10,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '95%',
    // No padding here
  },
  header: {
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 20,
  },
  headerTitle: {
    color: '#fff',
    fontFamily: 'Inter_24pt-SemiBold',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  headerCardWrapper: {
    padding: 16,
    paddingBottom: 0,
    position: 'relative',
    bottom: -40,
  },
  headerCard: {
    backgroundColor: '#fcfdfd',
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: .5,
    borderWidth: .5,
    borderColor: '#F1F5F9',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileCircle: {
    backgroundColor: '#E0F2FE',
    width: 65,
    height: 65,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 18,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderBottomWidth: .5,
    borderColor: '#fff',
  },
  backButtonImage: {
    width: 20,
    height: 20,
  },
  headerText: {
    flex: 1,
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0F172A',
    textTransform: 'capitalize',
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  phone: {
    fontSize: 14,
    color: '#475569',
    marginBottom: 4,
    fontWeight: '500',
  },
  emailWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  emailLabel: {
    fontSize: 14,
    color: '#475569',
  },
  email: {
    color: 'black',
    fontSize: 14,
    marginLeft: 4,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },

  membershipIdWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
    marginTop: 20,
  },
  membershipIdLabel: {
    fontSize: 14,
    fontWeight: '400',
    color: '#475569',
  },
  membershipId: {
    fontSize: 14,
    color: 'black',
    fontWeight: '600',
  },
  menuWrap: {
    marginTop: 20,
    paddingHorizontal: 4,
  },
  menuTitle: {
    fontSize: 16,
    textTransform: 'uppercase',
    color: '#d9d9d9',
    fontWeight: '500',
    letterSpacing: -0.1,
    marginBottom: 12,
  },
  menuItem: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(242, 242, 242, 1)',
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIconWrapper: {
    width: 24,
    height: 24,
    marginRight: 16,
  },
  menuIcon: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  menuLabel: {
    fontSize: 16,
    color: '#1E293B',
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  menuArrow: {
    color: '#94A3B8',
    fontSize: 18,
    fontWeight: '400',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 20,
    borderRadius: 0.5,
  },
  logoutButton: {
    // backgroundColor: '#FEF2F2',
    width: 'fit-content',
    alignSelf: 'center',
    borderBottomWidth: 1,
    borderColor: 'rgba(242, 242, 242, 1)',
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    marginVertical: 5,
    borderBottomWidth: 1.5,
  },
  logoutButtonText: {
    color: 'black',
    fontSize: 16,
    fontFamily: 'Satoshi-Medium',
    fontWeight: '700',
  },
  continueButtonText: {
    color: '#DC2626',
    fontSize: 16,
    fontFamily: 'Satoshi-Medium',
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#0284C7',
    letterSpacing: -0.3,
  },
});
