import React, { useState, useEffect } from 'react';
import { launchImageLibrary } from 'react-native-image-picker';
import { API_URL } from '../../configs/config';
import RNPickerSelect from 'react-native-picker-select';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  Image,
  Platform,
  Modal,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BackBlue from '../../assets/BackBlue.png';
import BackHeader from '../../component/BackHeader';
const PersonalInformationScreen = () => {
  const navigation = useNavigation();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDropdownVisible, setIsDropdownVisible] = useState(null);
  // Form state
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    gender: '',
    dateOfBirth: '',
    profilePicture: null,
    interestGroup: '',
    maritalStatus: '',
    marital_status: '',
    occupation: '',
    membershipType: '',
    packageType: '',
    packagePrice: '',
    packageExpireOn: '',
    membershipCode: '',
  });

  const [countryCode, setCountryCode] = useState('+65');

  // Dropdown options
  const genderOptions = ['Male', 'Female', 'Other', 'Prefer not to say'];
  const maritalStatusOptions = ['Single', 'Married', 'Divorced', 'Widowed'];

  useEffect(() => {
    loadUserData();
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
      } catch (err) {
        console.error("Response is not JSON, maybe it's HTML?", err);
      }
    }
    return data;
  };

  const loadUserData = async () => {
    try {
      // const userData = await AsyncStorage.getItem('userData');

      const data = await getUserDetails();
      console.log('data', data);
      const payload = {
        fullName: data.user[0]?.full_name || '',
        email: data.user[0]?.email || '',
        phone: data.user[0]?.phone || '',
        occupation: data.user[0]?.occupation || '',
        marital_status: data.user[0]?.marital_status || '',
        dateOfBirth: data.user[0]?.Dob || '',
        profilePicture: data.user[0]?.profile_picture || null,
      };
      console.log('payload', payload);

      setFormData(prevData => ({
        ...prevData,
        ...payload,
      }));
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Validate required fields
      if (!formData.fullName.trim()) {
        Alert.alert('Error', 'Full name is required');
        return;
      }
      if (!formData.email.trim()) {
        Alert.alert('Error', 'Email is required');
        return;
      }
      if (!formData.phone.trim()) {
        Alert.alert('Error', 'Phone number is required');
        return;
      }

      // Call API
      await updateUserProfile();

      setIsEditing(false);
    } catch (error) {
      console.error('Error saving user data:', error);
      Alert.alert('Error', 'Failed to save personal information');
    } finally {
      setIsLoading(false);
    }
  };

  const updateUserProfile = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        Alert.alert('Error', 'No authentication token found');
        return;
      }
      console.log('formData', formData);

      const formDataToSend = new FormData();
      formDataToSend.append('fullName', formData.fullName);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('phone', formData.phone);
      formDataToSend.append('occupation', formData.occupation);
      formDataToSend.append('maritalStatus', formData.marital_status);
      formDataToSend.append('dateOfBirth', formData.dateOfBirth);
      formDataToSend.append('profilePicture', formData.profilePicture);

      const response = await fetch(`${API_URL}/api/user/update-user-details`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          'Content-Type': 'multipart/form-data',
        },
        body: formDataToSend,
      });

      const result = await response.json();
      console.log('Update Response:', result);

      if (result.success) {
        setFormData(prev => ({ ...prev, ...result.user }));
        await AsyncStorage.setItem('userData', JSON.stringify(result.user));
        Alert.alert('Success', 'User details updated successfully');
      } else {
        Alert.alert('Error', result.message || 'Failed to update user details');
      }
    } catch (error) {
      console.error('Update Error:', error);
      Alert.alert('Error', 'Something went wrong while updating');
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    loadUserData(); // Reload original data
  };

  const handleProfilePictureChange = () => {
    launchImageLibrary({ mediaType: 'photo' }, response => {
      if (response.didCancel) return;
      if (response.assets && response.assets.length > 0) {
        const selected = response.assets[0];
        setFormData(prev => ({
          ...prev,
          profilePicture: selected, // contains uri, fileName, type
        }));
      }
    });
  };

  const renderInputField = (
    label,
    field,
    placeholder,
    keyboardType = 'default',
    required = false,
  ) => (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>
        {label}
        {/* {required && <Text style={styles.required}>*</Text>} */}
      </Text>
      <TextInput
        style={[styles.textInput, !isEditing && styles.disabledInput]}
        value={formData[field]}
        onChangeText={value => handleInputChange(field, value)}
        placeholder={placeholder}
        keyboardType={keyboardType}
        editable={isEditing}
        placeholderTextColor="#9CA3AF"
      />
    </View>
  );

  const renderPhoneInputField = () => (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>
        Phone number
        {/* {required && <Text style={styles.required}>*</Text>} */}
      </Text>
      <View style={styles.phoneInputContainerWrapper}>
        <View style={styles.countrySelectorContainer}>
          <View style={styles.flagIcon}>
            <Text style={styles.flagText}>🇸🇬</Text>
          </View>
          <Text style={styles.dropdownArrow}>▼</Text>
        </View>
        <View
          style={[
            styles.phoneInputContainer,
            !isEditing && styles.disabledInput,
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={styles.countryCodeText}>{countryCode}</Text>
            <TextInput
              style={[
                styles.phoneTextInput,
                !isEditing && styles.disabledPhoneInput,
              ]}
              value={formData.phone}
              onChangeText={value => handleInputChange('phone', value)}
              placeholder="Enter Mobile Number"
              keyboardType="phone-pad"
              editable={isEditing}
              placeholderTextColor="#9CA3AF"
            />
          </View>
        </View>
      </View>
    </View>
  );

  // const renderDropdownField = (label, field, options, required = false) => (
  //   <View style={styles.inputContainer}>
  //     <Text style={styles.inputLabel}>
  //       {label} {required && <Text style={styles.required}>*</Text>}
  //     </Text>
  //     <TouchableOpacity
  //       style={[styles.dropdownButton, !isEditing && styles.disabledInput]}
  //       disabled={!isEditing}
  //       onPress={() => {
  //         if (isEditing) {
  //           <View style={styles.dropdownOptions}>
  //             {options.map((opt, index) => (
  //               <TouchableOpacity
  //                 key={index}
  //                 style={styles.dropdownOption}
  //                 onPress={() => {
  //                   handleInputChange(field, opt);
  //                   setIsDropdownVisible(null);
  //                 }}>
  //                 <Text style={styles.dropdownOptionText}>{opt}</Text>
  //               </TouchableOpacity>
  //             ))}
  //           </View>;
  //         }
  //       }}>
  //       <Text
  //         style={[
  //           styles.dropdownText,
  //           !formData[field] && styles.placeholderText,
  //         ]}>
  //         {formData[field] || `Select ${label.toLowerCase()}`}
  //       </Text>
  //       <Text style={styles.dropdownArrow}>▼</Text>
  //     </TouchableOpacity>
  //   </View>
  // );

  const renderDropdownField = (label, field, options, required = false) => {
    console.log('options', options);
    console.log('formData[field]', formData[field]);
    console.log('field', field);
    return (
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>
          {label} {required && <Text style={styles.required}>*</Text>}
        </Text>

        <TouchableOpacity
          style={[styles.dropdownButton, !isEditing && styles.disabledInput]}
          disabled={!isEditing}
          onPress={() =>
            setIsDropdownVisible(isDropdownVisible === field ? null : field)
          }
        >
          <Text
            style={[
              styles.dropdownText,
              !formData[field] && styles.placeholderText,
            ]}
          >
            {formData[field] || `Select ${label.toLowerCase()}`}
          </Text>
          <Text style={styles.dropdownArrow}>▼</Text>
        </TouchableOpacity>

        {isDropdownVisible === field && isEditing && (
          <View style={styles.dropdownOptions}>
            {options.map((opt, index) => (
              <TouchableOpacity
                key={index}
                style={styles.dropdownOption}
                onPress={() => {
                  handleInputChange(field, opt);
                  setIsDropdownVisible(null);
                }}
              >
                <Text style={styles.dropdownOptionText}>{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Header */}
        <View style={styles.header}>
          <BackHeader
            label="Personal Information"
            onPress={() => navigation.goBack()}
          />
        </View>
        {/* <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}>
              <Image source={BackBlue} style={styles.backIcon} />
              <Text style={styles.headerTitle}>Personal Information</Text>
            </TouchableOpacity>
          </View>
        </View> */}

        {/* Profile Picture Section */}
        <View style={styles.profileSection}>
          <View style={styles.profileImageContainer}>
            <Image
              source={
                formData.profilePicture
                  ? { uri: formData.profilePicture }
                  : require('../../assets/Booking/DummyProfile.svg')
              }
              style={styles.profileImage}
            />
            {isEditing && (
              <TouchableOpacity
                style={styles.changePhotoButton}
                onPress={handleProfilePictureChange}
              >
                <Text style={styles.changePhotoText}>📷</Text>
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.profileLabel}>Profile Picture</Text>
        </View>

        {/* Personal Information Form */}
        <View style={styles.formContainer}>
          {renderInputField(
            'Full Name',
            'fullName',
            'Enter your full name',
            'default',
            true,
          )}
          {renderInputField(
            'Email',
            'email',
            'Johndoe@gmail.com',
            'email-address',
            true,
          )}
          {renderPhoneInputField()}

          {/* {renderInputField(
            'Date of Birth',
            'dateOfBirth',
            'DD/MM/YYYY',
            'default',
          )}
          {renderDropdownField(
            'Marital Status',
            'marital_status',
            maritalStatusOptions,
          )}
          {renderInputField(
            'Occupation',
            'occupation',
            'Enter your occupation',
            'default',
          )} */}
        </View>

        {/* Save Button */}
        {isEditing && (
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancel}
              disabled={isLoading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveButton, isLoading && styles.disabledButton]}
              onPress={handleSave}
              disabled={isLoading}
            >
              <Text style={styles.saveButtonText}>
                {isLoading ? 'Saving...' : 'Save Changes'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 10 : 30,
    paddingBottom: 15,
    backgroundColor: '#FFFFFF',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    alignSelf: 'flex-start',
  },
  backButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderBottomWidth: 1,
    borderColor: '#029ddd',
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  backIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#029ddd',
    fontFamily: 'Inter_24pt-SemiBold',
    textAlign: 'start',
    flex: 1,
  },
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#00B1DE',
    borderRadius: 20,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Satoshi-Medium',
  },
  headerRightSpace: {
    width: 24,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 20,
    backgroundColor: '#FFFFFF',
  },
  profileImageContainer: {
    marginBottom: 16,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#F5F5F5',
  },
  profileLabel: {
    fontSize: 16,
    color: '#1F2937',
    fontFamily: 'Satoshi-Regular',
    fontWeight: '500',
  },
  formContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 24,
    fontFamily: 'Inter_24pt-SemiBold',
  },
  inputContainer: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '400',
    color: '#1F2937',
    marginBottom: 8,
    fontFamily: 'Satoshi-Regular',
  },
  required: {
    color: '#EF4444',
  },
  textInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 0,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: '#1F2937',
    fontFamily: 'Satoshi-Regular',
    height: 56,
    borderColor: '#f2f2f2',
    borderWidth: 1,
  },
  disabledInput: {
    backgroundColor: '#F9FAFB',
    color: '#9CA3AF',
  },
  phoneInputContainerWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  countrySelectorContainer: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#f2f2f2',
    padding: 18,
    backgroundColor: '#fcfdfd',
  },
  phoneInputContainer: {
    backgroundColor: '#fcfdfd',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    paddingLeft: 16,
    borderColor: '#f2f2f2',
    borderWidth: 1,
  },
  countryCodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 12,
    marginRight: 12,
  },
  flagIcon: {
    width: 24,
    height: 16,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flagText: {
    fontSize: 12,
  },
  countryCodeText: {
    fontSize: 16,
    color: '#1F2937',
    fontFamily: 'Satoshi-Regular',
    fontWeight: '700',
  },
  phoneTextInput: {
    flex: 1,
    fontSize: 16,
    color: '#1F2937',
    fontFamily: 'Satoshi-Regular',
    paddingRight: 16,
    height: 56,
  },
  disabledPhoneInput: {
    color: '#9CA3AF',
  },
  dropdownButton: {
    backgroundColor: '#F9FAFB',
    borderWidth: 0,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
  },
  dropdownText: {
    fontSize: 16,
    color: '#1F2937',
    fontFamily: 'Satoshi-Regular',
  },
  placeholderText: {
    color: '#9CA3AF',
  },
  dropdownArrow: {
    fontSize: 12,
    color: '#6B7280',
  },
  dropdownOptions: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    fontFamily: 'Satoshi-Medium',
  },
  saveButton: {
    flex: 2,
    backgroundColor: '#00B1DE',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 4,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownOption: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  dropdownOptionText: {
    fontSize: 16,
    color: '#1F2937',
    fontFamily: 'Satoshi-Regular',
  },
});

export default PersonalInformationScreen;
