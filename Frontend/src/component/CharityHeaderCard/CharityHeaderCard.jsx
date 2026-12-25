// CharityHeaderCard.jsx
import React from 'react';
import { Building, ShieldCheck, RefreshCw, CloudCheck } from 'lucide-react';
import './CharityHeaderCard.css';

const CharityHeaderCard = ({
  name,
  badgeText,
  licenseNo,
  region,
  syncStatus,
  lastSync,
  onAddCase,
  onExportReport,
  onUrgentRecommendation,
}) => {
  return (
    <section className="charity-hero">
      <div className="charity-hero__top">
        <div className="charity-hero__info">
          <div className="charity-hero__logo">
            <Building size={26} />
          </div>
          <div>
            <h1 className="charity-hero__title">{name}</h1>
            <span className="charity-hero__badge">
              <ShieldCheck size={13} />
              {badgeText}
            </span>
            <div className="charity-hero__meta">
              <span>ترخيص المركز الوطني للقطاع غير الربحي: <strong>{licenseNo}</strong></span>
              <span><CloudCheck size={13} /> سجل موثق بالربط السحابي الحكومي الموحد</span>
              <span>المنطقة: {region}</span>
            </div>
          </div>
        </div>

        <div className="charity-hero__actions">
          <button type="button" className="charity-hero__btn-gold" onClick={onAddCase}>
            + إضافة ملف حالة علاجية جديدة
          </button>
          <button type="button" className="charity-hero__btn-light" onClick={onExportReport}>
            تحميل كشف دراسة الحالات
          </button>
          <button type="button" className="charity-hero__btn-dark" onClick={onUrgentRecommendation}>
            توصية دعم عاجلة
          </button>
        </div>
      </div>

      <div className="charity-hero__sync">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <RefreshCw size={15} color="#059669" />
          <strong style={{ color: '#0b4252' }}>{syncStatus}</strong>
          <span style={{ color: '#64748b' }}>
            الربط الإلكتروني المباشر مع وزارة الموارد البشرية والضمان الاجتماعي المطور والمركز الطبي الوطني قيد العمل اللحظي.
          </span>
        </div>
        <span style={{ color: '#64748b', fontSize: 11 }}>{lastSync}</span>
      </div>
    </section>
  );
};

export default CharityHeaderCard;
