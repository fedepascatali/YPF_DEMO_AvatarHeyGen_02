# Debugging RAG Voice Chat

## How It Should Work

1. **User speaks** → Transcription appears as user message
2. **RAG processes** → Query sent to RAG backend  
3. **Avatar responds** → Avatar speaks RAG response (appears as avatar message)

## Configuration Changes Made

### 1. Avatar Configuration (InteractiveAvatar.tsx)
- When in `voiceRAG` mode, we remove `knowledgeId` to prevent default AI responses
- This ensures the avatar won't automatically respond to user speech

### 2. RAG Voice Chat Hook (useRAGVoiceChat.ts)
- Listens to `USER_END_MESSAGE` event
- Immediately interrupts any default response
- Queries RAG backend
- Makes avatar speak the RAG response using `avatar.speak()`

### 3. Message Handling
- User transcriptions are automatically added via `USER_TALKING_MESSAGE` event
- Avatar responses should be added via `AVATAR_TALKING_MESSAGE` event

## Debugging Steps

1. **Open Browser Console** before starting voice chat

2. **Look for these logs:**
   ```
   RAG Voice Chat started in intercept mode
   User message received: [transcription]
   User finished speaking: [final transcription]
   Processing user message through RAG: [message]
   Using simple RAG for query: [message]
   RAG Response ready, making avatar speak: [response]
   Avatar should be speaking RAG response now
   ```

3. **Check Message Flow:**
   - User message should appear on the right (You)
   - Avatar response should appear on the left (Avatar)

## Common Issues & Solutions

### Issue: Avatar responds twice (default + RAG)
**Solution:** We've disabled knowledgeId in RAG mode to prevent this

### Issue: RAG response appears as user message
**Solution:** The `avatar.speak()` call should trigger AVATAR_TALKING_MESSAGE events

### Issue: No avatar response at all
**Check:** 
- Is the RAG backend responding? (check console)
- Is `avatar.speak()` being called?
- Any errors in console?

## Testing Voice RAG

1. Enable "Use RAG for Voice Chat"
2. Start Voice Chat (RAG)
3. Say: "Who is the CEO?"
4. Expected: Avatar says "Sarah Johnson is the CEO..."

## Console Commands for Testing

```javascript
// Check if avatar is initialized
console.log(document.querySelector('video')?.srcObject)

// Check message history
console.log(Array.from(document.querySelectorAll('[class*="message"]')).map(el => el.textContent))
```

## Message Flow Diagram

```
User Speaks
    ↓
USER_TALKING_MESSAGE → Updates transcript
    ↓
USER_END_MESSAGE → Triggers RAG query
    ↓
interrupt() → Stops any default response
    ↓
RAG Backend → Returns response
    ↓
avatar.speak() → Avatar speaks response
    ↓
AVATAR_TALKING_MESSAGE → Shows as avatar message
```

## If RAG Responses Show as User Messages

This means `avatar.speak()` isn't properly triggering avatar message events. Possible causes:
1. Avatar not properly initialized
2. Event handlers not properly set up
3. Timing issue with interrupt/speak sequence

## Quick Fix Attempts

1. **Add delay between interrupt and speak**
2. **Use SYNC mode for avatar.speak()**
3. **Ensure avatar is in correct state before speaking**