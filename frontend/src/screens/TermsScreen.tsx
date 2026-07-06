import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const TERMS_TEXT = `
Terms and Conditions

Effective Date: June 7, 2025

Please read these Terms and Conditions ("Terms") carefully before using Chalk (the "App"). By accessing or using the App, you agree to be bound by these Terms.

1. Use of the App
You must be at least 13 years old to use the App. The App is intended for personal, non-commercial use to help you create and manage cross training-style workouts.

2. User Accounts and Data
To use certain features, you must sign in. We only collect your email address (and, if provided, your name) for authentication and account management purposes. We do not collect or store any other personal information.

3. Health Disclaimer
The App provides workout routines and fitness information for informational purposes only. Always consult with a physician or qualified health professional before starting any exercise program. Use the App at your own risk. We are not responsible for any injuries, health problems, or damages that may result from using the App.

4. Content and Intellectual Property
All content in the App, including workout routines, text, graphics, and logos, is protected by intellectual property laws. You may not copy, modify, distribute, or create derivative works from the App content without permission.

5. Termination
We reserve the right to suspend or terminate your access to the App at any time, without notice, for any reason, including violation of these Terms.

6. Limitation of Liability
To the fullest extent permitted by law, all liability for any damages or injuries arising from your use of the App is disclaimed.

7. Changes to Terms
We may update these Terms from time to time. We will notify you of any changes by updating the effective date above. Continued use of the App after changes constitutes acceptance of the new Terms.

8. Contact Us
If you have any questions about these Terms, please contact us at zap@gritcorewod.com.

9. Account Deletion
You may delete your account and all associated data at any time from within the App. This will remove your workout history and personal settings from our database. If you wish to permanently delete your authentication account (your email and login credentials), please contact us at zap@gritcorewod.com and we will process your request as soon as possible.

By using the App, you acknowledge that you have read, understood, and agree to these Terms and Conditions.
`;

const TermsScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <LinearGradient colors={["#181f2a", "#232b39"]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Terms and Conditions</Text>
          <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="close" size={28} color="#b0b8c9" />
          </TouchableOpacity>
        </View>
        <ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
          <Text style={styles.termsText}>{TERMS_TEXT}</Text>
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
  termsText: {
    color: '#b0b8c9',
    fontSize: 15,
    lineHeight: 22,
    letterSpacing: 0.1,
  },
});

export default TermsScreen; 