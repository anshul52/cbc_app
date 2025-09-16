// import React, {useEffect, useState} from 'react';
// import {
//   View,
//   Image,
//   StyleSheet,
//   Dimensions,
//   ActivityIndicator,
//   TouchableOpacity,
//   Linking,
// } from 'react-native';
// import Swiper from 'react-native-swiper';
// import Config from 'react-native-config';

// const {width} = Dimensions.get('window');

// const BannerCarousel = () => {
//   const [banners, setBanners] = useState([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const fetchBanners = async () => {
//       try {
//         const res = await fetch(`${Config.API_URL}/api/marketing/get-banners`, {
//           method: 'GET',
//           headers: {
//             Authorization:
//               'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOjIyNDEsImlhdCI6MTc1NTU3Mjk0NSwiZXhwIjoxNzU4MTY0OTQ1fQ.gl8WN3xZbZ-bdhqJgqq1UYrlgdAvt84Igq83HN8rfZo',
//             'Content-Type': 'application/json',
//           },
//         });
//         const data = await res.json();
//         console.log('data', data);
//         if (data.success) {
//           console.log('banners', data.banners);
//           setBanners(data.banners);
//         }
//       } catch (error) {
//         console.error('Error fetching banners:', error);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchBanners();
//   }, []);

//   if (loading) {
//     return (
//       <View style={styles.loader}>
//         <ActivityIndicator size="large" color="#000" />
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       <Swiper
//         autoplay
//         autoplayTimeout={5} // auto-change every 5 seconds
//         showsPagination
//         dotStyle={styles.dot}
//         activeDotStyle={styles.activeDot}>
//         {banners?.map(banner => (
//           <TouchableOpacity
//             key={banner?.S_No}
//             activeOpacity={0.8}
//             onPress={() => {
//               if (banner?.link_url) {
//                 Linking.openURL(banner?.link_url).catch(err =>
//                   console.error('Failed to open URL:', err),
//                 );
//               }
//             }}>
//             <Image
//               source={{uri: banner?.image_link}}
//               style={styles.image}
//               resizeMode="cover"
//             />
//           </TouchableOpacity>
//         ))}
//       </Swiper>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     height: 160,
//     backgroundColor: 'rgba(255,255,255,0.5)',
//     borderRadius: 10,
//     marginBottom: 10,
//     overflow: 'hidden',
//   },
//   image: {
//     width: width,
//     height: 200,
//     borderRadius: 10,
//   },
//   dot: {
//     backgroundColor: 'rgba(255,255,255,0.5)',
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//     margin: 3,
//   },
//   activeDot: {
//     backgroundColor: '#fff',
//     width: 10,
//     height: 10,
//     borderRadius: 5,
//     margin: 3,
//   },
//   loader: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
// });

// export default BannerCarousel;
// =====================================================

import React, { useEffect } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  TouchableOpacity,
  Linking,
} from 'react-native';
import Swiper from 'react-native-swiper';
import useBannerStore from '../../stores/useBannerStore';

const { width } = Dimensions.get('window');

const BannerCarousel = () => {
  const { banners, loading, fetchBanners } = useBannerStore();

  useEffect(() => {
    fetchBanners(); // will only run once due to Zustand guard
  }, [fetchBanners]);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  if (banners.length === 0) return null;

  return (
    <View style={styles.container}>
      <Swiper
        key={banners?.length}
        autoplay
        loop
        autoplayTimeout={2}
        showsPagination={false}
        dotStyle={styles.dot}
        activeDotStyle={styles.activeDot}>
        {banners.map(banner => (
          <TouchableOpacity
            key={banner?.S_No}
            activeOpacity={0.8}
            onPress={() => {
              if (banner?.link_url) {
                Linking.openURL(banner?.link_url).catch(err =>
                  console.error('Failed to open URL:', err),
                );
              }
            }}>
            <Image
              source={{ uri: banner?.image_link }}
              style={styles.image}
              resizeMode="cover"
            />
          </TouchableOpacity>
        ))}
      </Swiper>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 160,
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 25,
    marginBottom: 10,
    overflow: 'hidden',
  },
  image: {
    width: width,
    height: 160,
    borderRadius: 10,
  },
  dot: {
    backgroundColor: 'rgba(255,255,255,0.5)',
    width: 8,
    height: 8,
    borderRadius: 4,
    margin: 2,
  },
  activeDot: {
    backgroundColor: '#fff',
    width: 10,
    height: 10,
    borderRadius: 5,
    margin: 2,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default BannerCarousel;
