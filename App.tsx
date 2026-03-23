import React, { useState, useEffect } from 'react';
import * as firebaseAuth from 'firebase/auth';
import { auth } from './firebase';
import Login from './components/Login';
import ProductCard from './components/ProductCard';
import Cart from './components/Cart';
import Lightbox from './components/Lightbox';
import ManageProducts from './components/ManageProducts';
import { Product, CartItem, Category } from './types';
import { fetchProducts } from './services/cafeService';

function App() {
  const [user, setUser] = useState<firebaseAuth.User | null>(null);
  const [loading, setLoading] = useState(true);
  
  // POS State
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category>(Category.COFFEE);
  
  // UI State
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [isManageOpen, setIsManageOpen] = useState(false);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = firebaseAuth.onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Fetch Products
  const loadData = async () => {
    if (user) {
        const data = await fetchProducts();
        setProducts(data);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Filter Logic
  useEffect(() => {
    setFilteredProducts(products.filter(p => p.category === selectedCategory));
  }, [selectedCategory, products]);

  // Cart Logic
  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const clearCart = () => setCart([]);

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleLogout = () => {
    firebaseAuth.signOut(auth);
  };

  const openLightbox = (imgSrc: string) => {
    setLightboxImage(imgSrc);
    setLightboxOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-coffee-50">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-coffee-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-100">
      {/* Navbar */}
      <header className="bg-white shadow-sm z-10 px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-coffee-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                C
            </div>
            <h1 className="text-xl font-bold text-gray-800">Cafe POS</h1>
        </div>
        <div className="flex items-center gap-4">
            <button
                onClick={() => setIsManageOpen(true)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-colors"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
                Manage Products
            </button>
            <div className="h-6 w-px bg-gray-300 mx-1"></div>
            <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-gray-900">{user.displayName || user.email}</p>
                <p className="text-xs text-gray-500">Cashier</p>
            </div>
            <img 
                src={user.photoURL || `https://ui-avatars.com/api/?name=${user.email}&background=a16e06&color=fff`} 
                alt="Profile" 
                className="h-10 w-10 rounded-full border border-gray-200"
            />
            <button 
                onClick={handleLogout}
                className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                title="Sign Out"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
            </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex overflow-hidden">
        {/* Left: Product Selection */}
        <div className="w-2/3 lg:w-3/4 flex flex-col p-6 overflow-hidden">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Select Products</h2>
            <div className="flex space-x-2">
              {Object.values(Category).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-6 py-2 rounded-full font-medium transition-all duration-200 ${
                    selectedCategory === cat
                      ? 'bg-coffee-600 text-white shadow-md transform scale-105'
                      : 'bg-white text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-grow overflow-y-auto pr-2 pb-20">
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProducts.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  onClick={addToCart}
                  onImageClick={openLightbox}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right: Cart/Bills */}
        <div className="w-1/3 lg:w-1/4 h-full relative z-20">
          <Cart 
            cart={cart} 
            total={total} 
            onRemove={removeFromCart} 
            onClear={clearCart}
            onCharge={() => alert(`Processing payment for ${total.toFixed(2)}`)}
          />
        </div>
      </main>

      <Lightbox 
        isOpen={lightboxOpen} 
        imageSrc={lightboxImage} 
        onClose={() => setLightboxOpen(false)} 
      />

      <ManageProducts 
        isOpen={isManageOpen}
        onClose={() => setIsManageOpen(false)}
        products={products}
        onRefresh={loadData}
      />
    </div>
  );
}

export default App;