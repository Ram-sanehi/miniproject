import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert, Linking, TextInput, Modal, ScrollView } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { getCurrentLocation, searchNearbyHospitals, geocodeAddress } from '../services/locationService';

const HospitalScreen = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [hospitals, setHospitals] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [manualModalVisible, setManualModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    loadHospitals();
  }, []);

  const loadHospitals = async () => {
    setLoading(true);
    const locationResult = await getCurrentLocation();

    if (locationResult.success) {
      setCurrentLocation({
        latitude: locationResult.latitude,
        longitude: locationResult.longitude,
        label: 'Current Location',
      });
      await fetchHospitals(locationResult.latitude, locationResult.longitude);
    } else {
      Alert.alert(
        'Location Access Denied',
        'Please allow location access or enter your location manually.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Enter Manually', onPress: () => setManualModalVisible(true) },
        ]
      );
      setLoading(false);
    }
  };

  const fetchHospitals = async (lat, lon) => {
    const result = await searchNearbyHospitals(lat, lon, 50);
    if (result.success) {
      setHospitals(result.hospitals);
    } else {
      Alert.alert('Error', result.error || 'Failed to fetch hospitals');
      setHospitals([]);
    }
    setLoading(false);
  };

  const handleManualLocation = async () => {
    if (!searchQuery.trim()) {
      Alert.alert('Error', 'Please enter a city or area name');
      return;
    }

    setSearching(true);
    const result = await geocodeAddress(searchQuery);

    if (result.success) {
      setCurrentLocation({
        latitude: result.latitude,
        longitude: result.longitude,
        label: result.displayName.split(',')[0],
      });
      await fetchHospitals(result.latitude, result.longitude);
      setManualModalVisible(false);
      setSearchQuery('');
    } else {
      Alert.alert('Error', 'Location not found. Try a different search term.');
    }
    setSearching(false);
  };

  const openDirections = (hospital) => {
    const lat = parseFloat(hospital.latitude);
    const lon = parseFloat(hospital.longitude);
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`;
    Linking.openURL(url).catch(() => Alert.alert('Error', 'Unable to open maps'));
  };

  const renderHospitalCard = ({ item }) => (
    <View style={styles.hospitalCard}>
      <View style={styles.hospitalHeader}>
        <View style={styles.hospitalInfo}>
          <Text style={styles.hospitalName}>{item.name}</Text>
          <Text style={styles.hospitalAddress} numberOfLines={2}>{item.address}</Text>
        </View>
      </View>

      <View style={styles.hospitalMeta}>
        <View style={styles.metaItem}>
          <MaterialCommunityIcons name="map-marker-distance" size={16} color="#00BFA5" />
          <Text style={styles.metaText}>{item.distance} km away</Text>
        </View>
        <View style={styles.metaItem}>
          <MaterialCommunityIcons name="hospital-building" size={16} color="#00BFA5" />
          <Text style={styles.metaText} capitalize>{item.type}</Text>
        </View>
      </View>

      <View style={styles.hospitalActions}>
        <TouchableOpacity style={styles.actionButton} onPress={() => openDirections(item)}>
          <MaterialCommunityIcons name="directions" size={20} color="#fff" />
          <Text style={styles.actionButtonText}>Directions</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00BFA5" />
        <Text style={styles.loadingText}>Finding nearby hospitals...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Find Hospital</Text>
        <TouchableOpacity onPress={() => setManualModalVisible(true)} style={styles.locationButton}>
          <MaterialCommunityIcons name="map-marker" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      {currentLocation && (
        <View style={styles.locationBar}>
          <MaterialCommunityIcons name="map-marker-circle" size={16} color="#00BFA5" />
          <Text style={styles.locationText}>{currentLocation.label}</Text>
        </View>
      )}

      <FlatList
        data={hospitals}
        renderItem={renderHospitalCard}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        refreshing={loading}
        onRefresh={loadHospitals}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="hospital-building" size={48} color="#444" />
            <Text style={styles.emptyText}>No hospitals found nearby</Text>
            <Text style={styles.emptySubtext}>Try searching for a different location</Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setManualModalVisible(true)}
      >
        <MaterialCommunityIcons name="map-search" size={24} color="#fff" />
      </TouchableOpacity>

      {/* Manual Location Modal */}
      <Modal
        visible={manualModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setManualModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Enter Location</Text>
              <TouchableOpacity onPress={() => setManualModalVisible(false)}>
                <Ionicons name="close" size={28} color="#fff" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalLabel}>Search by city or area</Text>
              <TextInput
                style={styles.searchInput}
                placeholder="e.g., Mumbai, Delhi, Bangalore..."
                placeholderTextColor="#666"
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={handleManualLocation}
              />

              <TouchableOpacity
                style={[styles.searchButton, searching && styles.searchButtonDisabled]}
                onPress={handleManualLocation}
                disabled={searching}
              >
                {searching ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <MaterialCommunityIcons name="magnify" size={20} color="#fff" />
                    <Text style={styles.searchButtonText}>Search</Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.useCurrentLocation}
                onPress={() => {
                  setManualModalVisible(false);
                  loadHospitals();
                }}
              >
                <MaterialCommunityIcons name="crosshairs-gps" size={20} color="#00BFA5" />
                <Text style={styles.useCurrentLocationText}>Use Current Location</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 50, paddingBottom: 16 },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 20, fontWeight: '600', color: '#fff' },
  locationButton: { padding: 8, backgroundColor: 'rgba(0, 191, 165, 0.2)', borderRadius: 20, paddingHorizontal: 12 },
  locationBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, backgroundColor: 'rgba(0, 191, 165, 0.1)', marginHorizontal: 16, borderRadius: 12, marginBottom: 8 },
  locationText: { color: '#00BFA5', fontSize: 13, fontWeight: '500', marginLeft: 6 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: '#888', marginTop: 16 },
  listContent: { padding: 16, paddingBottom: 100 },
  hospitalCard: { backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 16, padding: 16, marginBottom: 16 },
  hospitalHeader: { marginBottom: 12 },
  hospitalInfo: { flex: 1 },
  hospitalName: { fontSize: 16, fontWeight: '600', color: '#fff', marginBottom: 6 },
  hospitalAddress: { fontSize: 13, color: '#888' },
  hospitalMeta: { flexDirection: 'row', marginBottom: 12, flexWrap: 'wrap' },
  metaItem: { flexDirection: 'row', alignItems: 'center', marginRight: 16 },
  metaText: { fontSize: 13, color: '#888', marginLeft: 6 },
  hospitalActions: { flexDirection: 'row' },
  actionButton: { flex: 1, flexDirection: 'row', backgroundColor: '#00BFA5', padding: 12, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  actionButtonText: { fontSize: 14, fontWeight: '600', color: '#fff', marginLeft: 8 },
  fab: { position: 'absolute', bottom: 24, right: 24, backgroundColor: '#00BFA5', width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4 },
  emptyContainer: { padding: 40, alignItems: 'center' },
  emptyText: { color: '#888', fontSize: 16, marginTop: 16, textAlign: 'center' },
  emptySubtext: { color: '#666', fontSize: 14, marginTop: 8, textAlign: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.8)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#1a1a2e', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: 'rgba(255, 255, 255, 0.1)' },
  modalTitle: { fontSize: 20, fontWeight: '600', color: '#fff' },
  modalBody: { padding: 20 },
  modalLabel: { fontSize: 14, color: '#888', marginBottom: 8 },
  searchInput: { backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 12, padding: 14, fontSize: 16, color: '#fff', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', marginBottom: 16 },
  searchButton: { flexDirection: 'row', backgroundColor: '#00BFA5', padding: 14, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  searchButtonDisabled: { opacity: 0.6 },
  searchButtonText: { fontSize: 16, fontWeight: '600', color: '#fff', marginLeft: 8 },
  useCurrentLocation: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 12, borderWidth: 1, borderColor: 'rgba(0, 191, 165, 0.3)', borderRadius: 12 },
  useCurrentLocationText: { fontSize: 15, color: '#00BFA5', fontWeight: '500', marginLeft: 8 },
});

export default HospitalScreen;
