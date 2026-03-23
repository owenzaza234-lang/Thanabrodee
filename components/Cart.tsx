import React from 'react';
import { CartItem } from '../types';

interface CartProps {
  cart: CartItem[];
  total: number;
  onRemove: (id: string) => void;
  onClear: () => void;
  onCharge: () => void;
}

const Cart: React.FC<CartProps> = ({ cart, total, onRemove, onClear, onCharge }) => {
  return (
    <div className="h-full flex flex-col bg-white shadow-[-5px_0_15px_rgba(0,0,0,0.05)] border-l border-gray-200">
      <div className="p-6 bg-coffee-50 border-b border-coffee-100">
        <h2 className="text-2xl font-bold text-gray-800">Bills</h2>
      </div>

      <div className="flex-grow overflow-y-auto p-4 space-y-2">
        {cart.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-400 flex-col gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <p>No items added yet</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
              <tr>
                <th className="px-2 py-2 text-left">Item</th>
                <th className="px-2 py-2 text-right">Price</th>
                <th className="w-8"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {cart.map((item) => (
                <tr key={item.id} className="group hover:bg-red-50 transition-colors">
                  <td className="px-2 py-3">
                    <div className="font-medium text-gray-900">{item.name}</div>
                    <div className="text-xs text-gray-500">x {item.quantity}</div>
                  </td>
                  <td className="px-2 py-3 text-right font-medium text-gray-700">
                    {item.price * item.quantity}.-
                  </td>
                  <td className="px-0 text-right">
                    <button 
                      onClick={(e) => { e.stopPropagation(); onRemove(item.id); }}
                      className="p-1 text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="p-6 bg-gray-50 border-t border-gray-200">
        <div className="flex justify-between items-end mb-6">
            <h4 className="text-gray-600 font-medium">Total Amount</h4>
            <h3 className="text-4xl font-bold text-coffee-600">{total.toFixed(2)}</h3>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
            <button className="bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg font-semibold shadow-md transition-colors">
                Hold Bill
            </button>
            <button 
                onClick={onClear}
                className="bg-white border-2 border-red-500 text-red-500 hover:bg-red-50 py-3 rounded-lg font-semibold transition-colors"
            >
                Cancel
            </button>
        </div>
        <button 
            onClick={onCharge}
            className="w-full bg-coffee-500 hover:bg-coffee-600 text-white text-xl font-bold py-4 rounded-lg shadow-lg hover:shadow-xl transform active:scale-[0.99] transition-all"
        >
            Charge Payment
        </button>
      </div>
    </div>
  );
};

export default Cart;