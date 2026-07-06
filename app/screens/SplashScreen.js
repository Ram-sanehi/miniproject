import { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const SplashScreen = ({ onFinish }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // Initial fade in and scale
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 10,
        friction: 2,
        useNativeDriver: true,
      }),
    ]).start();

    // Slide up animation for tagline
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 800,
      delay: 500,
      useNativeDriver: true,
    }).start();

    // Navigate after animations
    const timer = setTimeout(() => {
      onFinish();
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <View style={styles.logoContainer}>
          <MaterialCommunityIcons name="microscope" size={80} color="#00BFA5" />
          <MaterialCommunityIcons name="dna" size={40} color="#00BFA5" style={styles.dnaIcon} />
        </View>

        <Text style={styles.title}>Dermalynx AI</Text>

        <Animated.Text style={[styles.tagline, { transform: [{ translateY: slideAnim }] }]}>
          Your Skin. Diagnosed. Instantly.
        </Animated.Text>

        <View style={styles.loadingContainer}>
          <View style={styles.loadingBar}>
            <Animated.View style={[styles.loadingFill, { opacity: fadeAnim }]} />
          </View>
        </View>
      </Animated.View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Powered by AI</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  logoContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(0, 191, 165, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    borderWidth: 2,
    borderColor: 'rgba(0, 191, 165, 0.3)',
  },
  dnaIcon: {
    position: 'absolute',
    bottom: -10,
    right: -10,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 16,
    color: '#888',
    marginTop: 12,
    letterSpacing: 0.5,
  },
  loadingContainer: {
    marginTop: 40,
    width: 200,
    height: 4,
  },
  loadingBar: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(0, 191, 165, 0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  loadingFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: '100%',
    backgroundColor: '#00BFA5',
    borderRadius: 2,
  },
  footer: {
    position: 'absolute',
    bottom: 60,
  },
  footerText: {
    fontSize: 12,
    color: '#444',
    letterSpacing: 2,
  },
});

export default SplashScreen;
