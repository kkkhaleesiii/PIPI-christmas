import React, { useState } from 'react';

const ShareButton: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    // Basic share data
    const shareData = {
      title: 'PIPI Christmas 2025',
      text: 'Make a wish in this interactive 3D luxury Christmas experience! 🎄✨',
      url: window.location.href,
    };

    // Use Web Share API if available (Mobile/modern browsers)
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // User canceled or failed
        console.debug('Share canceled');
      }
    } else {
      // Fallback to clipboard copy
      try {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy', err);
      }
    }
  };

  return (
    <button 
      onClick={handleShare}
      className="fixed top-4 left-4 z-50 group flex items-center gap-3 text-white/50 hover:text-emerald-200 transition-all uppercase text-[10px] tracking-[0.2em] border border-white/10 hover:border-emerald-500/50 px-4 py-2 rounded-full backdrop-blur-md bg-black/20"
    >
      <span className={`w-1.5 h-1.5 rounded-full ${copied ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]' : 'bg-emerald-900 group-hover:bg-emerald-500'} transition-colors duration-300`} />
      {copied ? 'LINK COPIED' : 'INVITE FRIENDS'}
    </button>
  );
};

export default ShareButton;