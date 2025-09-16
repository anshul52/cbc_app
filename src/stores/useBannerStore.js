// stores/useBannerStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../configs/config';

const useBannerStore = create(
  persist(
    (set, get) => ({
      banners: [],
      loading: false,

      fetchBanners: async () => {
        // don't re-fetch if we already have banners
        if (get().banners.length > 0) return;

        set({ loading: true });
        try {
          const res = await fetch(`${API_URL}/api/marketing/get-banners`, {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${await AsyncStorage.getItem(
                'authToken',
              )}`,
              'Content-Type': 'application/json',
            },
          });

          const data = await res.json();
          console.log('data', data);
          if (data.success) {
            set({ banners: data.banners || [] });
          }
        } catch (err) {
          console.error('Banner fetch failed:', err);
        } finally {
          set({ loading: false });
        }
      },
    }),
    {
      name: 'banner-storage', // key in AsyncStorage
      getStorage: () => AsyncStorage,
    },
  ),
);

export default useBannerStore;
