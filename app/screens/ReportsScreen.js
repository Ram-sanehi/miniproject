import { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Modal } from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { generatePDFReport, sharePDF } from '../services/reportGenerator';

const ReportsScreen = () => {
  const navigation = useNavigation();
  const { reports, deleteReport } = useApp();
  const [selectedReport, setSelectedReport] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const handleViewReport = (report) => {
    setSelectedReport(report);
    setModalVisible(true);
  };

  const handleShareReport = async () => {
    if (!selectedReport) return;

    Alert.alert('Generate & Share', 'Generate a new PDF to share?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Generate',
        onPress: async () => {
          const result = await generatePDFReport(selectedReport);
          if (result.success) {
            await sharePDF(result.uri);
          } else {
            Alert.alert('Error', result.error);
          }
        },
      },
    ]);
  };

  const handleDeleteReport = (reportId) => {
    Alert.alert('Delete Report', 'Are you sure you want to delete this report?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteReport(reportId);
          setModalVisible(false);
        },
      },
    ]);
  };

  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'mild': return '#4CAF50';
      case 'moderate': return '#FF9800';
      case 'severe': return '#f44336';
      default: return '#888';
    }
  };

  const renderReportCard = ({ item }) => (
    <TouchableOpacity
      style={styles.reportCard}
      onPress={() => handleViewReport(item)}
      activeOpacity={0.7}
    >
      <View style={styles.reportIcon}>
        <MaterialCommunityIcons name="file-document-outline" size={32} color="#00BFA5" />
      </View>
      <View style={styles.reportContent}>
        <Text style={styles.reportDisease}>{item.disease}</Text>
        <Text style={styles.reportDate}>{new Date(item.date).toLocaleDateString()} at {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
        <View style={styles.reportMeta}>
          <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(item.severity) + '20' }]}>
            <Text style={[styles.severityText, { color: getSeverityColor(item.severity) }]}>{item.severity}</Text>
          </View>
          <Text style={styles.confidence}>{item.confidence}% confidence</Text>
        </View>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={24} color="#666" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Reports</Text>
        <View style={{ width: 40 }} />
      </View>

      {reports.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="file-document-remove-outline" size={80} color="#333" />
          <Text style={styles.emptyTitle}>No Reports Yet</Text>
          <Text style={styles.emptyText}>Your skin analysis reports will appear here</Text>
          <TouchableOpacity style={styles.scanButton} onPress={() => navigation.navigate('Scan')}>
            <MaterialCommunityIcons name="camera" size={20} color="#fff" />
            <Text style={styles.scanButtonText}>Scan Now</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={reports}
          renderItem={renderReportCard}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
        />
      )}

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <MaterialCommunityIcons name="file-document" size={40} color="#00BFA5" />
              <Text style={styles.modalTitle}>{selectedReport?.disease}</Text>
            </View>

            <View style={styles.modalInfo}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Date:</Text>
                <Text style={styles.infoValue}>{new Date(selectedReport?.date || '').toLocaleDateString()}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Severity:</Text>
                <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(selectedReport?.severity) + '20' }]}>
                  <Text style={[styles.severityText, { color: getSeverityColor(selectedReport?.severity) }]}>{selectedReport?.severity}</Text>
                </View>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Confidence:</Text>
                <Text style={styles.infoValue}>{selectedReport?.confidence}%</Text>
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.actionButton} onPress={handleShareReport}>
                <MaterialCommunityIcons name="share-variant" size={20} color="#fff" />
                <Text style={styles.actionButtonText}>Share</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionButton, styles.deleteButton]} onPress={() => handleDeleteReport(selectedReport?.id)}>
                <MaterialCommunityIcons name="delete-outline" size={20} color="#fff" />
                <Text style={styles.actionButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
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
  listContent: { padding: 16 },
  reportCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 16, padding: 16, marginBottom: 12 },
  reportIcon: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(0, 191, 165, 0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  reportContent: { flex: 1 },
  reportDisease: { fontSize: 16, fontWeight: '600', color: '#fff' },
  reportDate: { fontSize: 12, color: '#888', marginTop: 4 },
  reportMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  severityBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  severityText: { fontSize: 12, fontWeight: '600' },
  confidence: { fontSize: 12, color: '#666' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { fontSize: 20, fontWeight: '600', color: '#fff', marginTop: 20 },
  emptyText: { fontSize: 14, color: '#666', marginTop: 8, textAlign: 'center' },
  scanButton: { flexDirection: 'row', backgroundColor: '#00BFA5', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 25, marginTop: 24, alignItems: 'center' },
  scanButtonText: { fontSize: 16, fontWeight: '600', color: '#fff' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.8)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#1a1a2e', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalHeader: { alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginTop: 12 },
  modalInfo: { backgroundColor: 'rgba(0, 191, 165, 0.1)', borderRadius: 12, padding: 16, marginBottom: 20 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  infoLabel: { fontSize: 14, color: '#888' },
  infoValue: { fontSize: 14, color: '#fff', fontWeight: '500' },
  modalActions: { flexDirection: 'row', marginBottom: 16 },
  actionButton: { flex: 1, flexDirection: 'row', backgroundColor: '#00BFA5', padding: 14, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  deleteButton: { backgroundColor: '#f44336' },
  actionButtonText: { fontSize: 16, fontWeight: '600', color: '#fff' },
  closeButton: { padding: 14, alignItems: 'center' },
  closeButtonText: { fontSize: 16, color: '#888' },
});

export default ReportsScreen;
