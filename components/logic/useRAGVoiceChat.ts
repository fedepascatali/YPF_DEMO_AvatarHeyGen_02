import { useCallback, useRef } from "react";
import { StreamingEvents, TaskMode, TaskType } from "@heygen/streaming-avatar";
import { useStreamingAvatarContext } from "./context";

export const useRAGVoiceChat = () => {
  const {
    avatarRef,
    isMuted,
    setIsMuted,
    isVoiceChatActive,
    setIsVoiceChatActive,
    isVoiceChatLoading,
    setIsVoiceChatLoading,
  } = useStreamingAvatarContext();
  
  const isProcessingRef = useRef(false);
  const transcriptBufferRef = useRef("");
  const lastProcessedMessageRef = useRef("");

  // Query RAG backend with the user's speech
  const queryRAGBackend = useCallback(async (userMessage: string) => {
    if (isProcessingRef.current || !userMessage.trim()) return;
    
    isProcessingRef.current = true;
    
    try {
      // Query RAG backend
      const response = await fetch('/api/rag-chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          context: {
            mode: 'voice',
            timestamp: new Date().toISOString(),
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get RAG response');
      }

      const ragData = await response.json();
      
      // Make the avatar speak the RAG response
      if (avatarRef.current) {
        console.log('RAG Response ready, making avatar speak:', ragData.response);
        
        // Interrupt any current speech first
        try {
          await avatarRef.current.interrupt();
        } catch (e) {
          console.log('Could not interrupt, continuing...');
        }
        
        // Small delay to ensure interruption completes
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Speak the RAG response
        await avatarRef.current.speak({
          text: ragData.response,
          taskType: TaskType.TALK,
          taskMode: TaskMode.SYNC,
        });
        
        console.log('Avatar should be speaking RAG response now');
      }

      return ragData;
    } catch (error) {
      console.error('Error in RAG voice chat:', error);
      
      // Fallback response on error
      if (avatarRef.current) {
        await avatarRef.current.speak({
          text: "I'm sorry, I couldn't process that question. Please try again.",
          taskType: TaskType.TALK,
          taskMode: TaskMode.ASYNC,
        });
      }
    } finally {
      isProcessingRef.current = false;
    }
  }, [avatarRef]);

  const startRAGVoiceChat = useCallback(
    async (isInputAudioMuted?: boolean) => {
      if (!avatarRef.current) return;
      
      setIsVoiceChatLoading(true);
      
      try {
        // Set up event listeners for voice transcription
        const handleUserMessage = (event: any) => {
          console.log("User message received:", event);
          
          // Get the transcribed text from the event
          const userText = event?.detail?.message || event?.detail?.text || "";
          
          if (userText && userText !== lastProcessedMessageRef.current) {
            lastProcessedMessageRef.current = userText;
            transcriptBufferRef.current = userText;
          }
        };

        const handleUserEndMessage = async (event: any) => {
          console.log("User finished speaking:", event);
          
          // Process the complete user message through RAG
          const finalMessage = event?.detail?.message || event?.detail?.text || transcriptBufferRef.current;
          
          if (finalMessage && finalMessage.trim()) {
            console.log('Processing user message through RAG:', finalMessage);
            
            // Clear the buffer
            transcriptBufferRef.current = "";
            
            // Immediately interrupt to prevent default response
            try {
              await avatarRef.current?.interrupt();
            } catch (e) {
              console.log('Could not interrupt default response');
            }
            
            // Query RAG backend with the user's complete message
            await queryRAGBackend(finalMessage);
          }
        };

        // Add event listeners
        avatarRef.current.on(StreamingEvents.USER_TALKING_MESSAGE, handleUserMessage);
        avatarRef.current.on(StreamingEvents.USER_END_MESSAGE, handleUserEndMessage);
        
        // Store cleanup function
        (avatarRef.current as any)._ragCleanup = () => {
          avatarRef.current?.off(StreamingEvents.USER_TALKING_MESSAGE, handleUserMessage);
          avatarRef.current?.off(StreamingEvents.USER_END_MESSAGE, handleUserEndMessage);
        };

        // Start the voice chat in listen-only mode initially
        // This prevents the avatar from automatically responding
        await avatarRef.current.startVoiceChat({
          isInputAudioMuted: isInputAudioMuted,
        });
        
        console.log('RAG Voice Chat started in intercept mode');
        
        setIsVoiceChatActive(true);
        setIsMuted(!!isInputAudioMuted);
      } catch (error) {
        console.error("Error starting RAG voice chat:", error);
      } finally {
        setIsVoiceChatLoading(false);
      }
    },
    [avatarRef, setIsMuted, setIsVoiceChatActive, setIsVoiceChatLoading, queryRAGBackend],
  );

  const stopRAGVoiceChat = useCallback(() => {
    if (!avatarRef.current) return;
    
    // Clean up event listeners
    const cleanup = (avatarRef.current as any)._ragCleanup;
    if (cleanup) {
      cleanup();
      delete (avatarRef.current as any)._ragCleanup;
    }
    
    // Stop voice chat
    avatarRef.current.closeVoiceChat();
    setIsVoiceChatActive(false);
    setIsMuted(true);
    
    // Clear buffers
    transcriptBufferRef.current = "";
    lastProcessedMessageRef.current = "";
    isProcessingRef.current = false;
  }, [avatarRef, setIsMuted, setIsVoiceChatActive]);

  const muteInputAudio = useCallback(() => {
    if (!avatarRef.current) return;
    avatarRef.current.muteInputAudio();
    setIsMuted(true);
  }, [avatarRef, setIsMuted]);

  const unmuteInputAudio = useCallback(() => {
    if (!avatarRef.current) return;
    avatarRef.current.unmuteInputAudio();
    setIsMuted(false);
  }, [avatarRef, setIsMuted]);

  return {
    startRAGVoiceChat,
    stopRAGVoiceChat,
    muteInputAudio,
    unmuteInputAudio,
    isMuted,
    isVoiceChatActive,
    isVoiceChatLoading,
    isProcessing: isProcessingRef.current,
  };
};