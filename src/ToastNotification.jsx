import { useState, useEffect } from "react";

const ToastNotification = ({ toasts, removeToast }) => {
  return (
    <div className="toast-container-custom">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
};

const ToastItem = ({ toast, onClose }) => {
  const [progress, setProgress] = useState(100);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const duration = 3000;
    const interval = 30;
    const step = (interval / duration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          setExiting(true);
          setTimeout(onClose, 300);
          return 0;
        }
        return prev - step;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [onClose]);

  const icons = {
    success: "✅",
    error: "❌",
    info: "ℹ️",
    warning: "⚠️",
  };

  const colors = {
    success: "var(--toast-success, #10b981)",
    error: "var(--toast-error, #ef4444)",
    info: "var(--toast-info, #3b82f6)",
    warning: "var(--toast-warning, #f59e0b)",
  };

  return (
    <div className={`toast-item ${exiting ? "toast-exit" : "toast-enter"}`}>
      <div className="toast-content">
        <span className="toast-icon">{icons[toast.type] || icons.info}</span>
        <span className="toast-message">{toast.message}</span>
        <button className="toast-close" onClick={() => { setExiting(true); setTimeout(onClose, 300); }}>×</button>
      </div>
      <div className="toast-progress-bar">
        <div
          className="toast-progress-fill"
          style={{
            width: `${progress}%`,
            backgroundColor: colors[toast.type] || colors.info,
          }}
        ></div>
      </div>
    </div>
  );
};

export default ToastNotification;
