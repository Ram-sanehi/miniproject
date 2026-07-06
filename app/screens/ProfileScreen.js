import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import * as ImagePicker from 'expo-image-picker';
import { CameraView, useCameraPermissions } from 'expo-camera';

const ProfileScreen = () => {
  const navigation = useNavigation();
  const { currentUser, logout, updateProfile, updateProfilePicture } = useApp();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [isUpdating, setIsUpdating] = useState(false);
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editSkinType, setEditSkinType] = useState(currentUser?.skinType || 'Normal');

  const skinTypes = ['Normal', 'Oily', 'Dry', 'Combination', 'Sensitive'];

  const pickImage = async (useCamera = false) => {
    setShowCameraModal(false);

    if (useCamera) {
      if (!cameraPermission) {
        await requestCameraPermission();
      }
      if (!cameraPermission?.granted) {
        Alert.alert('Permission Required', 'We need camera access to take a photo.');
        return;
      }
    } else {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'We need gallery access to select images.');
        return;
      }
    }

    try {
      let result;
      if (useCamera) {
        setShowCameraModal(true);
        return;
      } else {
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 1,
        });
      }

      if (!result.canceled && result.assets[0]) {
        await updateProfilePicture(result.assets[0].uri);
        Alert.alert('Success', 'Profile picture updated!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile picture');
      console.error('Error picking image:', error);
    }
  };

  const handleTakePhoto = async (uri) => {
    try {
      await updateProfilePicture(uri);
      setShowCameraModal(false);
      Alert.alert('Success', 'Profile picture updated!');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile picture');
    }
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      Alert.alert('Error', 'Name cannot be empty');
      return;
    }

    setIsUpdating(true);
    const result = await updateProfile({
      name: editName.trim(),
      skinType: editSkinType,
    });
    setIsUpdating(false);

    if (result.success) {
      Alert.alert('Success', 'Profile updated!');
      setShowEditModal(false);
    } else {
      Alert.alert('Error', result.error || 'Failed to update profile');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color="#f44336" />
        </TouchableOpacity>
      </View>

      <View style={styles.profileSection}>
        <TouchableOpacity
          style={styles.avatarContainer}
          onPress={() => {
            Alert.alert(
              'Profile Picture',
              'Choose an option',
              [
                { text: 'Take Photo', onPress: () => pickImage(true) },
                { text: 'Choose from Gallery', onPress: () => pickImage(false) },
                { text: 'Cancel', style: 'cancel' },
              ]
            );
          }}
        >
          {currentUser?.profilePic ? (
            <Image source={{ uri: currentUser.profilePic }} style={styles.avatarImage} />
          ) : (
            <MaterialCommunityIcons name="account-circle" size={80} color="#00BFA5" />
          )}
          <View style={styles.editBadge}>
            <Ionicons name="camera" size={14} color="#fff" />
          </View>
        </TouchableOpacity>
        <Text style={styles.userName}>{currentUser?.name || 'Guest'}</Text>
        <Text style={styles.userEmail}>{currentUser?.email || ''}</Text>
        <View style={styles.skinTypeBadge}>
          <MaterialCommunityIcons name="face" size={16} color="#00BFA5" />
          <Text style={styles.skinTypeText}>{currentUser?.skinType || 'Normal'} Skin</Text>
        </View>
      </View>

      <View style={styles.section}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => setShowEditModal(true)}
        >
          <View style={styles.menuIconContainer}>
            <Ionicons name="person" size={22} color="#00BFA5" />
          </View>
          <Text style={styles.menuItemText}>Edit Profile</Text>
          <Ionicons name="chevron-forward" size={24} color="#666" />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About Dermalynx AI</Text>
        <View style={styles.aboutCard}>
          <Text style={styles.aboutText}>Version 1.0.0</Text>
          <Text style={styles.aboutDescription}>
            AI-powered skin diagnosis assistant that helps you understand your skin health instantly.
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Features</Text>
        <View style={styles.featureList}>
          <View style={styles.featureItem}>
            <MaterialCommunityIcons name="camera" size={20} color="#00BFA5" />
            <Text style={styles.featureText}>AI Skin Analysis</Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialCommunityIcons name="chat-processing" size={20} color="#00BFA5" />
            <Text style={styles.featureText}>Smart Chat Assistant</Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialCommunityIcons name="file-document" size={20} color="#00BFA5" />
            <Text style={styles.featureText}>PDF Reports</Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialCommunityIcons name="hospital" size={20} color="#00BFA5" />
            <Text style={styles.featureText}>Hospital Locator</Text>
          </View>
        </View>
      </View>

      <View style={{ height: 40 }} />

      {/* Edit Profile Modal */}
      <Modal
        visible={showEditModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <Ionicons name="close" size={28} color="#fff" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.editGroup}>
                <Text style={styles.editLabel}>Name</Text>
                <TextInput
                  style={styles.editInput}
                  value={editName}
                  onChangeText={setEditName}
                  placeholder="Enter your name"
                  placeholderTextColor="#666"
                />
              </View>

              <View style={styles.editGroup}>
                <Text style={styles.editLabel}>Skin Type</Text>
                <View style={styles.skinTypeSelector}>
                  {skinTypes.map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.skinTypeOption,
                        editSkinType === type && styles.skinTypeOptionActive
                      ]}
                      onPress={() => setEditSkinType(type)}
                    >
                      <Text
                        style={[
                          styles.skinTypeOptionText,
                          editSkinType === type && styles.skinTypeOptionTextActive
                        ]}
                      >
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowEditModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveButton}
                onPress={handleSaveProfile}
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Camera Modal */}
      <Modal
        visible={showCameraModal}
        animationType="slide"
        transparent={false}
      >
        <View style={styles.cameraModalContainer}>
          <CameraView
            style={styles.camera}
            facing="front"
          >
            <View style={styles.cameraControls}>
              <TouchableOpacity
                style={styles.cameraCloseButton}
                onPress={() => setShowCameraModal(false)}
              >
                <Ionicons name="close" size={28} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cameraCaptureButton}
                onPress={async () => {
                  // Camera capture handled by parent component
                }}
              >
                <View style={styles.captureInner} />
              </TouchableOpacity>
              <View style={{ width: 50 }} />
            </View>
          </CameraView>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 50, paddingBottom: 16 },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 20, fontWeight: '600', color: '#fff' },
  logoutButton: { padding: 8 },
  profileSection: { alignItems: 'center', padding: 32 },
  avatarContainer: { position: 'relative', marginBottom: 16 },
  avatarImage: { width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: '#00BFA5' },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#00BFA5',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#0a0a0a',
  },
  userName: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  userEmail: { fontSize: 14, color: '#888', marginTop: 4 },
  skinTypeBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0, 191, 165, 0.2)', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginTop: 12 },
  skinTypeText: { fontSize: 14, color: '#00BFA5', marginLeft: 6 },
  section: { paddingHorizontal: 16, marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#fff', marginBottom: 16 },
  menuItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 12, padding: 16 },
  menuIconContainer: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0, 191, 165, 0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  menuItemText: { flex: 1, fontSize: 16, color: '#fff' },
  aboutCard: { backgroundColor: 'rgba(0, 191, 165, 0.1)', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: 'rgba(0, 191, 165, 0.2)' },
  aboutText: { fontSize: 18, fontWeight: '600', color: '#00BFA5', marginBottom: 8 },
  aboutDescription: { fontSize: 14, color: '#888', lineHeight: 22 },
  featureList: { backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 16, padding: 16 },
  featureItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  featureText: { fontSize: 15, color: '#fff', marginLeft: 12 },
  // Modal styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.8)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#1a1a1a', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: 'rgba(255, 255, 255, 0.1)' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  modalBody: { padding: 20 },
  editGroup: { marginBottom: 24 },
  editLabel: { fontSize: 14, color: '#888', marginBottom: 8 },
  editInput: { backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 12, padding: 16, fontSize: 16, color: '#fff', borderWidth: 1, borderColor: 'rgba(0, 191, 165, 0.2)' },
  skinTypeSelector: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  skinTypeOption: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: 'rgba(255, 255, 255, 0.1)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)' },
  skinTypeOptionActive: { backgroundColor: 'rgba(0, 191, 165, 0.3)', borderColor: '#00BFA5' },
  skinTypeOptionText: { fontSize: 14, color: '#888' },
  skinTypeOptionTextActive: { fontSize: 14, color: '#00BFA5', fontWeight: '600' },
  modalFooter: { flexDirection: 'row', padding: 20, gap: 12 },
  cancelButton: { flex: 1, paddingVertical: 16, borderRadius: 12, backgroundColor: 'rgba(255, 255, 255, 0.1)', alignItems: 'center' },
  cancelButtonText: { fontSize: 16, color: '#fff', fontWeight: '600' },
  saveButton: { flex: 1, paddingVertical: 16, borderRadius: 12, backgroundColor: '#00BFA5', alignItems: 'center' },
  saveButtonText: { fontSize: 16, color: '#fff', fontWeight: '600' },
  // Camera modal styles
  cameraModalContainer: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  cameraControls: { position: 'absolute', bottom: 40, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  cameraCloseButton: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center' },
  cameraCaptureButton: { width: 70, height: 70, borderRadius: 35, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', borderWidth: 4, borderColor: 'rgba(0, 0, 0, 0.3)' },
  captureInner: { width: 55, height: 55, borderRadius: 27.5, backgroundColor: '#00BFA5' },
});

export default ProfileScreen;
