import React, { useState, useCallback, useMemo } from 'react';
import { useAuth } from '../auth/AuthContext';
import useProducts from '../Hooks/useProducts';
import ProductCard from "./common/ProductCard";
import ConfirmDeleteModal from './common/ConfirmDeleteModal';
import ErrorMessage from './common/ErrorMessage';
import Toast from './common/Toast';
import api from '../utils/api';
import ProductFormModal from './common/ProductFormModal';
import LoadingSpinner from './common/Loading';
import Pagination from './common/Pagination';

const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Toys', 'Food', 'Other'];
const SORT_OPTIONS = [
  { value: '', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low → High' },
  { value: 'price_desc', label: 'Price: High → Low' },
  { value: 'name_asc', label: 'Name: A → Z' },
];

const ProductCatalog = () => {
  const { isAdmin } = useAuth();
  const { products, pagination, loading, error, params, updateParams, goToPage, refetch } = useProducts();

  const [searchInput, setSearchInput] = useState('');
  const [editProduct, setEditProduct] = useState(null);
  const [deleteProduct, setDeleteProduct] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput, page: 1 });
  };

  const handleCategoryChange = useCallback(
    (cat) => updateParams({ category: cat === 'All' ? '' : cat, page: 1 }),
    [updateParams]
  );

  const handleSortChange = useCallback(
    (e) => updateParams({ sort: e.target.value, page: 1 }),
    [updateParams]
  );

  const handleAddProduct = useCallback(async (formData) => {
    setFormLoading(true);
    try {
      await api.post('/api/products', formData);
      showToast('Product added successfully! 🎉');
      setShowAddModal(false);
      refetch();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add product', 'error');
    } finally {
      setFormLoading(false);
    }
  }, [refetch, showToast]);

  const handleEditProduct = useCallback(async (formData) => {
    setFormLoading(true);
    try {
      await api.put(`/api/products/${editProduct._id}`, formData);
      showToast('Product updated successfully! ✅');
      setEditProduct(null);
      refetch();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update product', 'error');
    } finally {
      setFormLoading(false);
    }
  }, [editProduct, refetch, showToast]);

  const handleDeleteProduct = useCallback(async () => {
    setFormLoading(true);
    try {
      await api.delete(`/api/products/${deleteProduct._id}`);
      showToast('Product deleted successfully');
      setDeleteProduct(null);
      refetch();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete product', 'error');
    } finally {
      setFormLoading(false);
    }
  }, [deleteProduct, refetch, showToast]);

  const activeCategory = useMemo(() => params.category || 'All', [params.category]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Product Catalog</h1>
          {pagination && (
            <p className="text-gray-500 text-sm mt-1">{pagination.totalProducts} products found</p>
          )}
        </div>
        {isAdmin && (
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-sm"
          >
            + Add Product
          </button>
        )}
      </div>

      {/* Search + Sort */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products..."
            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
          <button
            type="submit"
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
          >
            Search
          </button>
          {params.search && (
            <button
              type="button"
              onClick={() => { setSearchInput(''); updateParams({ search: '', page: 1 }); }}
              className="px-3 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl text-sm transition-colors"
            >
              ✕
            </button>
          )}
        </form>
        <select
          value={params.sort}
          onChange={handleSortChange}
          className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              activeCategory === cat
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300 hover:text-blue-600'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product List */}
      {loading ? (
        <LoadingSpinner message="Fetching products..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : products.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <span className="text-5xl block mb-4">📦</span>
          <p className="text-lg font-medium">No products found</p>
          <p className="text-sm mt-1">Try adjusting your filters or search query</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mb-6">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onEdit={setEditProduct}
                onDelete={setDeleteProduct}
              />
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={goToPage} />
        </>
      )}

      {/* Modals */}
      {showAddModal && (
        <ProductFormModal
          product={null}
          onSubmit={handleAddProduct}
          onClose={() => setShowAddModal(false)}
          loading={formLoading}
        />
      )}
      {editProduct && (
        <ProductFormModal
          product={editProduct}
          onSubmit={handleEditProduct}
          onClose={() => setEditProduct(null)}
          loading={formLoading}
        />
      )}
      <ConfirmDeleteModal
        product={deleteProduct}
        onConfirm={handleDeleteProduct}
        onCancel={() => setDeleteProduct(null)}
        loading={formLoading}
      />
    </div>
  );
};

export default ProductCatalog;