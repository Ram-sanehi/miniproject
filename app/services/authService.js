import AsyncStorage from '@react-native-async-storage/async-storage';

const USER_KEY = '@dermalynx_user';
const PROFILE_PIC_KEY = '@dermalynx_profile_pic';

export const authService = {
  /**
   * Create a new user account
   * @param {Object} userData - { name, email, password, skinType }
   */
  createUser: async (userData) => {
    try {
      const existingUser = await AsyncStorage.getItem(USER_KEY);
      if (existingUser) {
        const parsed = JSON.parse(existingUser);
        if (parsed.email === userData.email) {
          return { success: false, error: 'Email already registered' };
        }
      }

      const newUser = {
        name: userData.name,
        email: userData.email,
        password: userData.password,
        skinType: userData.skinType || 'Normal',
        createdAt: new Date().toISOString(),
      };

      await AsyncStorage.setItem(USER_KEY, JSON.stringify(newUser));
      return { success: true, user: { name: newUser.name, email: newUser.email, skinType: newUser.skinType } };
    } catch (error) {
      console.error('Error creating user:', error);
      return { success: false, error: 'Failed to create account' };
    }
  },

  /**
   * Login with email and password
   */
  login: async (email, password) => {
    try {
      const userData = await AsyncStorage.getItem(USER_KEY);
      if (!userData) {
        return { success: false, error: 'No account found. Please create one first.' };
      }

      const user = JSON.parse(userData);
      if (user.email !== email || user.password !== password) {
        return { success: false, error: 'Invalid email or password' };
      }

      return {
        success: true,
        user: { name: user.name, email: user.email, skinType: user.skinType },
      };
    } catch (error) {
      console.error('Error logging in:', error);
      return { success: false, error: 'Login failed' };
    }
  },

  /**
   * Get current logged-in user
   */
  getUser: async () => {
    try {
      const userData = await AsyncStorage.getItem(USER_KEY);
      if (!userData) {
        return null;
      }

      const user = JSON.parse(userData);
      const profilePic = await AsyncStorage.getItem(PROFILE_PIC_KEY);

      return {
        name: user.name,
        email: user.email,
        skinType: user.skinType,
        profilePic: profilePic || null,
      };
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  },

  /**
   * Logout current user
   */
  logout: async () => {
    try {
      await AsyncStorage.removeItem(USER_KEY);
      await AsyncStorage.removeItem(PROFILE_PIC_KEY);
      return { success: true };
    } catch (error) {
      console.error('Error logging out:', error);
      return { success: false, error: 'Logout failed' };
    }
  },

  /**
   * Update user profile (name, skinType, etc.)
   */
  updateUserProfile: async (updates) => {
    try {
      const userData = await AsyncStorage.getItem(USER_KEY);
      if (!userData) {
        return { success: false, error: 'No user logged in' };
      }

      const user = JSON.parse(userData);
      const updatedUser = { ...user, ...updates };

      await AsyncStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
      return {
        success: true,
        user: { name: updatedUser.name, email: updatedUser.email, skinType: updatedUser.skinType },
      };
    } catch (error) {
      console.error('Error updating profile:', error);
      return { success: false, error: 'Failed to update profile' };
    }
  },

  /**
   * Update profile picture
   * @param {string} uri - Image URI to store
   */
  updateProfilePicture: async (uri) => {
    try {
      await AsyncStorage.setItem(PROFILE_PIC_KEY, uri);
      return { success: true };
    } catch (error) {
      console.error('Error updating profile picture:', error);
      return { success: false, error: 'Failed to update profile picture' };
    }
  },

  /**
   * Check if user is logged in
   */
  isLoggedIn: async () => {
    const userData = await AsyncStorage.getItem(USER_KEY);
    return userData !== null;
  },
};
