import React from 'react';

/**
 * SuccessMessage
 *
 * Props:
 *  - message  : string  — the success text to display
 *  - onClose  : func    — optional close button handler
 *  - className: string  — optional extra classes
 *
 * Usage:
 *   <SuccessMessage message="Product saved!" onClose={() => setSuccess(null)} />
 */
const SuccessMessage = ({ message, onClose, className = '' }) => {
  if (!message) return null;

  return (
    <div
      className={`flex items-center gap-3 bg-green-50 border border-green-200 text-green-800 rounded-xl px-4 py-3 text-sm font-medium ${className}`}
      role="alert"
    >
      {/* Icon */}
      <span className="text-green-500 text-lg shrink-0">✓</span>

      {/* Message */}
      <span className="flex-1">{message}</span>

      {/* Optional close button */}
      {onClose && (
        <button
          onClick={onClose}
          className="text-green-400 hover:text-green-600 text-lg leading-none shrink-0 transition-colors"
          aria-label="Dismiss"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default SuccessMessage;