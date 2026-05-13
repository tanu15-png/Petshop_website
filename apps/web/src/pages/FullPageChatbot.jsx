
import React, { useState, useEffect, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { Send, ArrowLeft, AlertCircle, RefreshCcw, Bot, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';
import Header from '@/components/Header.jsx';
import Footer from '@/components/Footer.jsx';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext.jsx';
import apiServerClient from '@/lib/apiServerClient';
import pb from '@/lib/pocketbaseClient';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const FullPageChatbot = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const messagesEndRef = useRef(null);
  
  const [messages, setMessages] = useState([
    { text: 'Hello! I\'m your PetBaddies AI assistant. I can help you find the perfect products for your pets, answer questions about our store, and provide pet care tips. How can I help you today?', isUser: false }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const quickQuestions = [
    'How do I train my puppy?',
    'What should I feed my senior dog?',
    'How do I groom my cat?',
    'Track my order',
    'What are your return policies?',
    'Recommend interactive toys'
  ];

  useEffect(() => {
    const fetchHistory = async () => {
      if (!currentUser) return;
      
      try {
        const history = await pb.collection('chatMessages').getList(1, 10, {
          filter: `userId="${currentUser.id}" && chatbotType="main"`,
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
  }, [currentUser]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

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
          chatbotType: 'main'
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get response from AI');
      }

      const data = await response.json();
      const botResponse = data.response;

      setMessages(prev => [...prev, { text: botResponse, isUser: false }]);

      if (currentUser) {
        await pb.collection('chatMessages').create({
          userId: currentUser.id,
          userMessage,
          botResponse,
          chatbotType: 'main'
        }, { $autoCancel: false });
      }
    } catch (err) {
      console.error('Chat error:', err);
      setError('Connection failed. Please try again.');
      toast.error('Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickQuestion = (question) => {
    handleSend(question);
  };

  return (
    <>
      <Helmet>
        <title>AI Assistant - PetBaddies</title>
        <meta name="description" content="Chat with our AI assistant for product recommendations and pet care advice" />
      </Helmet>

      <div className="min-h-screen bg-background flex flex-col">
        <Header />

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 flex flex-col">
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
            className="mb-6 self-start text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>

          <div className="bg-card rounded-3xl border border-border overflow-hidden shadow-xl flex flex-col flex-1 min-h-[70vh] max-h-[85vh]">
            {/* Chat Header */}
            <div className="bg-primary text-primary-foreground p-6 md:p-8 shrink-0 flex items-center gap-5">
              <div className="w-16 h-16 bg-primary-foreground/20 rounded-2xl flex items-center justify-center shadow-inner">
                <Bot className="w-8 h-8 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">PetBaddies AI Assistant</h1>
                <p className="text-primary-foreground/80 mt-1 text-sm md:text-base">Expert pet care & product advice, available 24/7</p>
              </div>
            </div>

            {/* Chat Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-background/50 space-y-6">
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={cn(
                    "flex w-full gap-4 max-w-4xl mx-auto",
                    msg.isUser ? "justify-end" : "justify-start"
                  )}
                >
                  {!msg.isUser && (
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                      <Bot className="w-5 h-5 text-primary" />
                    </div>
                  )}
                  
                  <div className={cn(
                    "px-6 py-4 rounded-2xl text-[15px] leading-relaxed shadow-sm max-w-[85%]",
                    msg.isUser 
                      ? "bg-primary text-primary-foreground rounded-tr-sm" 
                      : "bg-card border border-border text-card-foreground rounded-tl-sm"
                  )}>
                    {msg.text}
                  </div>

                  {msg.isUser && (
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0 mt-1">
                      <User className="w-5 h-5 text-secondary-foreground" />
                    </div>
                  )}
                </motion.div>
              ))}
              
              {loading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex w-full gap-4 max-w-4xl mx-auto justify-start"
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                    <Bot className="w-5 h-5 text-primary" />
                  </div>
                  <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-6 py-5 shadow-sm">
                    <div className="flex gap-2 items-center h-full">
                      <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                      <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                    </div>
                  </div>
                </motion.div>
              )}

              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-center my-6"
                >
                  <div className="bg-destructive/10 text-destructive rounded-xl px-5 py-4 flex items-center gap-3 text-sm shadow-sm border border-destructive/20">
                    <AlertCircle className="h-5 w-5" />
                    <span className="font-medium">{error}</span>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="ml-2 h-8 border-destructive/30 hover:bg-destructive hover:text-destructive-foreground transition-colors"
                      onClick={() => handleSend(messages[messages.length - 1].text)}
                    >
                      <RefreshCcw className="h-3 w-3 mr-2" />
                      Retry
                    </Button>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} className="h-4" />
            </div>

            {/* Input Area */}
            <div className="p-6 md:p-8 bg-card border-t border-border shrink-0 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)]">
              <div className="max-w-4xl mx-auto">
                <div className="mb-5">
                  <p className="text-sm font-medium text-muted-foreground mb-3">Suggested topics:</p>
                  <div className="flex flex-wrap gap-2">
                    {quickQuestions.map((q) => (
                      <Button
                        key={q}
                        variant="secondary"
                        size="sm"
                        onClick={() => handleQuickQuestion(q)}
                        disabled={loading}
                        className="text-xs md:text-sm bg-secondary/50 hover:bg-secondary text-secondary-foreground transition-colors rounded-full px-4"
                      >
                        {q}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 items-end relative">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Ask me anything about pet care or our products..."
                    className="flex-1 bg-background text-foreground text-base py-6 px-5 rounded-2xl border-muted-foreground/20 focus-visible:ring-primary shadow-sm"
                    disabled={loading}
                  />
                  <Button
                    onClick={() => handleSend()}
                    size="icon"
                    disabled={loading || !input.trim()}
                    className="h-[52px] w-[52px] rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all active:scale-95 shadow-md shrink-0"
                  >
                    <Send className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default FullPageChatbot;
