import React, { useState } from 'react';

interface WishInputProps {
  onSend: (text: string) => void;
}

const WishInput: React.FC<WishInputProps> = ({ onSend }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onSend(text);
      setText('');
    }
  };

  return (
    <div className="absolute bottom-10 left-0 right-0 z-40 flex justify-center px-4 pointer-events-none">
      <form 
        onSubmit={handleSubmit} 
        className="pointer-events-auto flex items-center gap-4 w-full max-w-md bg-black/40 backdrop-blur-md p-2 rounded-lg border border-white/10"
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="MAKE A WISH..."
          className="flex-1 bg-transparent border-none outline-none text-white text-sm placeholder-white/30 uppercase tracking-widest px-2"
        />
        <button
          type="submit"
          className="bg-emerald-900/50 hover:bg-emerald-800/80 text-emerald-200 text-xs px-6 py-2 rounded border border-emerald-500/30 transition-all uppercase tracking-widest"
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default WishInput;