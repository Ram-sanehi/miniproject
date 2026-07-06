import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';

const { width } = Dimensions.get('window');

const HomeScreen = () => {
  const navigation = useNavigation();
  const { currentUser, reports, getStats } = useApp();
  const [stats, setStats] = React.useState({ totalScans: 0, diseasesFound: [] });
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
    loadStats();
  }, []);

  const loadStats = async () => {
    const data = await getStats();
    setStats(data);
  };

  const quickActions = [
    {
      id: 'scan',
      title: 'Scan Skin',
      icon: 'camera',
      color: '#00BFA5',
      screen: 'Scan',
    },
    {
      id: 'chat',
      title: 'Chat Assistant',
      icon: 'chatbubbles',
      color: '#7C4DFF',
      screen: 'Chat',
    },
    {
      id: 'reports',
      title: 'My Reports',
      icon: 'documents',
      color: '#FF6B6B',
      screen: 'Reports',
    },
    {
      id: 'hospital',
      title: 'Find Hospital',
      icon: 'location',
      color: '#4ECDC4',
      screen: 'Hospital',
    },
  ];

  const recentReports = reports.slice(0, 3);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, 👋</Text>
            <Text style={styles.userName}>{currentUser?.name || 'User'}</Text>
          </View>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => navigation.navigate('Profile')}
          >
            <Ionicons name="person-circle-outline" size={40} color="#00BFA5" />
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {quickActions.map((action, index) => (
              <TouchableOpacity
                key={action.id}
                style={[styles.actionCard, { backgroundColor: action.color + '20' }]}
                onPress={() => navigation.navigate(action.screen)}
                activeOpacity={0.7}
              >
                <View style={[styles.iconContainer, { backgroundColor: action.color }]}>
                  <Ionicons name={action.icon} size={24} color="#fff" />
                </View>
                <Text style={styles.actionTitle}>{action.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Stats Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Statistics</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.totalScans}</Text>
              <Text style={styles.statLabel}>Total Scans</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{reports.length}</Text>
              <Text style={styles.statLabel}>Reports</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {stats.diseasesFound?.length || 0}
              </Text>
              <Text style={styles.statLabel}>Conditions</Text>
            </View>
          </View>
        </View>

        {/* Recent Reports */}
        {recentReports.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recent Reports</Text>
            {recentReports.map((report) => (
              <TouchableOpacity
                key={report.id}
                style={styles.recentReportCard}
                onPress={() => navigation.navigate('Reports')}
                activeOpacity={0.7}
              >
                <View style={styles.reportLeft}>
                  <View style={styles.reportIcon}>
                    <Ionicons name="document-text" size={24} color="#00BFA5" />
                  </View>
                  <View style={styles.reportInfo}>
                    <Text style={styles.reportDisease}>{report.disease}</Text>
                    <Text style={styles.reportDate}>
                      {new Date(report.date).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
                <View style={styles.severityBadge}>
                  <Text style={styles.severityText}>{report.severity}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* AI Feature Highlight */}
        <View style={styles.aiCard}>
          <View style={styles.aiCardContent}>
            <Ionicons name="sparkles" size={40} color="#00BFA5" />
            <Text style={styles.aiTitle}>AI-Powered Diagnosis</Text>
            <Text style={styles.aiDescription}>
              Get instant skin condition analysis with our advanced AI technology
            </Text>
            <TouchableOpacity
              style={styles.aiButton}
              onPress={() => navigation.navigate('Scan')}
            >
              <Text style={styles.aiButtonText}>Try Now</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  greeting: {
    fontSize: 16,
    color: '#888',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 4,
  },
  profileButton: {
    padding: 0,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 16,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionCard: {
    width: (width - 60) / 2,
    backgroundColor: 'rgba(0, 191, 165, 0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(0, 191, 165, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00BFA5',
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  recentReportCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  reportLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reportIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 191, 165, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  reportInfo: {
  },
  reportDisease: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  reportDate: {
    fontSize: 12,
    color: '#888',
  },
  severityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: 'rgba(0, 191, 165, 0.2)',
    borderRadius: 12,
  },
  severityText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#00BFA5',
  },
  aiCard: {
    margin: 20,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: 'rgba(0, 191, 165, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 191, 165, 0.3)',
  },
  aiCardContent: {
    padding: 24,
    alignItems: 'center',
  },
  aiTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 12,
  },
  aiDescription: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#00BFA5',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 16,
  },
  aiButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

export default HomeScreen;
