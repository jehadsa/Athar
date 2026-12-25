// SmartVoucherCard.jsx
import React from 'react';
import { QrCode, Download, ShieldAlert } from 'lucide-react';
import './SmartVoucherCard.css';

const SmartVoucherCard = ({ authCode, patientName, coverageAmount, validUntil, onDownloadPdf }) => {
  return (
    <aside className="voucher-card">
      <div>
        <div className="voucher-card__header">
          <div>
            <h3 className="voucher-card__title">قسيمة العلاج الذكية</h3>
            <p className="voucher-card__sub">المعتمدة</p>
          </div>
          <span className="voucher-card__tag">مشفرة برمجياً</span>
        </div>

        <div className="voucher-card__body">
          <div className="voucher-card__qr-box">
            <div className="voucher-card__qr-frame">
              <QrCode size={102} color="#0b4252" />
            </div>
            <div style={{ fontSize: '11px', color: '#94a3b8' }}>رمز المصادقة الطبي المباشر</div>
            <div className="voucher-card__code">{authCode}</div>
            <div className="voucher-card__alert">
              <ShieldAlert size={14} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>تنبيه أمان: هذه القسيمة مخصصة لصرف التغطية مباشرة للمستشفى ولا تستبدل بأي نقد مالي تحت أي ظرف.</span>
            </div>
          </div>
        </div>
      </div>

      <div>
        <div className="voucher-card__meta">
          <div className="voucher-card__row">
            <span style={{ color: '#99f6e4' }}>المريض المشمول:</span>
            <strong>{patientName}</strong>
          </div>
          <div className="voucher-card__row">
            <span style={{ color: '#99f6e4' }}>سقف التغطية:</span>
            <strong>{coverageAmount}</strong>
          </div>
          <div className="voucher-card__row">
            <span style={{ color: '#99f6e4' }}>صلاحية القسيمة:</span>
            <strong>{validUntil}</strong>
          </div>
        </div>

        <div className="voucher-card__footer">
          <button type="button" className="voucher-card__btn" onClick={onDownloadPdf}>
            <Download size={18} />
            <span>تحميل القسيمة بصيغة PDF</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default SmartVoucherCard;
