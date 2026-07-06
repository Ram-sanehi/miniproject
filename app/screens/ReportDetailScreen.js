import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Alert, Linking } from 'react-native';
import { MaterialCommunityIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { generatePDFReport, sharePDF } from '../services/reportGenerator';

const ReportDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { report } = route.params || {};
  const [expandedSection, setExpandedSection] = useState(null);

  const handleShare = async () => {
    if (!report) return;
    Alert.alert('Share Report', 'Generate and share this report?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Share',
        onPress: async () => {
          const result = await generatePDFReport(report);
          if (result.success) {
            await sharePDF(result.uri);
          } else {
            Alert.alert('Error', result.error);
          }
        },
      },
    ]);
  };

  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'mild': return '#4CAF50';
      case 'moderate': return '#FF9800';
      case 'severe': return '#f44336';
      case 'high': return '#f44336';
      case 'low': return '#4CAF50';
      default: return '#888';
    }
  };

  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  if (!report) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No report data available</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detailed Report</Text>
        <TouchableOpacity onPress={handleShare} style={styles.shareButton}>
          <MaterialCommunityIcons name="share-variant" size={24} color="#00BFA5" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* Main Diagnosis Card */}
        <View style={styles.diagnosisCard}>
          <View style={styles.diagnosisHeader}>
            <View style={styles.iconCircle}>
              <MaterialCommunityIcons name="microscope" size={32} color="#fff" />
            </View>
            <Text style={styles.diagnosisTitle}>Diagnosis Result</Text>
          </View>

          <Text style={styles.diseaseName}>{report.disease}</Text>

          {report.scientificName && (
            <View style={styles.scientificNameBox}>
              <FontAwesome5 name="dna" size={14} color="#00BFA5" />
              <Text style={styles.scientificName}>{report.scientificName}</Text>
            </View>
          )}

          <View style={styles.metricsRow}>
            <View style={styles.metricBox}>
              <Ionicons name="analytics" size={24} color="#00BFA5" />
              <Text style={styles.metricValue}>{report.confidence}%</Text>
              <Text style={styles.metricLabel}>Confidence</Text>
            </View>
            <View style={[styles.metricBox, { backgroundColor: getSeverityColor(report.severity) + '20' }]}>
              <MaterialCommunityIcons name="gauge" size={24} color={getSeverityColor(report.severity)} />
              <Text style={[styles.metricValue, { color: getSeverityColor(report.severity) }]}>{report.severity}</Text>
              <Text style={styles.metricLabel}>Severity</Text>
            </View>
          </View>
        </View>

        {/* Patient Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.cardHeader}>
            <Ionicons name="person" size={20} color="#00BFA5" />
            <Text style={styles.cardTitle}>Patient Information</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Name:</Text>
            <Text style={styles.infoValue}>{report.patientName}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Scan Date:</Text>
            <Text style={styles.infoValue}>{new Date(report.scanDate).toLocaleString()}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Report ID:</Text>
            <Text style={styles.infoValue}>#{report.id?.slice(-8) || Date.now().toString().slice(-8)}</Text>
          </View>
        </View>

        {/* Description Section */}
        {report.description && (
          <View style={styles.detailCard}>
            <TouchableOpacity style={styles.sectionHeader} onPress={() => toggleSection('description')}>
              <View style={styles.sectionHeaderLeft}>
                <MaterialCommunityIcons name="text-box" size={22} color="#00BFA5" />
                <Text style={styles.sectionTitle}>About This Condition</Text>
              </View>
              <Ionicons name={expandedSection === 'description' ? 'chevron-up' : 'chevron-down'} size={24} color="#666" />
            </TouchableOpacity>
            {(expandedSection === 'description' || !expandedSection) && (
              <Text style={styles.sectionContent}>{report.description}</Text>
            )}
          </View>
        )}

        {/* Treatment Section */}
        {(report.treatment || report.recommendation) && (
          <View style={styles.detailCard}>
            <TouchableOpacity style={styles.sectionHeader} onPress={() => toggleSection('treatment')}>
              <View style={styles.sectionHeaderLeft}>
                <MaterialCommunityIcons name="pill" size={22} color="#00BFA5" />
                <Text style={styles.sectionTitle}>Treatment & Care</Text>
              </View>
              <Ionicons name={expandedSection === 'treatment' ? 'chevron-up' : 'chevron-down'} size={24} color="#666" />
            </TouchableOpacity>
            {(expandedSection === 'treatment' || !expandedSection) && (
              <View style={styles.treatmentContent}>
                <View style={styles.tipBox}>
                  <Ionicons name="medical" size={18} color="#00BFA5" />
                  <Text style={styles.tipText}>{report.treatment || report.recommendation}</Text>
                </View>
              </View>
            )}
          </View>
        )}

        {/* Prevention Section */}
        {report.prevention && (
          <View style={styles.detailCard}>
            <TouchableOpacity style={styles.sectionHeader} onPress={() => toggleSection('prevention')}>
              <View style={styles.sectionHeaderLeft}>
                <MaterialCommunityIcons name="shield-checkmark" size={22} color="#00BFA5" />
                <Text style={styles.sectionTitle}>Prevention Tips</Text>
              </View>
              <Ionicons name={expandedSection === 'prevention' ? 'chevron-up' : 'chevron-down'} size={24} color="#666" />
            </TouchableOpacity>
            {(expandedSection === 'prevention' || !expandedSection) && (
              <View style={styles.preventionContent}>
                <View style={styles.tipBox}>
                  <MaterialCommunityIcons name="sun-compass" size={18} color="#4CAF50" />
                  <Text style={styles.tipText}>{report.prevention}</Text>
                </View>
              </View>
            )}
          </View>
        )}

        {/* When to See a Doctor */}
        <View style={styles.doctorCard}>
          <View style={styles.cardHeader}>
            <MaterialCommunityIcons name="hospital" size={20} color="#f44336" />
            <Text style={styles.cardTitle}>When to See a Doctor</Text>
          </View>
          <View style={styles.doctorList}>
            <View style={styles.doctorItem}>
              <Ionicons name="alert-circle" size={18} color="#FF9800" />
              <Text style={styles.doctorText}>If symptoms worsen or spread</Text>
            </View>
            <View style={styles.doctorItem}>
              <Ionicons name="alert-circle" size={18} color="#FF9800" />
              <Text style={styles.doctorText}>If over-the-counter treatments don't help</Text>
            </View>
            <View style={styles.doctorItem}>
              <Ionicons name="alert-circle" size={18} color="#FF9800" />
              <Text style={styles.doctorText}>If the area becomes painful or bleeds</Text>
            </View>
            <View style={styles.doctorItem}>
              <Ionicons name="alert-circle" size={18} color="#FF9800" />
              <Text style={styles.doctorText}>For proper diagnosis and treatment plan</Text>
            </View>
          </View>
        </View>

        {/* Scanned Image */}
        {report.imageUrl && (
          <View style={styles.imageSection}>
            <View style={styles.imageLabelRow}>
              <MaterialCommunityIcons name="image" size={18} color="#00BFA5" />
              <Text style={styles.imageLabel}>Scanned Image</Text>
            </View>
            <Image source={{ uri: report.imageUrl }} style={styles.scannedImage} />
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.shareButtonLarge} onPress={handleShare}>
            <MaterialCommunityIcons name="file-pdf-box" size={22} color="#fff" />
            <Text style={styles.shareButtonText}>Download PDF Report</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.hospitalButton}
            onPress={() => navigation.navigate('Hospital')}
          >
            <MaterialCommunityIcons name="hospital-building" size={22} color="#fff" />
            <Text style={styles.hospitalButtonText}>Find Nearby Hospitals</Text>
          </TouchableOpacity>
        </View>

        {/* Disclaimer */}
        <View style={styles.disclaimerCard}>
          <View style={styles.disclaimerRow}>
            <MaterialCommunityIcons name="alert" size={20} color="#FF9800" />
            <Text style={styles.disclaimerText}>
              This AI-generated report is for informational purposes only and does not constitute medical advice.
              Always consult a qualified dermatologist for proper diagnosis and treatment.
            </Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 50, paddingBottom: 16 },
  backButton: { padding: 8 },
  headerTitle: { fontSize: 20, fontWeight: '600', color: '#fff' },
  shareButton: { padding: 8 },
  content: { padding: 16 },

  // Diagnosis Card
  diagnosisCard: {
    backgroundColor: 'rgba(0, 191, 165, 0.15)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 191, 165, 0.3)',
    marginBottom: 16,
  },
  diagnosisHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#00BFA5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  diagnosisTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  diseaseName: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  scientificNameBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 191, 165, 0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  scientificName: {
    fontSize: 13,
    color: '#00BFA5',
    fontStyle: 'italic',
    marginLeft: 6,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  metricBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 191, 165, 0.2)',
    padding: 16,
    borderRadius: 16,
    minWidth: 120,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00BFA5',
    marginTop: 4,
  },
  metricLabel: {
    fontSize: 11,
    color: '#888',
    marginTop: 4,
  },

  // Info Card
  infoCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  infoLabel: {
    fontSize: 14,
    color: '#888',
  },
  infoValue: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },

  // Detail Cards (expandable sections)
  detailCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 10,
  },
  sectionContent: {
    fontSize: 14,
    color: '#ccc',
    lineHeight: 22,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  treatmentContent: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  preventionContent: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(0, 191, 165, 0.1)',
    padding: 12,
    borderRadius: 12,
  },
  tipText: {
    fontSize: 14,
    color: '#ccc',
    lineHeight: 20,
    marginLeft: 10,
    flex: 1,
  },

  // Doctor Card
  doctorCard: {
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(244, 67, 54, 0.2)',
    marginBottom: 16,
  },
  doctorList: {
    marginTop: 12,
  },
  doctorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  doctorText: {
    fontSize: 14,
    color: '#ccc',
    marginLeft: 10,
    flex: 1,
  },

  // Image Section
  imageSection: {
    marginTop: 8,
    marginBottom: 16,
  },
  imageLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  imageLabel: {
    fontSize: 14,
    color: '#888',
    marginLeft: 6,
  },
  scannedImage: {
    width: '100%',
    height: 250,
    borderRadius: 16,
  },

  // Action Buttons
  actionButtons: {
    marginBottom: 16,
  },
  shareButtonLarge: {
    flexDirection: 'row',
    backgroundColor: '#00BFA5',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  shareButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  hospitalButton: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 191, 165, 0.2)',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 191, 165, 0.3)',
  },
  hospitalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#00BFA5',
    marginLeft: 8,
  },

  // Disclaimer
  disclaimerCard: {
    backgroundColor: 'rgba(255, 152, 0, 0.1)',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 152, 0, 0.2)',
  },
  disclaimerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  disclaimerText: {
    fontSize: 12,
    color: '#888',
    lineHeight: 18,
    marginLeft: 10,
    flex: 1,
  },

  errorText: { color: '#888', textAlign: 'center', marginTop: 40 },
});

export default ReportDetailScreen;
