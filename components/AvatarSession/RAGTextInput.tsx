import React, { useState } from "react";
import { Button } from "../Button";
import { Input } from "../Input";
import { useRAGChat } from "../logic/useRAGChat";
import { LoadingIcon } from "../Icons";

export const RAGTextInput: React.FC = () => {
  const [text, setText] = useState("");
  const { sendRAGMessage, isProcessing } = useRAGChat();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || isProcessing) return;
    
    const messageToSend = text;
    setText(""); // Clear input immediately for better UX
    
    try {
      await sendRAGMessage(messageToSend);
    } catch (error) {
      console.error("Failed to send message:", error);
      // Optionally restore the text if there was an error
      setText(messageToSend);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 w-full">
      <Input
        placeholder="Ask your RAG system anything..."
        value={text}
        onChange={setText}
        disabled={isProcessing}
        className="flex-1"
      />
      <Button 
        type="submit" 
        disabled={!text.trim() || isProcessing}
        className="min-w-[100px]"
      >
        {isProcessing ? <LoadingIcon /> : "Send to RAG"}
      </Button>
    </form>
  );
};