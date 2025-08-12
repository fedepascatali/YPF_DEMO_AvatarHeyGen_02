# Testing the RAG-Powered Avatar

## Quick Start

1. **Start the application:**
   ```bash
   npm run dev
   ```

2. **Open your browser:** Navigate to `http://localhost:3000`

3. **Enable RAG for Voice:**
   - Check the "Use RAG for Voice Chat" checkbox
   - Click "Start Voice Chat (RAG)"

## Test Scenarios

### Voice Chat Testing (Recommended)

After starting Voice Chat with RAG enabled, try speaking these questions naturally:

1. **Company Information:**
   - "Who is the CEO of TechCorp?"
   - "When was the company founded?"
   - "How many employees do you have?"
   - "Where is your headquarters?"

2. **Product Questions:**
   - "What products does TechCorp offer?"
   - "Tell me about CloudSync Pro"
   - "What is your AI Assistant platform?"
   - "How does SecureVault work?"

3. **Financial Information:**
   - "What was your revenue in 2024?"
   - "How fast is the company growing?"
   - "What are your financial projections?"

4. **Support & Pricing:**
   - "How can I contact support?"
   - "What are the pricing plans?"
   - "Do you offer 24/7 support?"

5. **Team & Culture:**
   - "Who are the executives?"
   - "What benefits do you offer employees?"
   - "Is remote work available?"

### Text Chat Testing

1. Click "Start Text Chat"
2. Select "RAG Chat" mode in the controls
3. Type any of the questions above

## Expected Behavior

### When RAG is Working Correctly:

1. **Voice Mode:**
   - Avatar greets you with TechCorp introduction
   - Your speech is transcribed in real-time
   - Avatar responds with relevant TechCorp information
   - Responses are context-aware and accurate

2. **Text Mode:**
   - Type questions about TechCorp
   - Avatar speaks the responses
   - Sources are tracked in the message history

### Sample Conversation Flow:

**You:** "Who founded TechCorp?"
**Avatar:** "TechCorp Industries was founded in 2015 by Sarah Johnson and Michael Chen."

**You:** "Tell me about your main products"
**Avatar:** "TechCorp offers three main products: CloudSync Pro for cloud data synchronization, our AI Assistant Platform for custom business AI agents, and SecureVault Enterprise for zero-trust security. These solutions serve over 10,000 enterprise customers worldwide."

**You:** "What's your revenue?"
**Avatar:** "TechCorp achieved record revenue of $2.5 billion in 2024, representing 45% year-over-year growth. We're on track to reach $4 billion revenue by 2025."

## TechCorp Knowledge Base Overview

The avatar has knowledge about:

- **Company:** Founded 2015, 5,000+ employees, HQ in San Francisco
- **Products:** 
  - CloudSync Pro ($99+/month)
  - AI Assistant Platform (40+ languages)
  - SecureVault Enterprise (Fortune 500 clients)
- **Leadership:** CEO Sarah Johnson, CTO Michael Chen
- **Financials:** $2.5B revenue (2024), 45% YoY growth
- **Support:** 24/7, 95% satisfaction rating
- **Culture:** 4.8/5 Glassdoor, remote work, unlimited PTO

## Troubleshooting

### Avatar Not Responding to Voice:
1. Check microphone permissions
2. Ensure "Use RAG for Voice Chat" is checked
3. Speak clearly after the avatar stops talking
4. Wait for the complete transcription before next question

### Generic Responses:
- If avatar gives generic responses, the RAG might not be enabled
- Check browser console for "Using simple RAG" messages
- Verify the checkbox is enabled before starting

### No Speech Recognition:
- Check browser compatibility (Chrome/Edge recommended)
- Verify microphone is working
- Check console for STT errors

## Console Debugging

Open browser DevTools to see:
```
Using simple RAG for query: [your question]
User talking message: [transcription]
User end message: [final transcription]
Avatar talking message: [response]
```

## Testing Tips

1. **Natural Language:** Speak conversationally, the system handles various phrasings
2. **Follow-up Questions:** Try related questions to test context understanding
3. **Error Handling:** Ask about non-existent information to see fallback responses
4. **Multiple Languages:** The avatar supports 40+ languages (though knowledge base is in English)

## Success Criteria

✅ Avatar introduces itself as TechCorp assistant
✅ Accurately answers questions about company, products, team
✅ Provides specific numbers and facts from knowledge base
✅ Handles unknown questions gracefully
✅ Voice transcription works smoothly
✅ Responses feel natural and conversational