import React from 'react';
import { Message } from '../types';
import { Bot, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface MessageBubbleProps {
  message: Message;
  showProfile?: boolean;
  showTime?: boolean;
}

const formatTime = (date: Date) => {
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? '오후' : '오전';
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  const strMinutes = minutes < 10 ? '0' + minutes : minutes;
  return `${ampm} ${hours}:${strMinutes}`;
};

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, showProfile = true, showTime = true }) => {
  const isBot = message.sender === 'bot';

  return (
    <div className={`flex w-full mb-2 ${isBot ? 'justify-start' : 'justify-end'}`}>
      {/* Bot Profile Picture */}
      {isBot && showProfile && (
        <div className="flex-shrink-0 mr-2 self-start mt-1">
          <div className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center overflow-hidden shadow-sm">
             <img 
                src="https://picsum.photos/200/200?random=1" 
                alt="Bot Avatar" 
                className="w-full h-full object-cover"
             />
          </div>
        </div>
      )}
      {isBot && !showProfile && <div className="w-12" />}

      <div className={`flex flex-col max-w-[75%] ${isBot ? 'items-start' : 'items-end'}`}>
        {isBot && showProfile && <span className="text-xs text-gray-600 mb-1 ml-1">바이브코딩 매니저</span>}
        
        <div className="flex items-end gap-1.5">
          {/* Time for User (Left of bubble) */}
          {!isBot && showTime && (
            <span className="text-[10px] text-gray-500 whitespace-nowrap mb-1">
              {formatTime(message.timestamp)}
            </span>
          )}

          {/* Bubble */}
          <div
            className={`relative px-3 py-2 rounded-lg text-sm leading-relaxed shadow-sm whitespace-pre-wrap ${
              isBot
                ? 'bg-white text-gray-900 rounded-tl-none'
                : 'bg-[#FEE500] text-black rounded-tr-none'
            }`}
          >
            {message.isTyping ? (
              <div className="flex space-x-1 h-5 items-center p-1">
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
              </div>
            ) : (
              <div className="prose prose-sm max-w-none prose-p:my-0 prose-ul:my-1 prose-li:my-0">
                <ReactMarkdown>{message.text}</ReactMarkdown>
              </div>
            )}
          </div>

          {/* Time for Bot (Right of bubble) */}
          {isBot && showTime && (
            <span className="text-[10px] text-gray-500 whitespace-nowrap mb-1">
              {formatTime(message.timestamp)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;