
import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, AlertCircle, RefreshCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion, AnimatePresence } from 'framer-motion';
import ChatMessage from '@/components/ChatMessage.jsx';
import { useAuth } from '@/contexts/AuthContext.jsx';
import apiServerClient from '@/lib/apiServerClient';
import pb from '@/lib/pocketbaseClient';

const CornerChatbot = () => {
  const { currentUser } = useAuth();
  const messagesEndRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: 'Hi! I\'m your PetBaddies product assistant. How can I help you find the right products today?', isUser: false }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const quickQuestions = [
    'Browse Dog Food',
    'View Toys',
    'Track Order',
    'Return policy'
  ];

  useEffect(() => {
    const fetchHistory = async () => {
      if (!currentUser || !isOpen) return;

      try {
        const history = await pb.collection('chatMessages').getList(1, 10, {
          filter: `userId="${currentUser.id}" && chatbotType="product"`,
          sort: '-created',
          $autoCancel: false
        });

        if (history.items.length > 0) {
          const formattedHistory = history.items.reverse().flatMap(item => [
            { text: item.userMessage, isUser: true },
            { text: item.botResponse, isUser: false }
          ]);

          setMessages(prev => [...prev.slice(0, 1), ...formattedHistory]);
        }
      } catch (err) {
        console.error('Failed to fetch chat history:', err);
      }
    };

    fetchHistory();
  }, [currentUser, isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, loading, isOpen]);

  const handleSend = async (messageText = input) => {
    if (!messageText.trim()) return;

    const userMessage = messageText;
    setMessages(prev => [...prev, { text: userMessage, isUser: true }]);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const response = await apiServerClient.fetch('/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMessage,
          chatbotType: 'product'
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get response');
      }

      const data = await response.json();
      const botResponse = data.response;

      setMessages(prev => [...prev, { text: botResponse, isUser: false }]);

      if (currentUser) {
        await pb.collection('chatMessages').create({
          userId: currentUser.id,
          userMessage,
          botResponse,
          chatbotType: 'product'
        }, { $autoCancel: false });
      }
    } catch (err) {
      console.error('Chat error:', err);
      setError('Connection failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickQuestion = (question) => {
    handleSend(question);
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 w-96 max-w-[calc(100vw-3rem)] bg-card rounded-2xl shadow-2xl border border-border overflow-hidden z-50 flex flex-col"
          >
            <div className="bg-primary text-primary-foreground p-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🐕</span>
                <div>
                  <h3 className="font-semibold">Product Assistant</h3>
                  <p className="text-xs opacity-90">Always here to help</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
                className="text-primary-foreground hover:bg-primary-foreground/20"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="h-96 overflow-y-auto p-4 bg-background flex-1">
              {messages.map((msg, idx) => (
                <ChatMessage key={idx} message={msg.text} isUser={msg.isUser} />
              ))}

              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start mb-4"
                >
                  <div className="bg-muted rounded-2xl px-4 py-3">
                    <div className="flex gap-2">
                      <div className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>
                </motion.div>
              )}

              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-center mb-4"
                >
                  <div className="bg-destructive/10 text-destructive rounded-xl px-3 py-2 flex items-center gap-2 text-xs">
                    <AlertCircle className="h-3 w-3" />
                    <span>{error}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 hover:bg-destructive/20 text-destructive text-xs"
                      onClick={() => handleSend(messages[messages.length - 1].text)}
                    >
                      <RefreshCcw className="h-3 w-3 mr-1" />
                      Retry
                    </Button>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-3 bg-muted shrink-0">
              <div className="flex flex-wrap gap-2 mb-3">
                {quickQuestions.map((q) => (
                  <Button
                    key={q}
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickQuestion(q)}
                    disabled={loading}
                    className="text-xs bg-background hover:bg-accent hover:text-accent-foreground"
                  >
                    {q}
                  </Button>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Type your message..."
                  className="bg-background text-foreground text-sm"
                  disabled={loading}
                />
                <Button
                  onClick={() => handleSend()}
                  size="icon"
                  disabled={loading || !input.trim()}
                  className="bg-secondary text-secondary-foreground hover:bg-secondary/90 shrink-0"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-6 z-50"
      >
        <Button
          onClick={() => setIsOpen(!isOpen)}
          size="icon"
          className="h-14 w-14 rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/90 shadow-lg"
        >
          {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        </Button>
      </motion.div>
    </>
  );
};

export default CornerChatbot;
