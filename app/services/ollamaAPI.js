// Ollama Configuration
// IMPORTANT: Change this IP to your computer's IP when using Expo Go on phone
// Current computer IP: 172.24.241.28
const OLLAMA_BASE_URL = 'http://172.24.241.28:11434';
const OLLAMA_API_URL = `${OLLAMA_BASE_URL}/api/chat`;

const SYSTEM_PROMPT = `You are Dermalynx AI, a helpful and friendly skin health assistant. You provide accurate information about skin conditions, skincare routines, and when to see a dermatologist.

Guidelines:
- Be conversational, empathetic, and supportive
- Provide accurate, helpful information about skin conditions
- Always recommend seeing a dermatologist for serious concerns
- Explain medical terms in simple language
- Don't provide definitive diagnoses - recommend professional consultation
- Keep responses concise but informative
- Be friendly and warm in tone`;

export const sendMessageToOllama = async (messages) => {
  try {
    // Build conversation history
    const conversationHistory = messages
      .filter(m => m.role !== 'system')
      .map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      }));

    console.log('🤖 Connecting to Ollama at:', OLLAMA_BASE_URL);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 45000);

    const response = await fetch(OLLAMA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama3.2',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...conversationHistory
        ],
        stream: false,
        options: {
          temperature: 0.7,
          top_p: 0.9,
        }
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `API request failed: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Ollama response received');

    return {
      success: true,
      content: data.message?.content || 'No response generated',
    };
  } catch (error) {
    console.error('❌ Ollama API Error:', error);

    let errorMessage = error.message;

    if (error.name === 'AbortError') {
      errorMessage = 'Request timed out. The AI is taking too long to respond.';
    } else if (error.message.includes('Network request failed') ||
               error.message.includes('Failed to fetch') ||
               error.message.includes('ERR_CONNECTION')) {
      errorMessage = `Cannot connect to Ollama at ${OLLAMA_BASE_URL}.\n\nTo fix this:\n1. Run: sudo systemctl edit ollama.service\n2. Add: Environment="OLLAMA_HOST=0.0.0.0:11434"\n3. Run: sudo systemctl restart ollama\n4. Make sure your phone and computer are on the same WiFi`;
    } else if (error.message.includes('model not found') ||
               error.message.includes('not found')) {
      errorMessage = 'Model llama3.2 not found. Run: ollama pull llama3.2';
    } else if (error.message.includes('timeout')) {
      errorMessage = 'Request timed out. Ollama might be busy or the model is taking too long.';
    }

    return {
      success: false,
      error: errorMessage,
    };
  }
};

export const getQuickSkinAdvice = async (question) => {
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: question },
  ];
  return sendMessageToOllama(messages);
};
