import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface TerminalProps {
  className?: string;
  prompt?: string;
  onSubmit?: (value: string) => void;
  placeholder?: string;
}

const Terminal = ({ className, prompt = ">", onSubmit, placeholder }: TerminalProps) => {
  const [input, setInput] = useState("");
  const [cursorVisible, setCursorVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setCursorVisible(v => !v);
    }, 530);

    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && onSubmit) {
      onSubmit(input);
      setInput("");
    }
  };

  return (
    <div className={cn(
      "bg-background/50 backdrop-blur-sm p-4 rounded-lg neon-border",
      className
    )}>
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <span className="text-primary font-mono">{prompt}</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 bg-transparent border-none outline-none text-foreground font-mono"
          placeholder={placeholder}
        />
        <span className={cn(
          "text-primary font-mono",
          cursorVisible ? "opacity-100" : "opacity-0"
        )}>▋</span>
      </form>
    </div>
  );
};

export default Terminal;