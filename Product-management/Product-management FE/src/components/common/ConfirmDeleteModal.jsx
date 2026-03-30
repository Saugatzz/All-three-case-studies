import React, { memo } from 'react';

const ConfirmDeleteModal = memo(({ product, onConfirm, onCancel, loading }) => {
  if (!product) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <div className="text-center mb-4">
          <span className="text-5xl">⚠️</span>
        </div>
        <h2 className="text-xl font-bold text-gray-800 text-center mb-2">Delete Product?</h2>
        <p className="text-gray-500 text-center mb-6">
          Are you sure you want to delete{' '}
          <span className="font-semibold text-gray-700">"{product.name}"</span>?
          This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Deleting...
              </>
            ) : 'Yes, Delete'}
          </button>
        </div>
      </div>
    </div>
  );
});

export default ConfirmDeleteModal;