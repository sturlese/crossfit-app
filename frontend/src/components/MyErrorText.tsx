import React from 'react';
import { Text, StyleSheet } from 'react-native';

const MyErrorText = ({ children }) => (
  <Text style={styles.error}>{children}</Text>
);

const styles = StyleSheet.create({
  error: {
    color: '#ff5f6d',
    fontSize: 15,
    fontFamily: 'Montserrat_500Medium',
    marginBottom: 12,
    textAlign: 'center',
  },
});

export default MyErrorText; 