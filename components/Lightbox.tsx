import React from 'react';

interface LightboxProps {
  isOpen: boolean;
  imageSrc: string | null;
  onClose: () => void;
}

const Lightbox: React.FC<LightboxProps> = ({ isOpen, imageSrc, onClose }) => {
  if (!isOpen || !imageSrc) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm transition-opacity duration-300"
      onClick={onClose}
    >
      <div className="relative max-w-[80vw] max-h-[80vh]">
        <button 
          onClick={onClose}
          className="absolute -top-12 -right-12 text-white hover:text-gray-300 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <img 
          src={imageSrc} 
          alt="Product Detail" 
          className="max-w-full max-h-[80vh] rounded-lg shadow-[0_0_20px_rgba(255,255,255,0.2)] animate-[zoomIn_0.3s_ease-out]"
          onClick={(e) => e.stopPropagation()} 
        />
      </div>
    </div>
  );
};

export default Lightbox;