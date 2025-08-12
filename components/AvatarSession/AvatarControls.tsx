import { ToggleGroup, ToggleGroupItem } from "@radix-ui/react-toggle-group";
import React, { useState } from "react";

import { useVoiceChat } from "../logic/useVoiceChat";
import { useRAGVoiceChat } from "../logic/useRAGVoiceChat";
import { Button } from "../Button";
import { useInterrupt } from "../logic/useInterrupt";

import { AudioInput } from "./AudioInput";
import { TextInput } from "./TextInput";
import { RAGTextInput } from "./RAGTextInput";

interface AvatarControlsProps {
  isRAGVoiceMode?: boolean;
}

export const AvatarControls: React.FC<AvatarControlsProps> = ({ isRAGVoiceMode = false }) => {
  const {
    isVoiceChatLoading: regularVoiceLoading,
    isVoiceChatActive: regularVoiceActive,
    startVoiceChat,
    stopVoiceChat,
  } = useVoiceChat();
  
  const {
    isVoiceChatLoading: ragVoiceLoading,
    isVoiceChatActive: ragVoiceActive,
    startRAGVoiceChat,
    stopRAGVoiceChat,
  } = useRAGVoiceChat();
  
  const { interrupt } = useInterrupt();
  const [chatMode, setChatMode] = useState<"voice" | "text" | "rag">("text");
  
  // Use appropriate voice chat based on mode
  const isVoiceChatLoading = isRAGVoiceMode ? ragVoiceLoading : regularVoiceLoading;
  const isVoiceChatActive = isRAGVoiceMode ? ragVoiceActive : regularVoiceActive;

  const handleModeChange = (value: string) => {
    if (!value) return;
    
    if (value === "voice" && !isVoiceChatActive && !isVoiceChatLoading) {
      if (isRAGVoiceMode) {
        startRAGVoiceChat();
      } else {
        startVoiceChat();
      }
      setChatMode("voice");
    } else if ((value === "text" || value === "rag") && isVoiceChatActive && !isVoiceChatLoading) {
      if (isRAGVoiceMode) {
        stopRAGVoiceChat();
      } else {
        stopVoiceChat();
      }
      setChatMode(value as "text" | "rag");
    } else if (value === "text" || value === "rag") {
      setChatMode(value as "text" | "rag");
    }
  };

  return (
    <div className="flex flex-col gap-3 relative w-full items-center">
      <ToggleGroup
        className={`bg-zinc-700 rounded-lg p-1 ${isVoiceChatLoading ? "opacity-50" : ""}`}
        disabled={isVoiceChatLoading}
        type="single"
        value={isVoiceChatActive || isVoiceChatLoading ? "voice" : chatMode}
        onValueChange={handleModeChange}
      >
        <ToggleGroupItem
          className="data-[state=on]:bg-zinc-800 rounded-lg p-2 text-sm w-[90px] text-center"
          value="voice"
        >
          {isRAGVoiceMode ? 'RAG Voice' : 'Voice Chat'}
        </ToggleGroupItem>
        <ToggleGroupItem
          className="data-[state=on]:bg-zinc-800 rounded-lg p-2 text-sm w-[90px] text-center"
          value="text"
        >
          Text Chat
        </ToggleGroupItem>
        <ToggleGroupItem
          className="data-[state=on]:bg-zinc-800 rounded-lg p-2 text-sm w-[90px] text-center"
          value="rag"
        >
          RAG Chat
        </ToggleGroupItem>
      </ToggleGroup>
      {isVoiceChatActive || isVoiceChatLoading ? (
        <AudioInput />
      ) : chatMode === "rag" ? (
        <RAGTextInput />
      ) : (
        <TextInput />
      )}
      <div className="absolute top-[-70px] right-3">
        <Button className="!bg-zinc-700 !text-white" onClick={interrupt}>
          Interrupt
        </Button>
      </div>
    </div>
  );
};
