import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import ErrorMessage from './common/ErrorMessage';
import LoadingSpinner from './common/Loading';
import Toast from './common/Toast';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await api.get(`/api/products/${id}`);
        setProduct(data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load product');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  // ✅ Add to Cart Handler
  const handleAddToCart = () => {
    setToast({ message: 'Added to cart successfully! 🛒', type: 'success' });

    // auto hide after 3s
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  if (loading) return <LoadingSpinner message="Loading product..." />;

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <ErrorMessage message={error} onRetry={() => navigate(0)} />
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

      {/* ✅ Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <Link
        to="/"
        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 text-sm font-medium"
      >
        ← Back to Catalog
      </Link>

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">

          {/* Image */}
          <div className="relative bg-gray-100 min-h-72">
            {!imgLoaded && (
              <div className="absolute inset-0 animate-pulse bg-gray-200" />
            )}
            <img
              src={product.imageURL}
              alt={product.name}
              className={`w-full h-full object-cover transition-opacity duration-500 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
              style={{ minHeight: '320px', maxHeight: '480px' }}
              onLoad={() => setImgLoaded(true)}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/400x320?text=No+Image';
                setImgLoaded(true);
              }}
            />
          </div>

          {/* Details */}
          <div className="p-8 flex flex-col">
            <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full w-fit mb-3">
              {product.category}
            </span>

            <h1 className="text-2xl font-bold text-gray-800 mb-3">
              {product.name}
            </h1>

            <p className="text-gray-500 text-sm leading-relaxed mb-6">
              {product.description}
            </p>

            <div className="flex items-end gap-3 mb-6">
              <span className="text-4xl font-bold text-blue-600">
                ${Number(product.price).toFixed(2)}
              </span>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center justify-between text-sm border-b border-gray-100 pb-2">
                <span className="text-gray-500">Availability</span>
                <span
                  className={`font-semibold ${
                    product.stock > 0 ? 'text-green-600' : 'text-red-500'
                  }`}
                >
                  {product.stock > 0
                    ? `✓ ${product.stock} in stock`
                    : '✗ Out of stock'}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm border-b border-gray-100 pb-2">
                <span className="text-gray-500">Category</span>
                <span className="font-medium text-gray-700">
                  {product.category}
                </span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Added</span>
                <span className="font-medium text-gray-700">
                  {new Date(product.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
            </div>

            {/* ✅ Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors"
            >
              {product.stock > 0 ? '🛒 Add to Cart' : 'Out of Stock'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;