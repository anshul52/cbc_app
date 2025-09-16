// import React from 'react';
// import {
//   View,
//   Text,
//   Modal,
//   TouchableOpacity,
//   StyleSheet,
//   Linking,
//   StatusBar,
//   Platform,
//   SafeAreaView,
// } from 'react-native';

// export default function AppVersionModal({visible, onClose}) {
//   const openWhatsApp = () => {
//     Linking.openURL('https://wa.me/917267168212');
//     onClose();
//   };

//   return (
//     <Modal
//       visible={visible}
//       animationType="fade"
//       transparent={true}
//       statusBarTranslucent={true} // 🔹 important for Android
//       onRequestClose={onClose}>
//       <View style={styles.overlay}>
//         <SafeAreaView style={styles.modalContainer}>
//           <Text style={styles.title}>Help & Support</Text>
//           <Text style={styles.description}>
//             We're here to help you! If you have any questions, reach out via
//             WhatsApp. Our team will respond as soon as possible.
//           </Text>

//           <TouchableOpacity
//             style={styles.whatsappButton}
//             onPress={openWhatsApp}>
//             <Text style={styles.whatsappText}>Chat on WhatsApp</Text>
//           </TouchableOpacity>

//           <TouchableOpacity onPress={onClose}>
//             <Text style={styles.closeText}>Close</Text>
//           </TouchableOpacity>
//         </SafeAreaView>
//       </View>
//     </Modal>
//   );
// }

// const styles = StyleSheet.create({
//   overlay: {
//     ...StyleSheet.absoluteFillObject, // covers full screen
//     backgroundColor: 'rgba(41, 41, 41, 0.4)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0,
//   },
//   modalContainer: {
//     backgroundColor: '#fff',
//     borderRadius: 12,
//     padding: 20,
//     marginHorizontal: 20,
//     alignItems: 'center',
//   },
//   title: {
//     fontSize: 18,
//     fontWeight: '700',
//     marginBottom: 10,
//     color: '#000',
//   },
//   description: {
//     fontSize: 14,
//     color: '#555',
//     textAlign: 'center',
//     marginBottom: 20,
//   },
//   whatsappButton: {
//     backgroundColor: '#25D366',
//     paddingHorizontal: 16,
//     paddingVertical: 10,
//     borderRadius: 6,
//     marginBottom: 12,
//   },
//   whatsappText: {
//     color: '#fff',
//     fontWeight: '600',
//   },
//   closeText: {
//     color: '#F00',
//     fontSize: 14,
//     fontWeight: '500',
//   },
// });

import React from 'react';
import {Modal, View, Text, TouchableOpacity, StyleSheet} from 'react-native';

export default function AppVersionModal({visible, onClose}) {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      statusBarTranslucent={true}>
      <View style={styles.overlay}>
        <View style={styles.popup}>
          <Text style={styles.title}>App Version</Text>
          <Text style={styles.text}>Version: 1.0.0</Text>
          <Text style={styles.text}>
            The latest stable release with all features and improvements.
          </Text>

          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  popup: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
  },
  title: {fontSize: 18, fontWeight: 'bold', marginBottom: 10},
  text: {fontSize: 14, color: '#444', marginBottom: 4, textAlign: 'center'},
  closeBtn: {marginTop: 15},
  closeText: {color: 'red', fontWeight: '600'},
});
