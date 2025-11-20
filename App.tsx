import React, { useState, useRef, useCallback, useEffect } from 'react';
import ChatInterface from './components/ChatInterface';
import { Message } from './types';
import { initializeChat, sendMessageStream } from './services/geminiService';
import { Send, Plus, Smile, Hash } from 'lucide-react';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isChatStarted, setIsChatStarted] = useState(false);

  // Initialize chat on mount but don't send message yet
  useEffect(() => {
    initializeChat();
  }, []);

  const addMessage = useCallback((text: string, sender: 'user' | 'bot', isTyping = false) => {
    const newMessage: Message = {
      id: Date.now().toString() + Math.random().toString(),
      text,
      sender,
      timestamp: new Date(),
      isTyping
    };
    
    setMessages(prev => {
       // If we are adding a real bot message, remove any typing indicators
       if (sender === 'bot' && !isTyping) {
         return [...prev.filter(m => !m.isTyping), newMessage];
       }
       return [...prev, newMessage];
    });
  }, []);

  const handleBotResponse = async (userText: string) => {
    setIsLoading(true);
    
    // Add placeholder typing bubble
    const typingId = "typing-" + Date.now();
    setMessages(prev => [...prev, {
        id: typingId,
        text: "...",
        sender: 'bot',
        timestamp: new Date(),
        isTyping: true
    }]);

    try {
      const stream = sendMessageStream(userText);
      let fullResponse = "";
      
      // Process the stream
      for await (const chunk of stream) {
        fullResponse += chunk;
        
        // Update the typing message with actual content progressively or wait for full
        // For smoother UI, we usually just replace the typing bubble with the final message
        // or update the last message if we want a real-time typewriter effect.
        // Here, let's accumulate and update the state to show the streaming text.
        
        setMessages(prev => {
            const filtered = prev.filter(m => m.id !== typingId);
            const existingBotMsg = filtered.find(m => m.id === "streaming-response");
            
            if (existingBotMsg) {
                 return filtered.map(m => m.id === "streaming-response" ? {...m, text: fullResponse, timestamp: new Date()} : m);
            } else {
                return [...filtered, {
                    id: "streaming-response",
                    text: fullResponse,
                    sender: 'bot',
                    timestamp: new Date(),
                    isTyping: false
                }];
            }
        });
      }
      
      // Finalize the message ID
      setMessages(prev => prev.map(m => m.id === "streaming-response" ? {...m, id: Date.now().toString()} : m));

    } catch (error) {
      console.error("Error getting response", error);
      addMessage("오류가 발생했습니다.", 'bot');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    const text = inputText;
    setInputText('');
    addMessage(text, 'user');
    
    if (!isChatStarted && text === "시작") {
        setIsChatStarted(true);
    }

    await handleBotResponse(text);
  };

  const handleStart = () => {
      setInputText("시작");
      // Using timeout to allow state update to reflect in UI if needed, but direct call is better
      // We want to simulate the user typing "시작"
      addMessage("시작", 'user');
      setIsChatStarted(true);
      handleBotResponse("시작");
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      {/* Mobile Container */}
      <div className="w-full max-w-md h-[100dvh] bg-white shadow-2xl overflow-hidden flex flex-col relative">
        
        {/* Chat Area */}
        <div className="flex-1 overflow-hidden relative">
            <ChatInterface messages={messages} />
            
            {/* Quick Start Overlay if no messages */}
            {!isChatStarted && messages.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/5 pointer-events-none z-10">
                    <button 
                        onClick={handleStart}
                        className="pointer-events-auto bg-[#FEE500] text-black font-bold py-3 px-8 rounded-full shadow-lg hover:bg-[#fdd835] transition-transform active:scale-95 flex items-center gap-2 animate-bounce"
                    >
                        <Smile size={20} />
                        <span>대화 시작하기</span>
                    </button>
                </div>
            )}
        </div>

        {/* Input Area */}
        <div className="bg-white px-3 py-2 pb-4 sm:pb-2 w-full border-t border-gray-100">
          <div className="flex items-center gap-2 h-full">
            <button className="text-gray-400 p-1 hover:text-gray-600 transition-colors">
               <Plus size={24} />
            </button>
            
            <div className="flex-1 bg-gray-100 rounded-2xl px-4 py-2 flex items-center focus-within:ring-1 focus-within:ring-yellow-400 transition-all">
                <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                        handleSend();
                    }
                }}
                placeholder={isLoading ? "답변 생성 중..." : "메시지를 입력하세요"}
                disabled={isLoading}
                className="w-full bg-transparent outline-none text-sm text-gray-800 placeholder-gray-400"
                />
                <button className="text-gray-400 ml-2 hover:text-gray-600">
                    <Smile size={20} />
                </button>
                <button className="text-gray-400 ml-2 hover:text-gray-600">
                    <Hash size={20} />
                </button>
            </div>

            <button 
                onClick={handleSend}
                disabled={!inputText.trim() || isLoading}
                className={`p-2 rounded-full transition-colors ${inputText.trim() ? 'bg-[#FEE500] text-black' : 'bg-gray-100 text-gray-300'}`}
            >
                <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;