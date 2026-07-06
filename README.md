# Dermalynx AI - Skin Diagnosis Assistant

A comprehensive React Native mobile application for AI-powered skin health analysis.

## Features

### Screens
1. **Splash Screen** - Animated intro with branding
2. **Home Dashboard** - Quick actions, stats, and recent reports
3. **Skin Scan** - Camera capture and AI-powered disease prediction
4. **Chat Assistant** - Conversational AI using Ollama (Llama 3.2)
5. **Reports** - View, share, and delete generated PDF reports
6. **Hospital Locator** - Find nearby dermatology clinics on map
7. **Profile** - User settings and preferences

### Key Features
- 📷 Camera integration for skin scanning
- 🤖 AI-powered skin disease prediction
- 💬 Ollama (Llama 3.2) integration for chat assistant
- 📍 Location-based hospital finder
- 📄 PDF report generation and sharing
- 🎤 Voice assistant capabilities
- 🌙 Dark mode theme with teal accents
- 💾 Local storage with AsyncStorage

## Tech Stack
- **Framework**: React Native with Expo (managed workflow)
- **Navigation**: @react-navigation/native (Bottom Tabs + Stack)
- **State Management**: React Context
- **Storage**: AsyncStorage
- **AI**: Ollama with Llama 3.2 model (local)
- **Maps**: react-native-maps
- **Camera**: expo-camera, expo-image-picker
- **PDF**: expo-print, expo-sharing
- **Voice**: expo-speech

## Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- Expo Go app (for testing on device)
- Ollama installed and running locally (https://ollama.ai)
- Llama 3.2 model: `ollama pull llama3.2`

## Installation

1. **Navigate to project directory**
```bash
cd DermalynxAI
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure Ollama for External Access** (required for Expo Go on phone)

   For Linux:
```bash
sudo mkdir -p /etc/systemd/system/ollama.service.d
echo '[Service]
Environment="OLLAMA_HOST=0.0.0.0:11434"' | sudo tee /etc/systemd/system/ollama.service.d/override.conf
sudo systemctl daemon-reload
sudo systemctl restart ollama
```

   Then find your computer's IP address:
```bash
hostname -I | awk '{print $1}'
```

   Update `app/services/ollamaAPI.js` and change:
```javascript
const OLLAMA_BASE_URL = 'http://YOUR_COMPUTER_IP:11434';
```

4. **Start the development server**
```bash
npm start
# or
npx expo start
```

5. **Run on device**
   - Scan the QR code with Expo Go app (Android)
   - Scan the QR code with Camera app (iOS)
   
   Or run on emulator:
```bash
npm run android  # Android emulator
npm run ios      # iOS simulator (macOS only)
```

## Project Structure

```
DermalynxAI/
├── App.js                 # Main app entry with navigation
├── app.json              # Expo configuration
├── app/
│   ├── screens/          # Screen components
│   │   ├── SplashScreen.js
│   │   ├── HomeScreen.js
│   │   ├── ScanScreen.js
│   │   ├── ChatScreen.js
│   │   ├── ReportsScreen.js
│   │   ├── ReportDetailScreen.js
│   │   ├── HospitalScreen.js
│   │   └── ProfileScreen.js
│   ├── components/       # Reusable components
│   │   ├── VoiceButton.js
│   │   ├── ReportCard.js
│   │   ├── ScanResult.js
│   │   └── ChatBubble.js
│   ├── services/         # API and utility services
│   │   ├── ollamaAPI.js
│   │   ├── locationService.js
│   │   └── reportGenerator.js
│   ├── context/          # React Context providers
│   │   └── AppContext.js
│   └── assets/           # Images and icons
└── package.json
```

## Configuration

### Ollama Setup
1. Install Ollama from https://ollama.ai
2. Pull the Llama 3.2 model: `ollama pull llama3.2`
3. Configure for network access (see Installation step 3)
4. The app uses `llama3.2` model for chat conversations

### Permissions
The app requires the following permissions:
- Camera: For skin scanning
- Photo Library: For image upload
- Location: For hospital finder
- Microphone: For voice assistant

## Usage Guide

### Skin Scanning
1. Tap "Scan" in the bottom navigation
2. Take a photo or select from gallery
3. Wait for AI analysis
4. View results with confidence score and severity
5. Generate PDF report

### Chat Assistant
1. Tap "Chat" in the bottom navigation
2. Type your skin health question
3. Get AI-powered responses
4. Use text-to-speech for responses

### Hospital Finder
1. Tap "Find Hospital" from home
2. View nearby clinics on map or list
3. Get directions or call directly

### Reports
1. Tap "Reports" in the bottom navigation
2. View all past scans
3. Tap to view details
4. Share or delete reports

## Theme
- **Primary Color**: #00BFA5 (Teal/Cyan)
- **Background**: #0a0a0a (Dark)
- **Cards**: #1a1a2e (Dark Blue)
- **Text**: #ffffff (White)
- **Secondary Text**: #888888 (Gray)

## Troubleshooting

### Camera not working
- Ensure camera permissions are granted
- Check device camera access in system settings

### API errors in chat
- Ensure Ollama is running: `systemctl status ollama`
- Check model is installed: `ollama list`
- Verify OLLAMA_HOST is set correctly
- Make sure phone and computer are on same WiFi network
- Check firewall allows port 11434

### Location not accurate
- Enable GPS/Location services
- Grant location permissions
- Try refreshing the hospital list

## License
MIT License - Feel free to use this project for learning and development.

## Support
For issues or questions, please create an issue in the repository.
