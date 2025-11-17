import React from 'react';

export function StatusBanner({ status }) {
  if (!status || !status.message) return null;
  const { message, kind } = status;
  const variantClass =
    kind === 'error'
      ? 'status-banner status-banner--error'
      : kind === 'success'
      ? 'status-banner status-banner--success'
      : 'status-banner status-banner--info';

  return <div className={variantClass}>{message}</div>;
}
