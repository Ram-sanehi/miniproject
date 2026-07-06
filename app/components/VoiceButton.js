import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';

const VoiceButton = ({ onPress, size = 56 }) => {
  const [isListening, setIsListening] = useState(false);

  const handlePress = () => {
    if (isListening) {
      Speech.stop();
      setIsListening(false);
    } else {
      setIsListening(true);
      Speech.speak('How can I help you with your skin health today?', {
        language: 'en-US',
        onDone: () => setIsListening(false),
      });
    }
    onPress?.();
  };

  return (
    <TouchableOpacity
      style={[styles.button, { width: size, height: size }]}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <MaterialCommunityIcons
        name={isListening ? 'microphone-off' : 'microphone'}
        size={size * 0.45}
        color="#fff"
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#00BFA5',
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00BFA5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
});

export default VoiceButton;
