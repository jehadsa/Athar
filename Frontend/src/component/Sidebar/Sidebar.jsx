import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, LogOut, X } from 'lucide-react';
import './Sidebar.css';

const Sidebar = ({
  brandName,
  statusTitle,
  statusSubtitle,
  navGroups,
  activeId,
  onSelect,
  onLogout,
  isOpen,
  onClose,
}) => {
  const navigate = useNavigate();

  const handleItemClick = (item) => {
    if (item.path) {
      navigate(item.path);
    }
    onSelect?.(item.id);
    onClose?.();
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}

      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__header">
          <div className="sidebar__brand">
            <span className="sidebar__logo">{brandName}</span>
            <span className="sidebar__tag">بوابة متكاملة</span>
          </div>
          <button type="button" className="sidebar__close" onClick={onClose} aria-label="إغلاق القائمة">
            <X size={20} />
          </button>
        </div>

        <div className="sidebar__account">
          <div className="sidebar__account-icon">
            <ShieldCheck size={20} />
          </div>
          <div>
            <p className="sidebar__account-title">{statusTitle}</p>
            <p className="sidebar__account-sub">{statusSubtitle}</p>
          </div>
        </div>

        <nav className="sidebar__nav">
          {navGroups.map((group, index) => (
            <div key={index}>
              <p className="sidebar__group-title">{group.title}</p>
              <ul className="sidebar__list">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeId === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleItemClick(item)}
                        className={`sidebar__link ${active ? 'sidebar__link--active' : ''}`}
                      >
                        <Icon size={18} />
                        <span>{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="sidebar__footer">
          <button type="button" className="sidebar__logout" onClick={onLogout}>
            <LogOut size={18} />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
