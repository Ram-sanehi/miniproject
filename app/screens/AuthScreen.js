import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

const AuthScreen = () => {
  const { register, login } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [skinType, setSkinType] = useState('Normal');

  const validateForm = () => {
    if (!isLogin && !name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return false;
    }
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return false;
    }
    if (!email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email');
      return false;
    }
    if (!password) {
      Alert.alert('Error', 'Please enter a password');
      return false;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      let result;
      if (isLogin) {
        result = await login(email, password);
      } else {
        result = await register({ name, email, password, skinType });
      }

      if (!result.success) {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
      console.error('Auth error:', error);
    } finally {
      setLoading(false);
    }
  };

  const skinTypes = ['Normal', 'Oily', 'Dry', 'Combination', 'Sensitive'];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <MaterialCommunityIcons name="face-man-profile" size={60} color="#00BFA5" />
          <Text style={styles.appName}>Dermalynx AI</Text>
          <Text style={styles.tagline}>Your AI Skin Health Assistant</Text>
        </View>
      </View>

      <View style={styles.formContainer}>
        <View style={styles.switchContainer}>
          <TouchableOpacity
            style={[styles.switchButton, !isLogin && styles.switchButtonInactive]}
            onPress={() => setIsLogin(true)}
          >
            <Text style={[styles.switchText, isLogin && styles.switchTextActive]}>Login</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.switchButton, isLogin && styles.switchButtonInactive]}
            onPress={() => setIsLogin(false)}
          >
            <Text style={[styles.switchText, !isLogin && styles.switchTextActive]}>Sign Up</Text>
          </TouchableOpacity>
        </View>

        {!isLogin && (
          <View style={styles.inputGroup}>
            <Ionicons name="person-outline" size={20} color="#00BFA5" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              placeholderTextColor="#666"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
          </View>
        )}

        <View style={styles.inputGroup}>
          <Ionicons name="mail-outline" size={20} color="#00BFA5" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#666"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        <View style={styles.inputGroup}>
          <Ionicons name="lock-closed-outline" size={20} color="#00BFA5" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#666"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        {!isLogin && (
          <View style={styles.inputGroup}>
            <MaterialCommunityIcons name="face" size={20} color="#00BFA5" style={styles.inputIcon} />
            <View style={styles.skinTypeContainer}>
              <Text style={styles.skinTypeLabel}>Skin Type:</Text>
              <View style={styles.skinTypeOptions}>
                {skinTypes.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.skinTypeChip,
                      skinType === type && styles.skinTypeChipActive
                    ]}
                    onPress={() => setSkinType(type)}
                  >
                    <Text
                      style={[
                        styles.skinTypeChipText,
                        skinType === type && styles.skinTypeChipTextActive
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.7}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <MaterialCommunityIcons
                name={isLogin ? 'login' : 'account-plus'}
                size={24}
                color="#fff"
              />
              <Text style={styles.submitButtonText}>
                {isLogin ? 'Login' : 'Create Account'}
              </Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.featuresContainer}>
          <Text style={styles.featuresTitle}>What you'll get:</Text>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={18} color="#00BFA5" />
            <Text style={styles.featureText}>AI-powered skin analysis</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={18} color="#00BFA5" />
            <Text style={styles.featureText}>Personalized treatment recommendations</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={18} color="#00BFA5" />
            <Text style={styles.featureText}>Save and track your scan history</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={18} color="#00BFA5" />
            <Text style={styles.featureText}>Generate detailed PDF reports</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    paddingTop: 80,
    paddingBottom: 40,
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
  },
  tagline: {
    fontSize: 14,
    color: '#888',
    marginTop: 8,
  },
  formContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  switchContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  switchButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: 'rgba(0, 191, 165, 0.2)',
  },
  switchButtonInactive: {
    backgroundColor: 'transparent',
  },
  switchText: {
    fontSize: 16,
    color: '#888',
    fontWeight: '600',
  },
  switchTextActive: {
    color: '#00BFA5',
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(0, 191, 165, 0.2)',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: '#fff',
  },
  skinTypeContainer: {
    flex: 1,
    paddingVertical: 12,
  },
  skinTypeLabel: {
    fontSize: 14,
    color: '#888',
    marginBottom: 8,
  },
  skinTypeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skinTypeChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  skinTypeChipActive: {
    backgroundColor: 'rgba(0, 191, 165, 0.3)',
    borderColor: '#00BFA5',
  },
  skinTypeChipText: {
    fontSize: 13,
    color: '#888',
  },
  skinTypeChipTextActive: {
    color: '#00BFA5',
    fontWeight: '600',
  },
  submitButton: {
    flexDirection: 'row',
    backgroundColor: '#00BFA5',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  featuresContainer: {
    marginTop: 32,
    backgroundColor: 'rgba(0, 191, 165, 0.1)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 191, 165, 0.2)',
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#00BFA5',
    marginBottom: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    fontSize: 14,
    color: '#ccc',
    marginLeft: 10,
    flex: 1,
  },
});

export default AuthScreen;
