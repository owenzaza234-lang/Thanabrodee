import React, { useState, useRef } from 'react';
import { Product, Category } from '../types';
import { addProduct, updateProduct, deleteProduct } from '../services/cafeService';
import { uploadImageToCloudinary } from '../services/cloudinaryService';

interface ManageProductsProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onRefresh: () => void;
}

const ManageProducts: React.FC<ManageProductsProps> = ({ isOpen, onClose, products, onRefresh }) => {
  const [view, setView] = useState<'list' | 'form'>('list');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    price: 0,
    unit: 'แก้ว',
    category: Category.COFFEE,
    status: 'In Stock',
    description: '',
    image: ''
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData(product);
    setImagePreview(product.image);
    setView('form');
  };

  const handleAddNew = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      price: 0,
      unit: 'แก้ว',
      category: Category.COFFEE,
      status: 'In Stock',
      description: '',
      image: 'https://via.placeholder.com/300?text=No+Image'
    });
    setImagePreview('');
    setView('form');
  };

  const promptDelete = (id: string) => {
    setDeleteTargetId(id);
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    setLoading(true);
    try {
      await deleteProduct(deleteTargetId);
      onRefresh();
      setDeleteTargetId(null);
    } catch (error) {
      alert('Failed to delete product');
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = formData.image;

      if (imageFile) {
        imageUrl = await uploadImageToCloudinary(imageFile);
      }

      const productData = {
        ...formData,
        image: imageUrl || 'https://via.placeholder.com/300?text=No+Image',
        name: formData.name || 'Untitled',
        price: Number(formData.price),
        category: formData.category || Category.COFFEE,
      } as Product; // safe cast for omit logic

      if (editingProduct) {
        await updateProduct({ ...productData, id: editingProduct.id });
      } else {
        await addProduct(productData);
      }
      
      onRefresh();
      setView('list');
    } catch (error) {
      console.error(error);
      alert('Failed to save product. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex justify-end">
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity" 
          onClick={onClose}
        />

        {/* Slide-over Panel */}
        <div className="relative w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col transform transition-transform animate-[slideIn_0.3s_ease-out]">
          
          {/* Header */}
          <div className="p-6 bg-coffee-600 text-white flex justify-between items-center shadow-md">
            <h2 className="text-2xl font-bold">Manage Products</h2>
            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Content */}
          <div className="flex-grow overflow-hidden flex flex-col bg-gray-50">
            {view === 'list' ? (
              <>
                <div className="p-4 border-b border-gray-200 bg-white flex justify-between items-center">
                  <span className="text-gray-500">{products.length} Items</span>
                  <button 
                    onClick={handleAddNew}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium shadow-sm transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                    </svg>
                    Add Product
                  </button>
                </div>
                <div className="flex-grow overflow-y-auto p-4">
                  <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-semibold">
                        <tr>
                          <th className="px-4 py-3 text-left">Product</th>
                          <th className="px-4 py-3 text-left">Category</th>
                          <th className="px-4 py-3 text-right">Price</th>
                          <th className="px-4 py-3 text-center">Status</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {products.map(product => (
                          <tr key={product.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <img src={product.image} alt="" className="w-10 h-10 rounded-md object-cover bg-gray-200" />
                                <div>
                                  <div className="font-medium text-gray-900">{product.name}</div>
                                  <div className="text-xs text-gray-500">{product.unit}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600">
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                                {product.category}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right font-medium text-gray-900">
                              {product.price}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className={`inline-flex px-2 py-1 text-xs rounded-full font-medium ${
                                product.status === 'In Stock' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {product.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right space-x-2">
                              <button 
                                onClick={() => handleEdit(product)}
                                className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                              >
                                Edit
                              </button>
                              <button 
                                onClick={() => promptDelete(product.id)}
                                className="text-red-600 hover:text-red-800 font-medium text-sm"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {products.length === 0 && (
                       <div className="p-8 text-center text-gray-500">No products found.</div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              // Form View
              <div className="flex-grow overflow-y-auto p-6">
                <button 
                  onClick={() => setView('list')}
                  className="mb-4 text-gray-500 hover:text-gray-800 flex items-center gap-1 text-sm font-medium"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back to list
                </button>
                
                <h3 className="text-xl font-bold text-gray-800 mb-6">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h3>

                <form onSubmit={handleSubmit} className="space-y-6 max-w-lg">
                  
                  {/* Image Upload */}
                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Product Image</label>
                      <div className="flex items-center gap-4">
                          <div 
                              onClick={() => fileInputRef.current?.click()}
                              className="w-32 h-32 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-coffee-500 hover:bg-gray-50 transition-colors relative overflow-hidden group"
                          >
                              {imagePreview ? (
                                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                              ) : (
                                  <div className="text-center p-2">
                                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                      </svg>
                                      <span className="text-xs text-gray-500">Upload</span>
                                  </div>
                              )}
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                  <span className="text-white text-xs font-bold">Change</span>
                              </div>
                          </div>
                          <input 
                              type="file" 
                              ref={fileInputRef} 
                              onChange={handleImageChange} 
                              className="hidden" 
                              accept="image/*"
                          />
                          <div className="text-sm text-gray-500">
                              <p>Recommended size: 600x600px</p>
                              <p>Formats: JPG, PNG</p>
                          </div>
                      </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                          <input
                              type="text"
                              required
                              value={formData.name}
                              onChange={e => setFormData({...formData, name: e.target.value})}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-coffee-500 focus:border-coffee-500 outline-none"
                              placeholder="e.g. Latte"
                          />
                      </div>
                       <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                          <select
                              value={formData.category}
                              onChange={e => setFormData({...formData, category: e.target.value as Category})}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-coffee-500 focus:border-coffee-500 outline-none"
                          >
                              {Object.values(Category).map(cat => (
                                  <option key={cat} value={cat}>{cat}</option>
                              ))}
                          </select>
                      </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                          <input
                              type="number"
                              required
                              min="0"
                              value={formData.price}
                              onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-coffee-500 focus:border-coffee-500 outline-none"
                          />
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                          <input
                              type="text"
                              value={formData.unit}
                              onChange={e => setFormData({...formData, unit: e.target.value})}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-coffee-500 focus:border-coffee-500 outline-none"
                              placeholder="e.g. แก้ว"
                          />
                      </div>
                  </div>

                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                      <select
                          value={formData.status}
                          onChange={e => setFormData({...formData, status: e.target.value as 'In Stock' | 'Sold Out'})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-coffee-500 focus:border-coffee-500 outline-none"
                      >
                          <option value="In Stock">In Stock</option>
                          <option value="Sold Out">Sold Out</option>
                      </select>
                  </div>

                  <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Detail</label>
                      <textarea
                          rows={4}
                          value={formData.description}
                          onChange={e => setFormData({...formData, description: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-coffee-500 focus:border-coffee-500 outline-none"
                          placeholder="Product description..."
                      />
                  </div>

                  <div className="pt-4 flex gap-3">
                      <button
                          type="button"
                          onClick={() => setView('list')}
                          className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                      >
                          Cancel
                      </button>
                      <button
                          type="submit"
                          disabled={loading}
                          className="flex-1 px-4 py-2 bg-coffee-600 text-white rounded-lg hover:bg-coffee-700 font-medium disabled:opacity-50 flex justify-center items-center"
                      >
                          {loading ? (
                              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                          ) : (
                              'Save Product'
                          )}
                      </button>
                  </div>

                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-[fadeIn_0.2s_ease-out]">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm transform transition-all scale-100 animate-[zoomIn_0.2s_ease-out]">
                <div className="text-center">
                    <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-5">
                        <svg className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </div>
                    <h3 className="text-xl leading-6 font-bold text-gray-900 mb-2">Delete Product?</h3>
                    <div className="mt-2">
                        <p className="text-sm text-gray-500">
                            Are you sure you want to delete this product? This action cannot be undone.
                        </p>
                    </div>
                </div>
                <div className="mt-6 flex gap-3">
                    <button
                        type="button"
                        className="flex-1 justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-2.5 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-300 transition-colors"
                        onClick={() => setDeleteTargetId(null)}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        className="flex-1 justify-center rounded-lg border border-transparent shadow-sm px-4 py-2.5 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors flex items-center gap-2"
                        onClick={confirmDelete}
                        disabled={loading}
                    >
                        {loading ? (
                          <>
                            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Deleting...
                          </>
                        ) : 'Delete'}
                    </button>
                </div>
            </div>
        </div>
      )}
    </>
  );
};

export default ManageProducts;