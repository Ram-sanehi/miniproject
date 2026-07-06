import { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { sendMessageToOllama } from '../services/ollamaAPI';
import * as Speech from 'expo-speech';

const ChatScreen = () => {
  const navigation = useNavigation();
  const [messages, setMessages] = useState([
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I'm Dermalynx AI, your skin health assistant. How can I help you today?",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const flatListRef = useRef(null);

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    const conversationMessages = [
      { role: 'system', content: 'You are Dermalynx AI, a helpful skin health assistant. Be empathetic and clear. Keep responses concise.' },
      ...messages.slice(-10).map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: userMessage.content },
    ];

    try {
      const response = await sendMessageToOllama(conversationMessages);
      if (response.success) {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: response.content,
          timestamp: new Date().toISOString(),
        }]);
      } else {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: "I'm having trouble connecting. Please check your API key.",
          timestamp: new Date().toISOString(),
          isError: true,
        }]);
      }
    } catch (error) {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, something went wrong. Please try again.',
        timestamp: new Date().toISOString(),
        isError: true,
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const speakMessage = (text) => {
    if (isSpeaking) {
      Speech.stop();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    Speech.speak(text, {
      language: 'en-US',
      pitch: 1.0,
      rate: 0.9,
      onDone: () => setIsSpeaking(false),
    });
  };

  const renderMessage = ({ item }) => {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.messageContainer, isUser ? styles.userMessageContainer : styles.assistantMessageContainer]}>
        {!isUser && (
          <View style={styles.avatarContainer}>
            <MaterialCommunityIcons name="robot-happy" size={24} color="#00BFA5" />
          </View>
        )}
        <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.assistantBubble]}>
          <Text style={styles.messageText}>{item.content}</Text>
          <Text style={styles.messageTime}>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
        </View>
        {!isUser && (
          <TouchableOpacity style={styles.speakButton} onPress={() => speakMessage(item.content)}>
            <MaterialCommunityIcons name={isSpeaking ? 'volume-off' : 'volume-high'} size={18} color="#00BFA5" />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={90}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <MaterialCommunityIcons name="robot-happy" size={28} color="#00BFA5" />
          <View>
            <Text style={styles.headerTitle}>Dermalynx AI</Text>
            <Text style={styles.headerSubtitle}>{isTyping ? 'Typing...' : 'Online'}</Text>
          </View>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={item => item.id}
        style={styles.messagesList}
        contentContainerStyle={styles.messagesContent}
        ListFooterComponent={isTyping ? (
          <View style={styles.typingContainer}>
            <View style={styles.avatarContainer}>
              <MaterialCommunityIcons name="robot-happy" size={24} color="#00BFA5" />
            </View>
            <View style={styles.typingBubble}>
              <View style={styles.typingDot} />
              <View style={styles.typingDot} />
              <View style={styles.typingDot} />
            </View>
          </View>
        ) : null}
      />

      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.textInput}
            placeholder="Ask about skin health..."
            placeholderTextColor="#666"
            value={inputText}
            onChangeText={setInputText}
            multiline
          />
          <TouchableOpacity style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]} onPress={sendMessage} disabled={!inputText.trim()}>
            <MaterialCommunityIcons name="send-circle" size={32} color={inputText.trim() ? '#00BFA5' : '#444'} />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 50, paddingBottom: 16, backgroundColor: '#111' },
  backButton: { padding: 8 },
  headerCenter: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#fff' },
  headerSubtitle: { fontSize: 12, color: '#00BFA5' },
  messagesList: { flex: 1 },
  messagesContent: { padding: 16 },
  messageContainer: { flexDirection: 'row', marginBottom: 16, alignItems: 'flex-end' },
  userMessageContainer: { justifyContent: 'flex-end' },
  assistantMessageContainer: { justifyContent: 'flex-start' },
  avatarContainer: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0, 191, 165, 0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  messageBubble: { maxWidth: '75%', padding: 14, borderRadius: 16 },
  userBubble: { backgroundColor: '#00BFA5', borderBottomRightRadius: 4 },
  assistantBubble: { backgroundColor: '#1a1a2e', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: 'rgba(0, 191, 165, 0.2)' },
  messageText: { fontSize: 15, color: '#fff', lineHeight: 22 },
  messageTime: { fontSize: 11, color: '#666', marginTop: 4 },
  speakButton: { padding: 8, marginLeft: 4 },
  typingContainer: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 16 },
  typingBubble: { flexDirection: 'row', backgroundColor: '#1a1a2e', padding: 12, borderRadius: 16 },
  typingDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#00BFA5' },
  inputContainer: { paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#111' },
  inputWrapper: { flexDirection: 'row', alignItems: 'flex-end', backgroundColor: '#1a1a2e', borderRadius: 24, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: 'rgba(0, 191, 165, 0.2)' },
  textInput: { flex: 1, fontSize: 15, color: '#fff', maxHeight: 100, paddingVertical: 8 },
  sendButton: { padding: 4 },
  sendButtonDisabled: { opacity: 0.5 },
});

export default ChatScreen;
