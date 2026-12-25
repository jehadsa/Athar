// HeroBanner.jsx
import React from 'react';
import { Smile, PlusCircle, QrCode, MapPin, Hash, ShieldCheck } from 'lucide-react';
import './HeroBanner.css';

const HeroBanner = ({ name, badgeText, nationalId, medicalFileId, location, onNewRequest, onShowVoucher }) => {
  return (
    <section className="hero-banner">
      <div className="hero-banner__profile">
        <div className="hero-banner__avatar">
          <Smile size={30} />
        </div>
        <div>
          <h1 className="hero-banner__title">مرحباً، {name}</h1>
          <span className="hero-banner__badge">
            <ShieldCheck size={13} />
            {badgeText}
          </span>
          <div className="hero-banner__meta">
            <span>الهوية الوطنية: <strong>{nationalId}</strong></span>
            <span><Hash size={12} /> الملف الطبي الموحد: <strong>{medicalFileId}</strong></span>
            <span><MapPin size={12} /> {location}</span>
          </div>
        </div>
      </div>

      <div className="hero-banner__actions">
        <button type="button" className="hero-banner__btn-primary" onClick={onNewRequest}>
          <PlusCircle size={18} />
          <span>طلب مساعدة علاجية جديدة</span>
        </button>
        <button type="button" className="hero-banner__btn-secondary" onClick={onShowVoucher}>
          <QrCode size={18} />
          <span>عرض قسيمة العلاج الذكية</span>
        </button>
      </div>
    </section>
  );
};

export default HeroBanner;
