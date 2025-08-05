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
  delay?: number;
}

const bubbleStyles = {
  blue: { background: 'linear-gradient(to top, #bee2ff 15%, #95c2fd 100%)' },
  green: { background: 'linear-gradient(to top, #ace44b 15%, #7acd47 100%)' },
  white: { background: 'linear-gradient(to top, #e5e5e5 15%, #dbdbdb 100%)' },
  pink: { background: 'linear-gradient(to top, #ffbee3 15%, #f8a5ce 100%)' },
  yellow: { background: 'linear-gradient(to top, #fcf3c3 15%, #f4e371 100%)' },
  red: { background: 'linear-gradient(to top, #ea8378 15%, #e2675a 100%)' },
  rainbow: { background: 'linear-gradient(124deg, #fe6001 0%, #F4F60C 22%, #84fe01 41%, #01fe84 65%, #0196fe 100%)' }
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
  delay = 0,
}: ChatBubbleProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, delay);
    return () => clearTimeout(timer);
  }, [delay]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatMessage = (text: string): string => {
    // Handle code blocks
    const codeBlockRegex = /```([\s\S]*?)```/g;
    const inlineCodeRegex = /`([^`]+)`/g;
    
    let formattedText = text;
    
    // Replace code blocks
    formattedText = formattedText.replace(codeBlockRegex, (match, code) => {
      return `<div style="background-color: rgba(0,0,0,0.1); border: 1px solid rgba(0,0,0,0.2); border-radius: 8px; padding: 8px 12px; margin: 8px 0; font-family: Monaco, Consolas, Courier New, monospace; font-size: 0.9em; line-height: 1.4; white-space: pre-wrap; overflow-x: auto;">${code.trim()}</div>`;
    });
    
    // Replace inline code
    formattedText = formattedText.replace(inlineCodeRegex, (match, code) => {
      return `<code style="background-color: rgba(0,0,0,0.1); padding: 2px 6px; border-radius: 4px; font-family: Monaco, Consolas, Courier New, monospace; font-size: 0.9em; border: 1px solid rgba(0,0,0,0.15);">${code}</code>`;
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

  const style = bubbleStyles[variant];
  const borderRadius = isUser ? '20px 20px 3px 20px' : '20px 20px 20px 3px';

  return (
    <div>
      <style>{`
        @keyframes bubbleIn {
          0% { transform: translateY(20px) scale(0.8); opacity: 0; }
          50% { transform: translateY(-2px) scale(1.02); }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-2px); }
        }
      `}</style>
      
      <div style={{
        float: isUser ? 'right' : 'left',
        clear: 'both',
        marginBottom: '8px',
        maxWidth: '80%',
        position: 'relative',
        transform: isVisible ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.8)',
        opacity: isVisible ? 1 : 0,
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        animation: isVisible ? 'bubbleIn 0.4s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
        display: 'flex',
        alignItems: 'flex-start',
        flexDirection: isUser ? 'row-reverse' : 'row',
        gap: '8px'
      }}>
        <div 
          style={{
            position: 'relative',
            background: style.background,
            border: 'solid 1px rgba(0,0,0,0.2)',
            borderRadius: borderRadius,
            boxShadow: 'inset 0 8px 5px rgba(255,255,255,0.65), 0 4px 8px rgba(0,0,0,0.15), 0 8px 16px rgba(0,0,0,0.1), 0 16px 32px rgba(0,0,0,0.05)',
            marginBottom: '0',
            padding: '12px 16px',
            color: '#000',
            textShadow: '0 1px 1px rgba(255,255,255,0.8)',
            wordWrap: 'break-word',
            boxSizing: 'border-box',
            width: 'auto',
            backdropFilter: 'blur(10px)',
            flex: '1'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.animation = 'float 2s ease-in-out infinite';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.animation = 'none';
          }}
        >
          <div 
            style={{ fontSize: '1.4em', margin: '0', lineHeight: '1.4em' }}
            dangerouslySetInnerHTML={{
              __html: formatMessage(message.parts[0]?.text || '')
            }}
          />
        </div>
        
        <div style={{ position: 'relative' }} ref={dropdownRef}>
          <div
            style={{
              background: 'rgba(255,255,255,0.9)',
              border: '1px solid rgba(0,0,0,0.2)',
              borderRadius: '50%',
              width: '24px',
              height: '24px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              opacity: '0.7',
              transition: 'all 0.2s ease',
              marginTop: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}
            onClick={() => setShowDropdown(!showDropdown)}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '1';
              e.currentTarget.style.transform = 'scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '0.7';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            ⋯
          </div>
          
          {showDropdown && (
            <div style={{
              position: 'absolute',
              top: '100%',
              left: isUser ? 'auto' : '0',
              right: isUser ? '0' : 'auto',
              zIndex: 1000,
              background: 'white',
              border: '1px solid rgba(0,0,0,0.15)',
              borderRadius: '8px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
              padding: '8px 0',
              minWidth: '140px',
              marginTop: '4px'
            }}>
              {[
                { action: 'copy', icon: '📋', label: 'Copy', handler: handleCopy },
                { action: 'report', icon: '⚠️', label: 'Report', handler: handleReport },
                { action: 'branch', icon: '🌿', label: 'Branch', handler: handleBranch },
              ].map(({ action, icon, label, handler }) => (
                <div 
                  key={action}
                  style={{
                    padding: '8px 16px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    color: '#333',
                    transition: 'background-color 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                  onClick={handler}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  {`${icon} ${label}`}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {timestamp && (
        <div style={{
          fontSize: '0.7em',
          opacity: '0.5',
          marginTop: '4px',
          textAlign: isUser ? 'right' : 'left',
          color: '#666',
          fontStyle: 'italic',
          paddingLeft: isUser ? '0' : '16px',
          paddingRight: isUser ? '16px' : '0',
          clear: 'both',
          width: '100%'
        }}>
          {timestamp}
        </div>
      )}
    </div>
  );
};
