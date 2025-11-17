import React from 'react';

export function Modal({ title, children, onClose, actions }) {
  const handleKeyDown = (event) => {
    if (event.key === 'Escape' && onClose) {
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation" onKeyDown={handleKeyDown}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          {onClose && (
            <button type="button" className="modal-close" onClick={onClose}>
              Close
            </button>
          )}
        </div>
        <div className="modal-body">{children}</div>
        {actions && <div className="modal-actions">{actions}</div>}
      </div>
    </div>
  );
}
