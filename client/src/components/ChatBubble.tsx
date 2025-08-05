import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, GitBranch, Flag, MoreHorizontal } from 'lucide-react';
import type { Content, BubbleVariant } from '../types';

interface ChatBubbleProps {
  message: Content;
  timestamp: string;
  variant?: BubbleVariant;
  isUser?: boolean;
  avatar?: React.ReactNode;
  onCopy?: () => void;
  onBranch?: () => void;
  onReport?: () => void;
}

const bubbleVariants = {
  blue: 'bubble-gradient-blue',
  green: 'bubble-gradient-green',
  white: 'bubble-gradient-white',
  pink: 'bubble-gradient-pink',
  yellow: 'bubble-gradient-yellow',
  red: 'bubble-gradient-red',
  rainbow: 'bubble-gradient-rainbow',
};

export const ChatBubble = ({
  message,
  timestamp,
  variant = 'blue',
  isUser = false,
  avatar,
  onCopy,
  onBranch,
  onReport,
}: ChatBubbleProps) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatMessage = (text: string) => {
    // Handle code blocks
    const codeBlockRegex = /```([\s\S]*?)```/g;
    const inlineCodeRegex = /`([^`]+)`/g;
    
    let formattedText = text;
    
    // Replace code blocks
    formattedText = formattedText.replace(codeBlockRegex, (match, code) => {
      return `<div class="code-block">${code.trim()}</div>`;
    });
    
    // Replace inline code
    formattedText = formattedText.replace(inlineCodeRegex, (match, code) => {
      return `<code>${code}</code>`;
    });
    
    return formattedText;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(message.parts[0]?.text || '');
    setShowDropdown(false);
    onCopy?.();
  };

  const handleBranch = () => {
    setShowDropdown(false);
    onBranch?.();
  };

  const handleReport = () => {
    setShowDropdown(false);
    onReport?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className={`flex items-start gap-3 ${isUser ? 'justify-end' : ''}`}
      whileHover={{ y: -2 }}
    >
      {!isUser && avatar && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center flex-shrink-0">
          {avatar}
        </div>
      )}
      
      <div className={`relative group ${isUser ? 'max-w-lg' : 'max-w-2xl'}`}>
        <div
          className={`chat-bubble ${bubbleVariants[variant]} rounded-2xl ${
            isUser ? 'rounded-tr-sm' : 'rounded-tl-sm'
          } px-4 py-3 text-gray-800 shadow-sm`}
          dangerouslySetInnerHTML={{
            __html: formatMessage(message.parts[0]?.text || '')
          }}
        />
        
        <div className={`flex items-center gap-2 mt-1 ${isUser ? 'justify-end' : ''}`}>
          {!isUser && <span className="text-xs text-gray-500">{timestamp}</span>}
          
          <div className="relative" ref={dropdownRef}>
            <button
              className="w-6 h-6 rounded-full hover:bg-gray-200 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => setShowDropdown(!showDropdown)}
            >
              <MoreHorizontal className="w-3 h-3 text-gray-600" />
            </button>
            
            <AnimatePresence>
              {showDropdown && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -5 }}
                  transition={{ duration: 0.1 }}
                  className={`absolute ${isUser ? 'right-0' : 'left-0'} top-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 py-1 w-40 z-50`}
                >
                  <button
                    className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                    onClick={handleCopy}
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copy
                  </button>
                  <button
                    className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                    onClick={handleBranch}
                  >
                    <GitBranch className="w-4 h-4 mr-2" />
                    Branch
                  </button>
                  <button
                    className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                    onClick={handleReport}
                  >
                    <Flag className="w-4 h-4 mr-2" />
                    Report
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {isUser && <span className="text-xs text-gray-500">{timestamp}</span>}
        </div>
      </div>
      
      {isUser && avatar && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center flex-shrink-0">
          {avatar}
        </div>
      )}
    </motion.div>
  );
};
