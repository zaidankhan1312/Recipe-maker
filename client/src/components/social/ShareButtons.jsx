import React, { useState } from 'react';
import { 
  FaFacebook, 
  FaTwitter, 
  FaWhatsapp, 
  FaLink, 
  FaShareAlt,
  FaCheck,
  FaTimes
} from 'react-icons/fa';
import toast from 'react-hot-toast';

const ShareButtons = ({ recipeId, recipeName, className = '' }) => {
  const [showShareOptions, setShowShareOptions] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = `${window.location.origin}/recipes/${recipeId}`;
  const shareText = `Check out this amazing recipe: ${recipeName}! 🍳`;

  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
    whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + shareUrl)}`,
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 3000);
    } catch (error) {
      toast.error('Failed to copy link');
    }
  };

  const handleShare = (platform) => {
    window.open(shareLinks[platform], '_blank', 'width=600,height=400');
    setShowShareOptions(false);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setShowShareOptions(!showShareOptions)}
        className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition duration-300 text-gray-700"
      >
        <FaShareAlt />
        <span>Share</span>
      </button>

      {showShareOptions && (
        <div className="absolute right-0 mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 z-50 min-w-50">
          <div className="flex justify-between items-center mb-2 px-2">
            <span className="text-sm font-medium text-gray-700">Share this recipe</span>
            <button
              onClick={() => setShowShareOptions(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <FaTimes className="text-sm" />
            </button>
          </div>
          
          <div className="space-y-1">
            <button
              onClick={() => handleShare('facebook')}
              className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded-lg transition text-left"
            >
              <FaFacebook className="text-blue-600 text-lg" />
              <span className="text-sm text-gray-700">Facebook</span>
            </button>
            
            <button
              onClick={() => handleShare('twitter')}
              className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded-lg transition text-left"
            >
              <FaTwitter className="text-blue-400 text-lg" />
              <span className="text-sm text-gray-700">Twitter</span>
            </button>
            
            <button
              onClick={() => handleShare('whatsapp')}
              className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded-lg transition text-left"
            >
              <FaWhatsapp className="text-green-500 text-lg" />
              <span className="text-sm text-gray-700">WhatsApp</span>
            </button>
            
            <button
              onClick={handleCopyLink}
              className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-50 rounded-lg transition text-left border-t border-gray-100 pt-2"
            >
              {copied ? (
                <FaCheck className="text-emerald-500 text-lg" />
              ) : (
                <FaLink className="text-gray-500 text-lg" />
              )}
              <span className="text-sm text-gray-700">
                {copied ? 'Copied!' : 'Copy Link'}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShareButtons;