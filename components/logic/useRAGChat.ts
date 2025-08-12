import { TaskMode, TaskType } from "@heygen/streaming-avatar";
import { useCallback, useState } from "react";
import { useStreamingAvatarContext } from "./context";

export const useRAGChat = () => {
  const { avatarRef } = useStreamingAvatarContext();
  const [isProcessing, setIsProcessing] = useState(false);

  const sendRAGMessage = useCallback(
    async (message: string) => {
      if (!avatarRef.current || isProcessing) return;
      
      setIsProcessing(true);
      
      try {

        // Query RAG backend
        const response = await fetch('/api/rag-chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message,
            context: {
              // Add any context you want to send to your RAG backend
              timestamp: new Date().toISOString(),
            },
          }),
        });

        if (!response.ok) {
          throw new Error('Failed to get RAG response');
        }

        const ragData = await response.json();
        
        // Make the avatar speak the RAG response
        await avatarRef.current.speak({
          text: ragData.response,
          taskType: TaskType.TALK,
          taskMode: TaskMode.SYNC,
        });

        return ragData;
      } catch (error) {
        console.error('Error in RAG chat:', error);
        throw error;
      } finally {
        setIsProcessing(false);
      }
    },
    [avatarRef, isProcessing],
  );

  return {
    sendRAGMessage,
    isProcessing,
  };
};