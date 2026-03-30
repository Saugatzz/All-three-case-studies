import React, { useState, useCallback } from 'react';
import { useAuth } from '../auth/AuthContext';
import { Navigate } from 'react-router-dom';

import useProducts from '../Hooks/useProducts';
import ProductFormModal from "./common/ProductFormModal";
import ConfirmDeleteModal from './common/ConfirmDeleteModal';
import ErrorMessage from './common/ErrorMessage';
import Toast from './common/Toast';
import api from '../utils/api';
import LoadingSpinner from './common/Loading';

const Dashboard = () => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;

  const { products, pagination, loading, error, goToPage, refetch } =
    useProducts({ limit: 10 });

  const [editProduct, setEditProduct] = useState(null);
  const [deleteProduct, setDeleteProduct] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const handleAdd = useCallback(async (formData) => {
    setFormLoading(true);
    try {
      await api.post('/products', formData);
      showToast('Product added! 🎉');
      setShowAddModal(false);
      refetch();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add product', 'error');
    } finally {
      setFormLoading(false);
    }
  }, [refetch, showToast]);

  const handleEdit = useCallback(async (formData) => {
    setFormLoading(true);
    try {
      await api.put(`/products/${editProduct._id}`, formData);
      showToast('Product updated! ✅');
      setEditProduct(null);
      refetch();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update', 'error');
    } finally {
      setFormLoading(false);
    }
  }, [editProduct, refetch, showToast]);

  const handleDelete = useCallback(async () => {
    setFormLoading(true);
    try {
      await api.delete(`/products/${deleteProduct._id}`);
      showToast('Product deleted');
      setDeleteProduct(null);
      refetch();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete', 'error');
    } finally {
      setFormLoading(false);
    }
  }, [deleteProduct, refetch, showToast]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <div className="flex justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm">Manage your products</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl font-medium transition-colors"
        >
          + Add Product
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Product</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">Category</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">Price</th>
                <th className="px-4 py-3 text-right font-medium text-gray-600">Stock</th>
                <th className="px-4 py-3 text-center font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((product) => (
                <tr key={product._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{product.name}</td>
                  <td className="px-4 py-3 text-gray-500">{product.category}</td>
                  <td className="px-4 py-3 text-right text-blue-600 font-semibold">
                    ${Number(product.price).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      product.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                    }`}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => setEditProduct(product)}
                      className="mr-2 text-amber-600 hover:text-amber-800 font-medium text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeleteProduct(product)}
                      className="text-red-600 hover:text-red-800 font-medium text-sm"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <Pagination pagination={pagination} onPageChange={goToPage} />
        </div>
      )}

      {/* Modals */}
      {showAddModal && (
        <ProductFormModal
          product={null}
          onSubmit={handleAdd}
          onClose={() => setShowAddModal(false)}
          loading={formLoading}
        />
      )}
      {editProduct && (
        <ProductFormModal
          product={editProduct}
          onSubmit={handleEdit}
          onClose={() => setEditProduct(null)}
          loading={formLoading}
        />
      )}
      <ConfirmDeleteModal
        product={deleteProduct}
        onConfirm={handleDelete}
        onCancel={() => setDeleteProduct(null)}
        loading={formLoading}
      />
    </div>
  );
};

export default Dashboard;