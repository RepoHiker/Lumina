import React, { useState, useEffect, useRef } from 'react';
import { Philosopher, Message } from '../types';
import { geminiService } from '../services/geminiService';
import { saveHistory, loadHistory, clearHistory } from '../services/chatStorage';
import { ArrowLeft, Send, Sparkles, Loader2, Trash2, Feather } from 'lucide-react';
import { Chat } from "@google/genai";

interface Props {
  philosopher: Philosopher;
  onBack: () => void;
}

const ChatInterface: React.FC<Props> = ({ philosopher, onBack }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize Chat Session & Load History
  useEffect(() => {
    const savedMessages = loadHistory(philosopher.id);
    
    let initialMessages = savedMessages;
    
    // If no history exists, start with the greeting
    if (savedMessages.length === 0) {
      const greeting: Message = {
        id: 'init-1',
        role: 'model',
        text: `你好。我是${philosopher.name}。今天我能如何指引你的心灵？`,
        timestamp: new Date()
      };
      initialMessages = [greeting];
    }

    setMessages(initialMessages);
    
    // Create Gemini session with loaded history (excluding the very first greeting if it was auto-generated, 
    // but usually keeping it provides context on tone, so we pass it all).
    // However, we strictly don't want to pass empty placeholders.
    const validHistory = initialMessages.filter(m => m.text && m.text.trim() !== '');
    const session = geminiService.createChat(philosopher, validHistory);
    setChatSession(session);

  }, [philosopher]);

  // Save to local storage whenever messages change
  useEffect(() => {
    if (messages.length > 0) {
      saveHistory(philosopher.id, messages);
    }
  }, [messages, philosopher.id]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSendMessage = async () => {
    if (!input.trim() || !chatSession || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const resultStream = await chatSession.sendMessageStream({ message: userMsg.text });
      
      const modelMsgId = (Date.now() + 1).toString();
      let fullText = '';
      
      // Add placeholder message for stream
      setMessages(prev => [...prev, {
        id: modelMsgId,
        role: 'model',
        text: '',
        timestamp: new Date()
      }]);

      for await (const chunk of resultStream) {
        const textChunk = chunk.text || ''; // Safely access .text
        fullText += textChunk;
        
        setMessages(prev => prev.map(msg => 
          msg.id === modelMsgId ? { ...msg, text: fullText } : msg
        ));
      }

    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: "请原谅，我的思绪此刻有些混乱。请再试一次。",
        timestamp: new Date()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClearChat = () => {
    if (window.confirm('确定要清除这段对话的记忆吗？')) {
      clearHistory(philosopher.id);
      
      // Reset State
      const newGreeting: Message = {
        id: Date.now().toString(),
        role: 'model',
        text: `你好。我是${philosopher.name}。今天我能如何指引你的心灵？`,
        timestamp: new Date()
      };
      setMessages([newGreeting]);
      
      // Reset Session
      const session = geminiService.createChat(philosopher, [newGreeting]);
      setChatSession(session);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-wisdom-dark relative">
      {/* Background Ambience */}
      <div className={`absolute inset-0 bg-gradient-to-br ${philosopher.color} opacity-5 pointer-events-none`} />

      {/* Header */}
      <header className="flex-none p-4 border-b border-white/5 bg-wisdom-dark/80 backdrop-blur-md z-10 flex items-center justify-between">
        <button 
          onClick={onBack}
          className="flex items-center text-slate-400 hover:text-wisdom-gold transition-colors"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          <span className="text-sm font-medium">返回</span>
        </button>
        
        <div className="flex flex-col items-center">
          <h1 className="font-serif text-xl text-slate-200">{philosopher.name}</h1>
          <span className="text-xs text-slate-500 font-mono uppercase tracking-widest">{philosopher.title}</span>
        </div>

        <div className="w-16 flex justify-end">
           <button 
             onClick={handleClearChat}
             className="text-slate-500 hover:text-red-400 transition-colors p-2 rounded-full hover:bg-white/5"
             title="清除对话"
           >
             <Trash2 className="w-4 h-4" />
           </button>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 scroll-smooth">
        {messages.map((msg, idx) => (
          <div 
            key={msg.id} 
            className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
            style={{ animationDelay: `${idx * 0.05}s` }}
          >
            <div className={`max-w-[85%] md:max-w-[70%] lg:max-w-[60%] flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              
              {/* Avatar */}
              <div className="flex-shrink-0 mt-1">
                {msg.role === 'model' ? (
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-600">
                    <img src={philosopher.avatarUrl} alt={philosopher.name} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center border border-slate-600">
                    <span className="text-xs text-slate-300">你</span>
                  </div>
                )}
              </div>

              {/* Bubble */}
              <div className={`
                flex flex-col p-4 rounded-2xl text-base leading-relaxed shadow-sm
                ${msg.role === 'user' 
                  ? 'bg-slate-800 text-slate-100 rounded-tr-sm border border-slate-700' 
                  : 'bg-wisdom-paper text-slate-900 rounded-tl-sm font-serif border border-slate-300 shadow-xl shadow-black/5'}
              `}>
                <div className="whitespace-pre-wrap">
                    {msg.text}
                </div>
                <span className={`text-[10px] mt-2 opacity-50 ${msg.role === 'user' ? 'text-right text-slate-400' : 'text-left text-slate-500'}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

            </div>
          </div>
        ))}
        
        {isTyping && (
           <div className="flex justify-start w-full animate-fade-in">
             <div className="max-w-[70%] flex gap-4 flex-row">
               <div className="flex-shrink-0 mt-1">
                  <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-600 ring-2 ring-wisdom-gold/20">
                    <img src={philosopher.avatarUrl} alt={philosopher.name} className="w-full h-full object-cover" />
                  </div>
               </div>
               <div className="bg-wisdom-paper text-slate-800 p-4 rounded-2xl rounded-tl-sm border border-slate-300 shadow-lg flex items-center gap-3 h-14 min-w-[140px]">
                 <Feather className="w-4 h-4 text-slate-400 animate-bounce" />
                 <div className="flex space-x-1.5 items-center">
                   <div className={`w-2 h-2 rounded-full bg-gradient-to-br ${philosopher.color} typing-dot`} style={{ animationDelay: '0ms' }}></div>
                   <div className={`w-2 h-2 rounded-full bg-gradient-to-br ${philosopher.color} typing-dot`} style={{ animationDelay: '150ms' }}></div>
                   <div className={`w-2 h-2 rounded-full bg-gradient-to-br ${philosopher.color} typing-dot`} style={{ animationDelay: '300ms' }}></div>
                 </div>
                 <span className="text-xs text-slate-400 font-serif italic ml-1 tracking-wider">沉思中...</span>
               </div>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <footer className="flex-none p-4 bg-wisdom-dark border-t border-white/5">
        <div className="max-w-4xl mx-auto relative flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`向${philosopher.name}寻求指引...`}
            className="flex-1 bg-slate-900/50 text-slate-200 placeholder-slate-500 border border-slate-700 rounded-full py-4 px-6 focus:outline-none focus:border-wisdom-gold/50 focus:ring-1 focus:ring-wisdom-gold/20 transition-all font-sans"
            disabled={isTyping}
          />
          <button
            onClick={handleSendMessage}
            disabled={!input.trim() || isTyping}
            className={`
              p-4 rounded-full flex items-center justify-center transition-all
              ${!input.trim() || isTyping 
                ? 'bg-slate-800 text-slate-600 cursor-not-allowed' 
                : 'bg-wisdom-gold text-wisdom-dark hover:bg-amber-400 hover:shadow-lg hover:shadow-amber-500/20 active:scale-95'}
            `}
          >
            {isTyping ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
        <p className="text-center text-slate-600 text-[10px] mt-2 font-mono">
          AI生成的内容可能有所不同。如有严重困扰，请寻求专业帮助。
        </p>
      </footer>
    </div>
  );
};

export default ChatInterface;