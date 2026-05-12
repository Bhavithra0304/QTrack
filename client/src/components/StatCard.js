import React from 'react';
import './StatCard.css';

const StatCard = ({ title, value, icon, color, subtitle }) => (
  <div className={`stat-card stat-card-${color || 'purple'}`}>
    <div className="stat-icon-wrap">{icon}</div>
    <div className="stat-info">
      <div className="stat-value">{value}</div>
      <div className="stat-title">{title}</div>
      {subtitle && <div className="stat-subtitle">{subtitle}</div>}
    </div>
  </div>
);

export default StatCard;
