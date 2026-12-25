// StatCard.jsx
import React from 'react';
import './StatCard.css';

const StatCard = ({ title, value, subtitle, icon: Icon, badge, tone = 'teal' }) => {
  return (
    <div className="stat-card">
      <div className="stat-card__top">
        <span className="stat-card__title">{title}</span>
        {Icon && (
          <div className={`stat-card__icon stat-card__icon--${tone}`}>
            <Icon size={18} />
          </div>
        )}
      </div>

      <div>
        <div className="stat-card__value">{value}</div>
        {badge && <span className="stat-card__badge">{badge}</span>}
        {subtitle && <p className="stat-card__sub">{subtitle}</p>}
      </div>
    </div>
  );
};

export default StatCard;
