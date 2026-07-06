import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const ReportCard = ({ report, onPress }) => {
  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'mild': return '#4CAF50';
      case 'moderate': return '#FF9800';
      case 'severe': return '#f44336';
      default: return '#888';
    }
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.iconContainer}>
        <MaterialCommunityIcons name="file-document-outline" size={28} color="#00BFA5" />
      </View>
      <View style={styles.content}>
        <Text style={styles.disease}>{report.disease}</Text>
        <Text style={styles.date}>{new Date(report.date).toLocaleDateString()}</Text>
        <View style={styles.meta}>
          <View style={[styles.badge, { backgroundColor: getSeverityColor(report.severity) + '20' }]}>
            <Text style={[styles.badgeText, { color: getSeverityColor(report.severity) }]}>{report.severity}</Text>
          </View>
          <Text style={styles.confidence}>{report.confidence}% confidence</Text>
        </View>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={24} color="#666" />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 191, 165, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  disease: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  date: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  confidence: {
    fontSize: 12,
    color: '#666',
  },
});

export default ReportCard;
