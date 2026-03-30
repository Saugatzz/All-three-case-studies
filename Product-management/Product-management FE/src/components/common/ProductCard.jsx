import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import useLazyImage from '../../Hooks/LazyImage';
import { useAuth } from '../../auth/AuthContext';

const ProductCard = memo(({ product, onEdit, onDelete }) => {
  const { isAdmin } = useAuth();
  const { imgRef, loaded, error } = useLazyImage(product.imageURL);

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden flex flex-col">

      {/* Image */}
      <div className="relative h-52 bg-gray-100 overflow-hidden">
        <div
          ref={imgRef}
          className="w-full h-full bg-cover bg-center transition-opacity duration-500"
          style={loaded ? { backgroundImage: `url(${product.imageURL})` } : {}}
        />
        {!loaded && !error && (
          <div className="absolute inset-0 animate-pulse bg-gray-200" />
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-3xl">
            🖼️
          </div>
        )}
        <span className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
          {product.category}
        </span>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-gray-800 line-clamp-1">{product.name}</h3>

        <p className="text-gray-500 text-sm mb-3 line-clamp-2 flex-1">
          {product.description}
        </p>

        <div className="flex justify-between items-center mt-auto">
          <span className="text-blue-600 font-bold">
            ${Number(product.price).toFixed(2)}
          </span>
          <span className={`text-xs px-2 py-1 rounded-full ${
            product.stock > 0
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-600'
          }`}>
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </span>
        </div>

        <div className="mt-3 flex gap-2">
          <Link
            to={`/products/${product._id}`}
            className="flex-1 text-center bg-blue-50 hover:bg-blue-100 text-blue-600 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            View
          </Link>
          {isAdmin && (
            <>
              <button
                onClick={() => onEdit(product)}
                className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-600 rounded-lg transition-colors"
                title="Edit"
              >
                ✏️
              </button>
              <button
                onClick={() => onDelete(product)}
                className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                title="Delete"
              >
                🗑️
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
});

export default ProductCard;