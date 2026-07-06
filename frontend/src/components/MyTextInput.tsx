import React, { useMemo } from 'react';
import { TextInput, StyleSheet, TextInputProps } from 'react-native';

interface MyTextInputProps extends TextInputProps {
  dark?: boolean;
  style?: any;
}

const MyTextInput: React.FC<MyTextInputProps> = React.memo(({ dark, style, ...props }) => {
  const inputStyle = useMemo(() => [
    dark ? styles.inputDark : styles.input, 
    style
  ], [dark, style]);
  
  const placeholderColor = useMemo(() => 
    dark ? '#b0b8c9' : '#bbb', 
    [dark]
  );

  return (
    <TextInput
      style={inputStyle}
      placeholderTextColor={placeholderColor}
      {...props}
    />
  );
});

MyTextInput.displayName = 'MyTextInput';

const styles = StyleSheet.create({
  input: {
    width: '100%',
    backgroundColor: '#f5f5f5',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 18,
    fontSize: 16,
    color: '#222',
    fontFamily: 'Montserrat_500Medium',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  inputDark: {
    width: '100%',
    backgroundColor: '#232b39',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 18,
    fontSize: 16,
    color: '#fff',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#181f2a',
  },
});

export default MyTextInput; 