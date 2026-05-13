
import React from 'react';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const ChatbotButton = () => {
  const navigate = useNavigate();

  return (
    <Button
      onClick={() => navigate('/chatbot')}
      size="lg"
      className="bg-secondary text-secondary-foreground hover:bg-secondary/90 transition-all duration-200 active:scale-95"
    >
      <MessageCircle className="h-5 w-5 mr-2" />
      Chat with our AI Assistant
    </Button>
  );
};

export default ChatbotButton;
