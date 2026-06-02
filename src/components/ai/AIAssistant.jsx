import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { parseNaturalLanguageCommand } from '../../services/gemini';
import { salesService, expensesService } from '../../services/db';
import toast from 'react-hot-toast';

export const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm BizBot AI. Tell me to 'log 500 for lunch' or 'add a 1000 sale for web design'." }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setIsLoading(true);

    try {
      const command = await parseNaturalLanguageCommand(userMsg);
      let reply = "I understood that, but I'm not sure how to execute it yet.";
      
      if (command.action === 'add_expense') {
        const res = await expensesService.add({
          amount: Number(command.amount) || 0,
          description: command.description || 'Misc Expense',
          category: command.category || 'other',
          date: new Date().toISOString()
        });
        if (res.success) {
          reply = `Successfully logged an expense of Rs. ${command.amount} for ${command.description}.`;
          toast.success('Expense added by AI!');
        } else {
          reply = "I tried to add the expense, but ran into a database error.";
        }
      } 
      else if (command.action === 'log_sale') {
        const res = await salesService.add({
          amount: Number(command.amount) || 0,
          description: command.description || 'Quick Sale',
          paymentMethod: 'cash',
          date: new Date().toISOString()
        });
        if (res.success) {
          reply = `Successfully logged a sale of Rs. ${command.amount} for ${command.description}.`;
          toast.success('Sale logged by AI!');
        } else {
          reply = "I tried to log the sale, but ran into a database error.";
        }
      }
      else {
        reply = command.text || "I can help you log sales and expenses. Just tell me what happened!";
      }

      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I had a brain freeze. Please make sure your Gemini API key is configured in the .env file." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-20 md:bottom-6 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-[0_0_20px_rgba(0,168,132,0.5)] flex items-center justify-center hover:scale-110 transition-transform z-50 ${isOpen ? 'hidden' : ''}`}
      >
        <Bot className="w-6 h-6" />
      </button>

      {isOpen && (
        <Card glass className="fixed bottom-20 md:bottom-6 right-4 md:right-6 w-[calc(100vw-32px)] md:w-96 h-[500px] flex flex-col p-0 shadow-2xl z-50 animate-fade-in border-primary/50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-secondary bg-primary/10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-bold text-foreground">BizBot AI</h3>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-secondary-foreground hover:text-foreground">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Chat Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background/50">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-tr-none' : 'bg-secondary/50 border border-secondary text-foreground rounded-tl-none'}`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-secondary/50 border border-secondary p-4 rounded-2xl rounded-tl-none">
                  <div className="flex gap-1.5">
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-secondary bg-background">
            <form onSubmit={handleSend} className="flex gap-2 relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Message BizBot..."
                className="flex-1 bg-secondary/30 border border-secondary rounded-full pl-4 pr-12 py-3 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary placeholder-secondary-foreground"
              />
              <Button 
                type="submit" 
                size="icon" 
                disabled={!input.trim() || isLoading} 
                className="absolute right-1 top-1 bottom-1 rounded-full w-9 h-9 shrink-0"
              >
                <Send className="w-4 h-4 ml-0.5" />
              </Button>
            </form>
          </div>
        </Card>
      )}
    </>
  );
};
