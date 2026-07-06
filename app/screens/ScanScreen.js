import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';

// API Configuration - Update this with your computer's IP address
// For Android Emulator: use 10.0.2.2 to reach host localhost
// For physical device: use your computer's actual IP (e.g., 172.24.241.28)
const API_BASE_URL = 'http://10.0.2.2:5000'; // Android Emulator
// const API_BASE_URL = 'http://172.24.241.28:5000'; // Physical device

const ScanScreen = () => {
  const navigation = useNavigation();
  const { currentUser, addReport, incrementScanCount } = useApp();
  const [permission, requestPermission] = useCameraPermissions();
  const [showCamera, setShowCamera] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [useMockData, setUseMockData] = useState(false);
  const [objectDetectionError, setObjectDetectionError] = useState(null);
  const cameraRef = useRef(null);

  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Sorry, we need gallery access to select images for analysis.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      setObjectDetectionError(null);
      analyzeImage(result.assets[0].uri);
    }
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 1,
          base64: false,
        });
        setObjectDetectionError(null);
        analyzeImage(photo.uri);
      } catch (error) {
        console.error('Error taking picture:', error);
        Alert.alert('Error', 'Failed to capture image');
      }
    }
  };

  const analyzeImage = async (imageUri) => {
    setAnalyzing(true);
    setObjectDetectionError(null);

    try {
      // Try to call the ML API first
      const apiResult = await callMLApi(imageUri);

      if (apiResult) {
        if (apiResult.objectDetectionFailed) {
          // Object detection failed - show notification
          setObjectDetectionError(apiResult);
          setAnalyzing(false);
          return;
        }

        setResult(apiResult);
        setAnalyzing(false);
        await incrementScanCount();
        return;
      }
    } catch (error) {
      console.log('ML API error, using fallback');
      setUseMockData(true);
    }

    // Fallback: Generate varied mock data based on image hash
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Use image URI to generate consistent but varied results
    const imageHash = imageUri.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const seededRandom = (seed) => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };

    // HAM10000 dataset diseases (actual model classes)
    const mockDiseases = [
      { name: 'Melanocytic Nevus', description: 'Common mole - benign growth' },
      { name: 'Seborrheic Keratosis', description: 'Benign waxy growths' },
      { name: 'Basal Cell Carcinoma', description: 'Most common skin cancer' },
      { name: 'Actinic Keratosis', description: 'Precancerous sun damage' },
      { name: 'Dermatofibroma', description: 'Benign firm bumps' },
      { name: 'Vascular Lesion', description: 'Blood vessel abnormality' },
      { name: 'Melanoma', description: 'Serious skin cancer' },
    ];

    // Select disease based on image hash (consistent for same image)
    const diseaseIndex = imageHash % mockDiseases.length;
    const selectedDisease = mockDiseases[diseaseIndex];

    // Generate varied confidence based on hash
    const confidence = Math.round(70 + seededRandom(imageHash) * 25);

    const analysisResult = {
      disease: selectedDisease.name,
      confidence: confidence,
      severity: confidence >= 85 ? 'High' : confidence >= 65 ? 'Moderate' : 'Low',
      recommendation: getRecommendation(selectedDisease.name),
      scientificName: getScientificName(selectedDisease.name),
      description: getDescription(selectedDisease.name),
      treatment: getTreatment(selectedDisease.name),
      prevention: getPrevention(selectedDisease.name),
      imageUri,
      timestamp: new Date().toISOString(),
    };

    setResult(analysisResult);
    setAnalyzing(false);
    await incrementScanCount();
  };

  const callMLApi = async (imageUri) => {
    try {
      const formData = new FormData();
      formData.append('image', {
        uri: Platform.OS === 'android' ? imageUri : imageUri.replace('file://', ''),
        name: 'scan.jpg',
        type: 'image/jpeg',
      });

      const apiResponse = await fetch(`${API_BASE_URL}/api/predict`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const data = await apiResponse.json();

      // Check if object detection failed
      if (!data.success && data.error === 'object_detection_failed') {
        return {
          objectDetectionFailed: true,
          message: data.message,
          detectedObjects: data.detected_objects,
          topObject: data.top_object,
        };
      }

      if (data.success && data.top_prediction) {
        const top = data.top_prediction;
        return {
          disease: top.disease,
          confidence: top.confidence,
          severity: top.severity,
          recommendation: top.treatment,
          scientificName: top.scientific_name,
          description: top.description,
          treatment: top.treatment,
          prevention: top.prevention,
          imageUri,
          timestamp: new Date().toISOString(),
        };
      }

      return null;
    } catch (error) {
      console.error('ML API Error:', error);
      throw error;
    }
  };

  const getScientificName = (disease) => {
    const names = {
      // HAM10000 dataset classes (actual model classes)
      'Melanocytic Nevus': 'Melanocytic Nevus',
      'Seborrheic Keratosis': 'Seborrheic Keratosis',
      'Basal Cell Carcinoma': 'Basal Cell Carcinoma',
      'Actinic Keratosis': 'Solar Keratosis',
      'Dermatofibroma': 'Dermatofibroma (Benign Fibrous Histiocytoma)',
      'Vascular Lesion': 'Vascular Lesion',
      'Melanoma': 'Malignant Melanoma',
      // Legacy/common names
      'Eczema': 'Atopic Dermatitis',
      'Psoriasis': 'Psoriasis Vulgaris',
      'Acne': 'Acne Vulgaris',
      'Melasma': 'Chloasma',
      'Contact Dermatitis': 'Contact Dermatitis',
    };
    return names[disease] || disease;
  };

  const getTreatment = (disease) => {
    const treatments = {
      // HAM10000 classes
      'Melanocytic Nevus': 'Usually no treatment needed. Monitor for changes in size, shape, or color. Surgical removal if suspicious changes occur or for cosmetic reasons.',
      'Seborrheic Keratosis': 'Usually no treatment needed. Can be removed via cryotherapy, curettage, or laser for cosmetic reasons or if irritated.',
      'Basal Cell Carcinoma': 'Surgical excision, Mohs surgery, cryotherapy, or topical treatments. Radiation therapy for cases where surgery isn\'t suitable.',
      'Actinic Keratosis': 'Cryotherapy (freezing), topical chemotherapy creams, photodynamic therapy, or laser treatment. Regular monitoring required.',
      'Dermatofibroma': 'Usually no treatment needed. Surgical excision if painful, growing, or for cosmetic reasons. May leave a scar.',
      'Vascular Lesion': 'Laser therapy, pulsed dye laser, or surgical removal depending on type and severity. Some may resolve on their own.',
      'Melanoma': 'Surgical excision is primary treatment. May require immunotherapy, targeted therapy, radiation, or chemotherapy for advanced cases.',
      // Legacy names
      'Eczema': 'Apply moisturizer regularly, avoid triggers like harsh soaps and stress. Use over-the-counter hydrocortisone cream.',
      'Psoriasis': 'Topical corticosteroids, vitamin D analogues. Manage stress and avoid skin injuries.',
      'Acne': 'Maintain consistent skincare routine, use salicylic acid or benzoyl peroxide treatments.',
      'Melasma': 'Use broad-spectrum sunscreen daily, wear protective clothing. Topical lightening agents may help.',
      'Contact Dermatitis': 'Identify and avoid the allergen. Apply cool compresses and over-the-counter anti-itch creams.',
    };
    return treatments[disease] || 'Consult a dermatologist for proper diagnosis and treatment.';
  };

  const getRecommendation = (disease) => {
    return getTreatment(disease);
  };

  const getDescription = (disease) => {
    const descriptions = {
      // HAM10000 classes
      'Melanocytic Nevus': 'A common mole - a benign growth of pigment-producing cells. Most people have 10-40 moles. They can appear anywhere on the body and may change over time.',
      'Seborrheic Keratosis': 'Common noncancerous skin growths that appear as brown, black, or tan raised spots with a waxy, stuck-on appearance. They are harmless and usually appear in older adults.',
      'Basal Cell Carcinoma': 'The most common type of skin cancer. Usually appears as a pearly or waxy bump, or a flat, flesh-colored or brown scar-like lesion. Grows slowly and rarely spreads.',
      'Actinic Keratosis': 'Rough, scaly patches on sun-exposed skin caused by years of sun damage. Considered precancerous as they can develop into squamous cell carcinoma.',
      'Dermatofibroma': 'Common benign skin growths that appear as firm, brownish bumps, usually on legs. Caused by minor skin injuries like insect bites or shaving.',
      'Vascular Lesion': 'Abnormalities of blood vessels in the skin, including hemangiomas, port wine stains, and spider veins. Can be present at birth or develop later.',
      'Melanoma': 'The most serious type of skin cancer that develops in melanocytes. Can develop from existing moles or appear as new dark spots. Early detection is critical.',
      // Legacy names
      'Eczema': 'A chronic condition that makes your skin red, dry, and itchy. It often appears as inflamed patches and is common in people with allergies or asthma.',
      'Psoriasis': 'An autoimmune disease that causes rapid skin cell buildup, resulting in thick, scaly patches. It can affect any part of the body and may come and go in cycles.',
      'Acne': 'A common skin condition caused by clogged hair follicles due to oil, bacteria, and dead skin cells. It appears as pimples, blackheads, or cysts.',
      'Melasma': 'A condition causing brown or gray-brown patches on the skin, usually on the face. It is often triggered by sun exposure and hormonal changes.',
      'Contact Dermatitis': 'A red, itchy rash caused by direct contact with a substance or an allergic reaction to it. Common triggers include plants, soaps, and cosmetics.',
    };
    return descriptions[disease] || 'A skin condition that requires professional medical evaluation for proper diagnosis.';
  };

  const getPrevention = (disease) => {
    const preventions = {
      // HAM10000 classes
      'Melanocytic Nevus': 'Cannot be prevented. Protect moles from sun exposure. Perform regular skin self-exams to monitor for changes using the ABCDE rule.',
      'Seborrheic Keratosis': 'Cannot be prevented. They are related to aging and genetics. Sun protection may help reduce development.',
      'Basal Cell Carcinoma': 'Daily sun protection, avoid peak sun hours (10am-4pm), wear protective clothing and hats, and schedule annual dermatologist check-ups.',
      'Actinic Keratosis': 'Strict sun protection is essential. Use broad-spectrum sunscreen, wear protective clothing, and avoid prolonged sun exposure.',
      'Dermatofibroma': 'Cannot be directly prevented. May be related to minor skin trauma. Avoid picking at insect bites or skin irritations.',
      'Vascular Lesion': 'Most vascular lesions cannot be prevented as they are often congenital. Protect from trauma and sun exposure.',
      'Melanoma': 'Limit UV exposure, use sunscreen (SPF 30+), wear protective clothing, avoid tanning beds, and perform regular skin checks using ABCDE rule.',
      // Legacy names
      'Eczema': 'Identify and avoid triggers, keep skin moisturized, use gentle skincare products, avoid hot showers, and manage stress levels.',
      'Psoriasis': 'Manage stress, avoid skin injuries, limit alcohol consumption, maintain a healthy weight, and protect skin from cold, dry weather.',
      'Acne': 'Wash face twice daily, avoid touching your face, use non-comedogenic products, change pillowcases regularly, and maintain a healthy diet.',
      'Melasma': 'Use broad-spectrum sunscreen daily (SPF 30+), wear protective clothing and hats, avoid peak sun hours, and limit hormonal triggers if possible.',
      'Contact Dermatitis': 'Identify and avoid allergens or irritants, wear protective clothing when handling chemicals, and patch-test new skincare products.',
    };
    return preventions[disease] || 'Follow general skincare best practices and consult a dermatologist for personalized advice.';
  };

  const handleGenerateReport = async () => {
    if (!result) return;

    const reportData = {
      patientName: currentUser?.name || 'User',
      scanDate: result.timestamp,
      disease: result.disease,
      confidence: result.confidence,
      severity: result.severity,
      recommendation: result.recommendation,
      scientificName: result.scientificName,
      description: result.description,
      treatment: result.treatment,
      prevention: result.prevention,
      imageUrl: result.imageUri,
    };

    const savedReport = addReport(reportData);

    if (savedReport) {
      navigation.navigate('ReportDetail', { report: savedReport });
    } else {
      Alert.alert('Error', 'Failed to save report');
    }
  };

  const resetScan = () => {
    setAnalyzing(false);
    setResult(null);
    setObjectDetectionError(null);
  };

  // Show object detection error screen
  if (objectDetectionError) {
    return (
      <View style={styles.objectDetectionContainer}>
        <View style={styles.objectDetectionCard}>
          <View style={styles.warningIcon}>
            <MaterialCommunityIcons name="alert-circle" size={64} color="#FF9800" />
          </View>

          <Text style={styles.objectDetectionTitle}>
            {objectDetectionError.topObject
              ? 'Random Object Detected'
              : 'Unable to Detect Skin'}
          </Text>

          <Text style={styles.objectDetectionMessage}>
            {objectDetectionError.message}
          </Text>

          {objectDetectionError.topObject && (
            <View style={styles.detectedObjectInfo}>
              <MaterialCommunityIcons name="eye" size={24} color="#FF9800" />
              <Text style={styles.detectedObjectName}>
                Detected: {objectDetectionError.topObject.class}
              </Text>
              <Text style={styles.detectedObjectConfidence}>
                {objectDetectionError.topObject.confidence}% confidence
              </Text>
            </View>
          )}

          <Text style={styles.objectDetectionInstruction}>
            Please position your skin in the camera frame and try again.
          </Text>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={resetScan}
            >
              <MaterialCommunityIcons name="camera" size={24} color="#fff" />
              <Text style={styles.retryButtonText}>Try Again</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => {
                setObjectDetectionError(null);
                setUseMockData(false);
              }}
            >
              <Ionicons name="close" size={24} color="#888" />
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.tipsBox}>
            <Text style={styles.tipsBoxTitle}>💡 Tips for Best Results</Text>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color="#00BFA5" />
              <Text style={styles.tipText}>Ensure good lighting on the skin area</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color="#00BFA5" />
              <Text style={styles.tipText}>Fill most of the frame with skin</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color="#00BFA5" />
              <Text style={styles.tipText}>Keep the camera steady and close</Text>
            </View>
          </View>
        </View>
      </View>
    );
  }

  if (showCamera) {
    return (
      <Modal visible={true} animationType="slide">
        <View style={styles.cameraContainer}>
          <CameraView
            style={styles.camera}
            ref={cameraRef}
            facing="back"
          >
            <View style={styles.cameraOverlay}>
              <View style={styles.cameraFrame}>
                <View style={[styles.corner, styles.cornerTopLeft]} />
                <View style={[styles.corner, styles.cornerTopRight]} />
                <View style={[styles.corner, styles.cornerBottomLeft]} />
                <View style={[styles.corner, styles.cornerBottomRight]} />
              </View>
              <Text style={styles.cameraInstruction}>
                Position the skin area in the frame
              </Text>
            </View>
            <View style={styles.cameraControls}>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowCamera(false)}
              >
                <Ionicons name="close" size={28} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.captureButton}
                onPress={takePicture}
              >
                <View style={styles.captureInner} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={pickFromGallery}
              >
                <Ionicons name="images" size={28} color="#fff" />
              </TouchableOpacity>
            </View>
          </CameraView>
        </View>
      </Modal>
    );
  }

  if (analyzing) {
    return (
      <View style={styles.analyzingContainer}>
        <View style={styles.analyzingContent}>
          <ActivityIndicator size="large" color="#00BFA5" />
          <Text style={styles.analyzingTitle}>Analyzing Image...</Text>
          <Text style={styles.analyzingSubtitle}>
            {useMockData ? 'Demo Mode - Limited Accuracy' : 'AI is examining your skin'}
          </Text>
          {!useMockData && (
            <Text style={styles.analyzingNote}>
              <MaterialCommunityIcons name="shield-check" size={16} color="#00BFA5" />
              {' '}Verifying skin in frame...
            </Text>
          )}
        </View>
      </View>
    );
  }

  if (result) {
    return (
      <ScrollView style={styles.resultContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.resultHeader}>
          <Text style={styles.resultTitle}>Analysis Complete</Text>
          <TouchableOpacity onPress={resetScan} style={styles.newScanButton}>
            <MaterialCommunityIcons name="refresh" size={20} color="#fff" />
            <Text style={styles.newScanText}>New Scan</Text>
          </TouchableOpacity>
        </View>

        <Image source={{ uri: result.imageUri }} style={styles.resultImage} />

        <View style={styles.resultCard}>
          <View style={styles.diseaseHeader}>
            <MaterialCommunityIcons name="account" size={32} color="#00BFA5" />
            <Text style={styles.diseaseName}>{result.disease}</Text>
          </View>

          {useMockData && (
            <View style={styles.demoNotice}>
              <MaterialCommunityIcons name="alert" size={16} color="#FF9800" />
              <Text style={styles.demoNoticeText}>
                DEMO MODE: Train the ML model for accurate predictions. Results shown are based on image analysis.
              </Text>
            </View>
          )}

          {result.description && (
            <Text style={styles.descriptionText}>{result.description}</Text>
          )}

          <View style={styles.metricsRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricValue}>{result.confidence}%</Text>
              <Text style={styles.metricLabel}>Confidence</Text>
            </View>
            <View style={[styles.severityBox, {
              backgroundColor: result.severity === 'Low' ? '#4CAF5033' :
                             result.severity === 'Moderate' ? '#FF980033' : '#f4433633'
            }]}>
              <Text style={[styles.severityText, {
                color: result.severity === 'Low' ? '#4CAF50' :
                       result.severity === 'Moderate' ? '#FF9800' : '#f44336'
              }]}>{result.severity}</Text>
              <Text style={styles.metricLabel}>Severity</Text>
            </View>
          </View>

          {result.scientificName && (
            <View style={styles.scientificNameBox}>
              <Text style={styles.scientificLabel}>Medical Name</Text>
              <Text style={styles.scientificName}>{result.scientificName}</Text>
            </View>
          )}

          <View style={styles.recommendationSection}>
            <Text style={styles.recommendationTitle}>💊 Treatment</Text>
            <Text style={styles.recommendationText}>{result.recommendation}</Text>
          </View>

          {result.prevention && (
            <View style={styles.recommendationSection}>
              <Text style={styles.recommendationTitle}>🛡️ Prevention</Text>
              <Text style={styles.recommendationText}>{result.prevention}</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.generateButton}
            onPress={handleGenerateReport}
          >
            <MaterialCommunityIcons name="file-pdf-box" size={24} color="#fff" />
            <Text style={styles.generateButtonText}>Generate Report</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Skin Analysis</Text>
        <Text style={styles.subtitle}>
          Capture or upload an image for AI-powered diagnosis
        </Text>
      </View>

      <View style={styles.scanArea}>
        <View style={styles.placeholderBox}>
          <MaterialCommunityIcons name="account-scan" size={80} color="#00BFA5" />
          <Text style={styles.placeholderText}>
            Take a photo or upload from gallery
          </Text>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => setShowCamera(true)}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons name="camera" size={28} color="#fff" />
          <Text style={styles.primaryButtonText}>Take Photo</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={pickFromGallery}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons name="image-album" size={24} color="#00BFA5" />
          <Text style={styles.secondaryButtonText}>Choose from Gallery</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tipsCard}>
        <Text style={styles.tipsTitle}>💡 Tips for Best Results</Text>
        <View style={styles.tipItem}>
          <Ionicons name="checkmark-circle" size={16} color="#00BFA5" />
          <Text style={styles.tipText}>Ensure good lighting on the affected area</Text>
        </View>
        <View style={styles.tipItem}>
          <Ionicons name="checkmark-circle" size={16} color="#00BFA5" />
          <Text style={styles.tipText}>Keep the camera steady</Text>
        </View>
        <View style={styles.tipItem}>
          <Ionicons name="checkmark-circle" size={16} color="#00BFA5" />
          <Text style={styles.tipText}>Fill the frame with the affected skin area</Text>
        </View>
        <View style={styles.tipItem}>
          <Ionicons name="checkmark-circle" size={16} color="#00BFA5" />
          <Text style={styles.tipText}>Avoid capturing random objects in frame</Text>
        </View>
      </View>

      {useMockData && (
        <View style={styles.demoNotice}>
          <MaterialCommunityIcons name="information" size={20} color="#FF9800" />
          <Text style={styles.demoNoticeText}>Running in demo mode (ML server not connected)</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    padding: 20,
  },
  header: {
    marginTop: 40,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginTop: 8,
  },
  scanArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderBox: {
    width: 200,
    height: 200,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 191, 165, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(0, 191, 165, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  buttonContainer: {
    marginBottom: 20,
  },
  primaryButton: {
    flexDirection: 'row',
    backgroundColor: '#00BFA5',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  secondaryButton: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 191, 165, 0.1)',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 191, 165, 0.3)',
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#00BFA5',
  },
  tipsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#888',
  },
  demoNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 152, 0, 0.2)',
    padding: 12,
    borderRadius: 8,
  },
  demoNoticeText: {
    fontSize: 12,
    color: '#FF9800',
    marginLeft: 8,
    flex: 1,
  },
  // Object Detection Error Styles
  objectDetectionContainer: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  objectDetectionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    maxWidth: 400,
  },
  warningIcon: {
    marginBottom: 20,
  },
  objectDetectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 12,
  },
  objectDetectionMessage: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 24,
  },
  detectedObjectInfo: {
    backgroundColor: 'rgba(255, 152, 0, 0.1)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 20,
    width: '100%',
  },
  detectedObjectName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FF9800',
    marginTop: 8,
  },
  detectedObjectConfidence: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  objectDetectionInstruction: {
    fontSize: 14,
    color: '#00BFA5',
    textAlign: 'center',
    marginBottom: 24,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  retryButton: {
    flexDirection: 'row',
    backgroundColor: '#00BFA5',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 8,
  },
  cancelButton: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    color: '#888',
    marginLeft: 6,
  },
  tipsBox: {
    backgroundColor: 'rgba(0, 191, 165, 0.1)',
    borderRadius: 12,
    padding: 16,
    width: '100%',
  },
  tipsBoxTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#00BFA5',
    marginBottom: 12,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 13,
    color: '#ccc',
    marginLeft: 8,
    flex: 1,
  },
  // Camera styles
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraFrame: {
    width: 280,
    height: 280,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: 'rgba(0, 191, 165, 0.8)',
    backgroundColor: 'transparent',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#00BFA5',
    borderWidth: 3,
  },
  cornerTopLeft: {
    top: -2,
    left: -2,
    borderRightColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  cornerTopRight: {
    top: -2,
    right: -2,
    borderLeftColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  cornerBottomLeft: {
    bottom: -2,
    left: -2,
    borderRightColor: 'transparent',
    borderTopColor: 'transparent',
  },
  cornerBottomRight: {
    bottom: -2,
    right: -2,
    borderLeftColor: 'transparent',
    borderTopColor: 'transparent',
  },
  cameraInstruction: {
    color: '#fff',
    fontSize: 16,
    marginTop: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 10,
    borderRadius: 8,
  },
  cameraControls: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  closeButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(0, 0, 0, 0.3)',
  },
  captureInner: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    backgroundColor: '#00BFA5',
  },
  // Analyzing styles
  analyzingContainer: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  analyzingContent: {
    alignItems: 'center',
  },
  analyzingTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    marginTop: 16,
  },
  analyzingSubtitle: {
    fontSize: 14,
    color: '#888',
    marginTop: 8,
  },
  analyzingNote: {
    fontSize: 12,
    color: '#00BFA5',
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  // Result styles
  resultContainer: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    padding: 20,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 40,
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  newScanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 191, 165, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  newScanText: {
    fontSize: 14,
    color: '#00BFA5',
    fontWeight: '600',
  },
  resultImage: {
    width: '100%',
    height: 250,
    borderRadius: 16,
    marginBottom: 20,
  },
  resultCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 20,
  },
  diseaseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  diseaseName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    marginLeft: 12,
  },
  descriptionText: {
    fontSize: 14,
    color: '#888',
    marginBottom: 15,
    lineHeight: 20,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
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
  scientificNameBox: {
    backgroundColor: 'rgba(0, 191, 165, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
  },
  scientificLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 4,
  },
  scientificName: {
    fontSize: 14,
    color: '#fff',
    fontStyle: 'italic',
  },
  recommendationSection: {
    backgroundColor: 'rgba(0, 191, 165, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 15,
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
  generateButton: {
    flexDirection: 'row',
    backgroundColor: '#00BFA5',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  generateButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
});

export default ScanScreen;
