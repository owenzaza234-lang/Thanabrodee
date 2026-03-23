import React from 'react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onClick: (product: Product) => void;
  onImageClick: (imageSrc: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onClick, onImageClick }) => {
  const isSoldOut = product.status === 'Sold Out';

  return (
    <div 
      className={`group bg-white rounded-xl overflow-hidden border-2 border-transparent transition-all duration-300 ease-in-out flex flex-col h-full relative ${
        isSoldOut ? 'opacity-75' : 'hover:border-coffee-500 hover:-translate-y-2 hover:shadow-xl cursor-pointer'
      }`}
      onClick={() => !isSoldOut && onClick(product)}
    >
      <div className="relative h-48 overflow-hidden">
        <img 
          src={product.image} 
          alt={product.name} 
          className={`w-full h-full object-cover transition-transform duration-500 ${!isSoldOut && 'group-hover:scale-110'}`}
          onClick={(e) => {
            e.stopPropagation();
            onImageClick(product.image);
          }}
        />
        
        {/* Sold Out Overlay */}
        {isSoldOut && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
            <span className="bg-red-600 text-white px-4 py-1 rounded-full font-bold text-sm transform -rotate-12 shadow-lg border-2 border-white">
              SOLD OUT
            </span>
          </div>
        )}

        {/* Tooltip implementation */}
        {product.description && !isSoldOut && (
            <div className="absolute bottom-0 left-0 right-0 bg-coffee-500/90 text-white text-xs p-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300 text-center backdrop-blur-sm z-20">
                {product.description}
            </div>
        )}
      </div>
      
      <div className="p-4 flex flex-col flex-grow justify-between text-center">
        <h5 className="font-bold text-gray-800 text-lg mb-2">{product.name}</h5>
        <div className="flex justify-center items-baseline gap-1">
            <p className="text-coffee-600 font-extrabold text-xl">{product.price}</p>
            <span className="text-xs text-gray-500">{product.unit || 'บาท'}</span>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;