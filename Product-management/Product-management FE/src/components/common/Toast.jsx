import React, { useEffect, useState } from 'react';

/**
 * Toast
 *
 * A floating, auto-dismissing notification.
 *
 * Props:
 *  - message : string              — text to show
 *  - type    : 'success' | 'error' — colour variant (default: 'success')
 *  - onClose : func                — called when toast finishes / is dismissed
 *  - duration: number              — ms before auto-dismiss (default: 3000)
 *
 * Usage (manage state in parent):
 *   const [toast, setToast] = useState(null);
 *   // to show:  setToast({ message: 'Done!', type: 'success' });
 *   // Toast auto-clears via onClose
 *
 *   {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
 */
const Toast = ({ message, type = 'success', onClose, duration = 3000 }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300); // wait for fade-out animation
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const colors =
    type === 'error'
      ? 'bg-red-600 text-white'
      : 'bg-green-600 text-white';

  const icon = type === 'error' ? '✕' : '✓';

  return (
    <div
      className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-lg text-sm font-medium transition-all duration-300 ${colors} ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
      }`}
      role="alert"
    >
      <span className="text-base">{icon}</span>
      <span>{message}</span>
      <button
        onClick={() => { setVisible(false); setTimeout(onClose, 300); }}
        className="ml-2 opacity-70 hover:opacity-100 text-lg leading-none"
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  );
};

export default Toast;