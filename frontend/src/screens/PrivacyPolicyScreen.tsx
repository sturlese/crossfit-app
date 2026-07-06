import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const PRIVACY_POLICY = `
Effective Date: June 7, 2025

This Privacy Policy describes how we collect, use, and protect your personal information when you use Chalk (the "App").

1. Information We Collect
We only collect your email address and, if provided, your name when you sign in to the App. We do not collect or store any other personal information.

2. How We Use Your Information
To create and manage your user account.
To provide access to the App's features and personalize your experience.
To communicate with you about updates, support, or important information related to the App.
3. Data Sharing and Disclosure
We do not sell, rent, or share your personal information with third parties, except as required by law or to provide essential services (such as authentication or cloud storage providers).

4. Data Security
We implement reasonable security measures to protect your information. However, no method of transmission over the Internet or electronic storage is 100% secure.

5. Data Retention
We retain your email address for as long as your account is active or as needed to provide you with the App's services. You may request deletion of your account and associated data at any time by contacting us.

6. Children's Privacy
The App is not intended for children under 13. We do not knowingly collect personal information from children under 13. If you believe a child has provided us with personal information, please contact us and we will delete it.

7. Changes to This Policy
We may update this Privacy Policy from time to time. We will notify you of any changes by updating the effective date above. Continued use of the App after changes constitutes acceptance of the new policy.

8. Contact Us
If you have any questions about this Privacy Policy, please contact us at zap@gritcorewod.com.

By using the App, you acknowledge that you have read, understood, and agree to this Privacy Policy.

`;

const PrivacyPolicyScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <LinearGradient colors={["#181f2a", "#232b39"]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Privacy Policy</Text>
          <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="close" size={28} color="#b0b8c9" />
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
          <Text style={styles.policyText}>{PRIVACY_POLICY}</Text>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    marginBottom: 0,
  },
  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  closeButton: {
    padding: 8,
    marginLeft: 12,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  policyText: {
    color: '#b0b8c9',
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: 0.1,
  },
});

export default PrivacyPolicyScreen; 