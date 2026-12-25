// Navbar.jsx
import React from 'react';
import { Search, Bell, User, Menu } from 'lucide-react';
import './Navbar.css';

const Navbar = ({ systemStatus, searchPlaceholder, onSearchChange, onOpenSidebar, notificationCount = 0 }) => {
  return (
    <header className="navbar">
      <div className="navbar__left">
        <button type="button" className="navbar__menu-btn" onClick={onOpenSidebar} aria-label="فتح القائمة">
          <Menu size={22} />
        </button>
        <div className="navbar__status">
          <span className="navbar__dot" />
          <span>{systemStatus}</span>
        </div>
      </div>

      <div className="navbar__search">
        <Search size={16} className="navbar__search-icon" />
        <input
          type="text"
          className="navbar__search-input"
          placeholder={searchPlaceholder}
          onChange={(e) => onSearchChange?.(e.target.value)}
        />
      </div>

      <div className="navbar__actions">
        <button type="button" className="navbar__bell" aria-label="التنبيهات">
          <Bell size={20} />
          {notificationCount > 0 && <span className="navbar__badge" />}
        </button>
        <div className="navbar__avatar">
          <User size={18} />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
