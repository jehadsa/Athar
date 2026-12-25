import React from 'react';
import {
  Plus, ShieldCheck, QrCode, PlusCircle, FileText, Building2, RefreshCw
} from 'lucide-react';
import './HospitalHeaderCard.css';

const HospitalHeaderCard = ({
  name,
  categoryBadge,
  city,
  facilityCode,
  syncText,
  noticeText,
  lastSettlement,
  onScanVoucher,
  onCreateClaim,
  onWeeklyReport,
}) => {
  return (
    <section className="hospital-header">
      <div className="hospital-header__top">
        <div className="hospital-header__identity">
          <div className="hospital-header__logo">
            <Plus size={28} strokeWidth={3} />
            <span className="hospital-header__verified-dot">
              <ShieldCheck size={12} />
            </span>
          </div>

          <div>
            <h1 className="hospital-header__title">{name}</h1>
            <div className="hospital-header__badges">
              <span className="hospital-header__badge hospital-header__badge--teal">
                {categoryBadge}
              </span>
              <span className="hospital-header__badge hospital-header__badge--slate">
                {city}
              </span>
            </div>
            <div className="hospital-header__meta">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Building2 size={14} />
                كود المنشأة: <strong>{facilityCode}</strong>
              </span>
            </div>
            <div className="hospital-header__sync">
              <span className="hospital-header__sync-dot" />
              <span>{syncText}</span>
            </div>
          </div>
        </div>

        <div className="hospital-header__actions">
          <button type="button" className="hospital-btn hospital-btn--gold" onClick={onScanVoucher}>
            <QrCode size={16} />
            مسح قسيمة علاج ذكية
          </button>
          <div className="hospital-header__btn-row">
            <button type="button" className="hospital-btn hospital-btn--dark" onClick={onCreateClaim}>
              <PlusCircle size={15} />
              إصدار مطالبة مالية
            </button>
            <button type="button" className="hospital-btn hospital-btn--soft" onClick={onWeeklyReport}>
              <FileText size={15} />
              تقرير الاعتماد الأسبوعي
            </button>
          </div>
        </div>
      </div>

      <div className="hospital-header__notice">
        <div className="hospital-header__notice-text">
          <ShieldCheck size={16} color="#0d9488" />
          <span>{noticeText}</span>
        </div>
        <span className="hospital-header__settlement">
          <RefreshCw size={12} style={{ verticalAlign: 'middle', marginLeft: 4 }} />
          {lastSettlement}
        </span>
      </div>
    </section>
  );
};

export default HospitalHeaderCard;
