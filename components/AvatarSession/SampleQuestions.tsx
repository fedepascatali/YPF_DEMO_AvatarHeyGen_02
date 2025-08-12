import React from "react";
import { Button } from "../Button";
import { simpleRAG } from "@/lib/simple-rag";

interface SampleQuestionsProps {
  onQuestionSelect?: (question: string) => void;
}

export const SampleQuestions: React.FC<SampleQuestionsProps> = ({ onQuestionSelect }) => {
  const questions = simpleRAG.getSuggestedQuestions();
  
  return (
    <div className="w-full bg-zinc-800 rounded-lg p-4">
      <h3 className="text-sm font-semibold text-zinc-300 mb-3">
        Sample Questions for TechCorp Assistant
      </h3>
      <div className="text-xs text-zinc-400 mb-3">
        Try asking these questions using voice or text chat:
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {questions.map((question, index) => (
          <button
            key={index}
            onClick={() => onQuestionSelect?.(question)}
            className="text-left text-xs p-2 rounded bg-zinc-700 hover:bg-zinc-600 text-zinc-200 transition-colors"
          >
            "{question}"
          </button>
        ))}
      </div>
      <div className="mt-4 p-3 bg-zinc-700 rounded text-xs text-zinc-300">
        <strong>About TechCorp:</strong> A fictional tech company with products including CloudSync Pro 
        (cloud sync), AI Assistant Platform, and SecureVault Enterprise (security). Founded in 2015, 
        5,000+ employees, $2.5B revenue in 2024.
      </div>
    </div>
  );
};