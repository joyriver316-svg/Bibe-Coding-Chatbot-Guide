import React, { useEffect, useRef } from 'react';
import { Message } from '../types';
import MessageBubble from './MessageBubble';
import { ArrowLeft, Search, Menu, Bell, Settings, Calendar, Bot } from 'lucide-react';

interface ChatInterfaceProps {
  messages: Message[];
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="flex flex-col h-full bg-[#b2c7d9]">
      {/* Status Bar Simulation */}
      <div className="h-6 bg-transparent flex justify-between items-center px-4 text-[10px] font-medium text-black opacity-80">
        <span>12:45</span>
        <div className="flex gap-1">
           <span>LTE</span>
           <span>85%</span>
        </div>
      </div>

      {/* KakaoTalk Header */}
      <div className="h-12 px-3 flex items-center justify-between bg-[#b2c7d9] z-10 shrink-0">
        <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-black/5 rounded-full transition-colors">
                <ArrowLeft size={20} className="text-black opacity-80" />
            </button>
            <div>
                <h1 className="text-base font-semibold text-black opacity-90">바이브코딩 아이디어 빌더</h1>
                <div className="flex items-center gap-1 text-xs text-gray-600 opacity-70 -mt-0.5">
                    <Bot size={10} />
                    <span>Gemini 2.5 Flash</span>
                </div>
            </div>
        </div>
        <div className="flex items-center gap-3 text-black opacity-70">
            <Search size={20} />
            <Menu size={20} />
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-3 py-2 custom-scrollbar">
        {/* Date Divider */}
        <div className="flex justify-center mb-4 mt-2">
            <div className="bg-black/10 rounded-full px-3 py-1 text-[10px] text-white/90 flex items-center gap-1">
                <Calendar size={10} />
                {new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
            </div>
        </div>

        {/* Disclaimer */}
        <div className="bg-white/40 backdrop-blur-sm rounded-lg p-3 mb-6 mx-2 text-xs text-gray-700 shadow-sm border border-white/20">
           <div className="flex items-start gap-2">
             <Bell size={14} className="mt-0.5 text-yellow-700 shrink-0" />
             <div>
               <p className="font-semibold text-gray-800 mb-1">환영합니다!</p>
               <p>앱 아이디어를 구체화하고 개발 요청서를 만들어드립니다.</p>
               <p className="mt-1 text-gray-600">"시작" 버튼을 누르거나 채팅으로 입력하여 대화를 시작하세요.</p>
             </div>
           </div>
        </div>

        {messages.map((msg, index) => {
          const isSequence = index > 0 && messages[index - 1].sender === msg.sender;
          const isLast = index === messages.length - 1;
          
          // Logic to group time display
          const showTime = isLast || (index < messages.length - 1 && messages[index+1].sender !== msg.sender);

          return (
            <MessageBubble 
              key={msg.id} 
              message={msg} 
              showProfile={!isSequence}
              showTime={showTime}
            />
          );
        })}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};

export default ChatInterface;