import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

interface AutoGrowTextareaProps {
  value: string;
  onChange: (value: string) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  maxLength?: number;
}

export interface AutoGrowTextareaRef {
  focus: () => void;
  blur: () => void;
}

export const AutoGrowTextarea = forwardRef<AutoGrowTextareaRef, AutoGrowTextareaProps>(({
  value,
  onChange,
  onKeyDown,
  placeholder = "Type your message...",
  className = "",
  disabled = false,
  maxLength = 2000,
}, ref) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useImperativeHandle(ref, () => ({
    focus: () => textareaRef.current?.focus(),
    blur: () => textareaRef.current?.blur(),
  }));

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (e.target.value.length <= maxLength) {
      onChange(e.target.value);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (onKeyDown) {
      onKeyDown(e);
    }
  };

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      disabled={disabled}
      className={`auto-grow-textarea resize-none overflow-hidden min-h-[44px] max-h-[120px] ${className}`}
      rows={1}
    />
  );
});

AutoGrowTextarea.displayName = 'AutoGrowTextarea';
