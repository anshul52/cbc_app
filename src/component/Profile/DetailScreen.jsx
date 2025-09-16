import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';

export default function DetailScreen({route, navigation}) {
  const {title} = route.params || {title: 'ProfileDetail'};

  // Render content for each page — you can replace with real implementations.
  const renderContent = () => {
    switch (title) {
      case 'Membership':
        return (
          <View>
            <Text style={styles.h2}>Membership Plans</Text>
            <Text style={styles.p}>
              Bronze — Free, Silver — ₹299/month, Gold — ₹699/month. Benefits:
              priority support, discounts, early access.
            </Text>
            {/* example CTA */}
            <TouchableOpacity style={styles.cta}>
              <Text style={styles.ctaText}>Upgrade</Text>
            </TouchableOpacity>
          </View>
        );
      case 'Language Setting':
        return (
          <View>
            <Text style={styles.h2}>Language</Text>
            <Text style={styles.p}>
              Select preferred language for the app and notifications.
            </Text>
            <View style={styles.option}>
              <Text>English</Text>
              <Text style={styles.small}>Selected</Text>
            </View>
            <View style={styles.option}>
              <Text>हिन्दी</Text>
            </View>
            <View style={styles.option}>
              <Text>मराठी</Text>
            </View>
          </View>
        );
      case 'Contact & Support':
        return (
          <View>
            <Text style={styles.h2}>Contact & Support</Text>
            <Text style={styles.p}>Email: support@example.com</Text>
            <Text style={styles.p}>Phone: +91 99999 99999</Text>
            <Text style={styles.p}>We are available 9:00 — 19:00 IST</Text>
          </View>
        );
      case 'Manage Address Book':
        return (
          <View>
            <Text style={styles.h2}>Address Book</Text>
            <Text style={styles.p}>Home — 123, MG Road, Pune</Text>
            <Text style={styles.p}>Work — 45, BKC, Mumbai</Text>
            <TouchableOpacity style={styles.cta}>
              <Text style={styles.ctaText}>Add New Address</Text>
            </TouchableOpacity>
          </View>
        );
      case 'FAQ':
        return (
          <View>
            <Text style={styles.h2}>Frequently Asked Questions</Text>
            <Text style={styles.p}>Q: How to cancel subscription?</Text>
            <Text style={styles.p}>A: Go to Membership &gt; Cancel plan.</Text>
          </View>
        );
      case 'Our Story':
        return (
          <View>
            <Text style={styles.h2}>Our Story</Text>
            <Text style={styles.p}>
              We started to help users buy and sell second-hand furniture with
              trust and ease.
            </Text>
          </View>
        );
      case 'Settings':
        return (
          <View>
            <Text style={styles.h2}>Settings</Text>
            <Text style={styles.p}>
              Manage notifications, privacy, and account preferences.
            </Text>
          </View>
        );
      case 'Customer Testimonial':
        return (
          <View>
            <Text style={styles.h2}>Customer Testimonials</Text>
            <Text style={styles.p}>“Great service! — Riya”</Text>
            <Text style={styles.p}>“Smooth experience — Arun”</Text>
          </View>
        );
      default:
        return <Text style={styles.p}>No content available yet.</Text>;
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{title}</Text>
        <View style={{width: 60}} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {renderContent()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#E6F8FB',
    paddingTop: 60,
  },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 6},
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: {elevation: 3},
    }),
  },
  back: {color: '#00A7D4', fontSize: 16},
  title: {fontSize: 16, fontWeight: '600', color: '#133B4A'},

  container: {padding: 16},
  h2: {fontSize: 20, fontWeight: '700', color: '#1B4F57', marginBottom: 12},
  p: {color: '#3B6A72', marginBottom: 10, lineHeight: 20},
  cta: {
    marginTop: 14,
    backgroundColor: '#00B1DE',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  ctaText: {color: '#fff', fontWeight: '700'},
  option: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  small: {color: '#1B9ABF', fontWeight: '600'},
});
