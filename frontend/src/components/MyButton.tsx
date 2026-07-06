import React, { useMemo } from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface MyButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  type?: 'primary' | 'secondary';
}

const MyButton: React.FC<MyButtonProps> = React.memo(({ title, onPress, disabled, type = 'primary' }) => {
  const isPrimary = type === 'primary';
  
  const colors = useMemo<readonly [string, string]>(() =>
    isPrimary ? ['#ff5f6d', '#ffc371'] : ['#f5f5f5', '#f5f5f5'],
    [isPrimary]
  );
  
  const gradientStart = useMemo(() => ({ x: 0, y: 0 }), []);
  const gradientEnd = useMemo(() => ({ x: 1, y: 0 }), []);
  
  const containerStyle = useMemo<ViewStyle>(() => ({
    width: '100%',
    marginBottom: 12,
    opacity: disabled ? 0.6 : 1
  }), [disabled]);
  
  const textStyle = useMemo(() => [
    styles.text, 
    !isPrimary && styles.textSecondary
  ], [isPrimary]);

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
      style={containerStyle}
    >
      <LinearGradient
        colors={colors}
        start={gradientStart}
        end={gradientEnd}
        style={styles.button}
      >
        <Text style={textStyle}>
          {title}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
});

MyButton.displayName = 'MyButton';

const styles = StyleSheet.create({
  button: {
    height: 44,
    borderRadius: 28,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#ff5f6d',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  text: {
    color: '#fff',
    fontSize: 18,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontFamily: 'Montserrat_500Medium',
  },
  textSecondary: {
    color: '#222',
  },
});

export default MyButton; 