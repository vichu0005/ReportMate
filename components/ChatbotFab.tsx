
import React from 'react';
import { Bot } from 'lucide-react';

interface ChatbotFabProps {
  onClick: () => void;
}

export const ChatbotFab: React.FC<ChatbotFabProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 bg-primary text-white w-16 h-16 rounded-full flex items-center justify-center shadow-lg hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 transition-transform hover:scale-110 z-40"
      aria-label="Open AI Guide"
    >
      <Bot size={32} />
    </button>
  );
};
