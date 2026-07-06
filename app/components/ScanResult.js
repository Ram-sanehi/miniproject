import { View, Text, StyleSheet, Image } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const ScanResult = ({ result, imageUrl }) => {
  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'mild': return '#4CAF50';
      case 'moderate': return '#FF9800';
      case 'severe': return '#f44336';
      default: return '#888';
    }
  };

  if (!result) return null;

  return (
    <View style={styles.container}>
      {imageUrl && (
        <Image source={{ uri: imageUrl }} style={styles.image} />
      )}

      <View style={styles.resultCard}>
        <View style={styles.header}>
          <MaterialCommunityIcons name="microscope" size={32} color="#00BFA5" />
          <Text style={styles.diseaseName}>{result.disease}</Text>
        </View>

        <View style={styles.metrics}>
          <View style={styles.metricBox}>
            <Text style={styles.metricValue}>{result.confidence}%</Text>
            <Text style={styles.metricLabel}>Confidence</Text>
          </View>
          <View style={[styles.severityBox, { backgroundColor: getSeverityColor(result.severity) + '20' }]}>
            <Text style={[styles.severityText, { color: getSeverityColor(result.severity) }]}>{result.severity}</Text>
            <Text style={styles.metricLabel}>Severity</Text>
          </View>
        </View>

        <View style={styles.recommendationSection}>
          <Text style={styles.recommendationTitle}>📋 Recommendations</Text>
          <Text style={styles.recommendationText}>{result.recommendation}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    marginBottom: 16,
  },
  resultCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  diseaseName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
  },
  metrics: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  metricBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 191, 165, 0.2)',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
  },
  metricValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00BFA5',
  },
  metricLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  severityBox: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
  },
  severityText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  recommendationSection: {
    backgroundColor: 'rgba(0, 191, 165, 0.1)',
    borderRadius: 12,
    padding: 16,
  },
  recommendationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#00BFA5',
    marginBottom: 8,
  },
  recommendationText: {
    fontSize: 14,
    color: '#ccc',
    lineHeight: 22,
  },
});

export default ScanResult;
