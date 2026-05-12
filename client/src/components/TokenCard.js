import React from 'react';
import './TokenCard.css';

const STATUS_COLORS = {
  waiting: 'orange',
  serving: 'blue',
  completed: 'green',
  skipped: 'gray',
  cancelled: 'red'
};

const PRIORITY_ICONS = { normal: '🟢', vip: '⭐', emergency: '🚨' };

const TokenCard = ({ token, onCancel, showActions }) => {
  const color = STATUS_COLORS[token.status] || 'gray';

  return (
    <div className={`token-card token-${color}`}>
      <div className="token-number">{token.tokenNumber}</div>
      <div className="token-details">
        <div className="token-dept">{token.department?.name}</div>
        <div className="token-org">{token.organization?.name}</div>
        <div className="token-meta">
          <span className={`token-status status-${color}`}>{token.status.toUpperCase()}</span>
          <span className="token-priority">{PRIORITY_ICONS[token.priority]} {token.priority}</span>
        </div>
        {token.status === 'waiting' && (
          <div className="token-eta">
            <span>Position: <strong>#{token.position || '—'}</strong></span>
            <span>ETA: <strong>{token.estimatedWaitTime || 0} min</strong></span>
          </div>
        )}
        {token.status === 'serving' && token.counter && (
          <div className="token-serving">Now serving at <strong>{token.counter?.name}</strong></div>
        )}
      </div>
      {showActions && token.status === 'waiting' && (
        <button className="btn-cancel-token" onClick={() => onCancel(token._id)}>Cancel</button>
      )}
    </div>
  );
};

export default TokenCard;
