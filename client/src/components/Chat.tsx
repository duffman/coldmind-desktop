import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings, Trash2, Paperclip, Mic, Smile, Send } from 'lucide-react';
import { ChatBubble } from './ChatBubble';
import { AutoGrowTextarea, AutoGrowTextareaRef } from './AutoGrowTextarea';
import type { Tab, BubbleVariant } from '../types';

interface ChatProps {
  tab: Tab;
  isLoading: boolean;
  onSendMessage: (tabId: string, message: string) => void;
}

const bubbleVariants: { [key in BubbleVariant]: string } = {
  blue: 'bubble-gradient-blue',
  green: 'bubble-gradient-green',
  white: 'bubble-gradient-white',
  pink: 'bubble-gradient-pink',
  yellow: 'bubble-gradient-yellow',
  red: 'bubble-gradient-red',
  rainbow: 'bubble-gradient-rainbow',
};

export const Chat = ({ tab, isLoading, onSendMessage }: ChatProps) => {
  const [message, setMessage] = useState('');
  const [selectedVariant, setSelectedVariant] = useState<BubbleVariant>('green');
  const textareaRef = useRef<AutoGrowTextareaRef>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [tab.history]);

  const handleSendMessage = () => {
    if (message.trim() && !isLoading) {
      onSendMessage(tab.id, message.trim());
      setMessage('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTimestamp = () => {
    return new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <div 
      className="flex flex-col h-full relative"
      style={{
        backgroundImage: 'linear-gradient(to right top, #009dff, #00a6ff, #00afff, #00b8ff, #00c0ff, #00c8ff, #00d0ff, #00d7ff, #00e1ff, #00eaff, #00f3ff, #00fcff)'
      }}
    >
      {/* Chat Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mr-3">
            {tab.aiPersona?.avatar}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800">{tab.aiPersona?.name || 'AI Assistant'}</h2>
            <p className="text-sm text-gray-500">Powered by Gemini AI</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center" title="Settings">
            <Settings className="w-4 h-4 text-gray-600" />
          </button>
          <button className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center" title="Clear Chat">
            <Trash2 className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 pb-40">
        {tab.history.map((msg, index) => (
          <ChatBubble
            key={index}
            message={msg}
            timestamp={formatTimestamp()}
            variant={msg.role === 'user' ? selectedVariant : 'blue'}
            isUser={msg.role === 'user'}
            avatar={
              msg.role === 'user' ? (
                <Smile className="w-4 h-4 text-white" />
              ) : (
                tab.aiPersona?.avatar || <Smile className="w-4 h-4 text-white" />
              )
            }
          />
        ))}

        {/* Typing Indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="flex items-start gap-3"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
              {tab.aiPersona.avatar}
            </div>
            <div className="bg-white bg-opacity-90 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full typing-indicator"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full typing-indicator" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full typing-indicator" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Floating Input Section */}
      <div className="absolute bottom-4 left-4 right-4">
        <div 
          className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-4"
          style={{
            backdropFilter: 'blur(10px)',
            backgroundColor: 'rgba(255, 255, 255, 0.95)'
          }}
        >
          <div className="flex items-end gap-3">
            <div className="flex-1 relative">
              <AutoGrowTextarea
                ref={textareaRef}
                value={message}
                onChange={setMessage}
                onKeyDown={handleKeyDown}
                placeholder="Type your message..."
                disabled={isLoading}
                className="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />

              {/* Bubble Style Selector */}
              <div className="absolute bottom-3 right-3 flex items-center gap-1">
                <div className="flex items-center gap-1 bg-gray-50 rounded-lg p-1">
                  {Object.entries(bubbleVariants).map(([variant, className]) => (
                    <button
                      key={variant}
                      className={`w-6 h-6 rounded-full ${className} border border-gray-300 ${
                        selectedVariant === variant ? 'ring-2 ring-gray-400' : ''
                      }`}
                      title={variant.charAt(0).toUpperCase() + variant.slice(1)}
                      onClick={() => setSelectedVariant(variant as BubbleVariant)}
                    />
                  ))}
                </div>
              </div>
            </div>

            <button
              className="w-12 h-12 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-full flex items-center justify-center transition-colors shadow-lg"
              onClick={handleSendMessage}
              disabled={!message.trim() || isLoading}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>

          {/* Input Footer */}
          <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
            <div className="flex items-center gap-4">
              <span>Press Enter to send, Shift+Enter for new line</span>
              <span>{message.length}/2000 characters</span>
            </div>
            <div className="flex items-center gap-2">
              <button className="hover:text-gray-700 transition-colors" title="Attach File">
                <Paperclip className="w-4 h-4" />
              </button>
              <button className="hover:text-gray-700 transition-colors" title="Voice Input">
                <Mic className="w-4 h-4" />
              </button>
              <button className="hover:text-gray-700 transition-colors" title="Emoji">
                <Smile className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
