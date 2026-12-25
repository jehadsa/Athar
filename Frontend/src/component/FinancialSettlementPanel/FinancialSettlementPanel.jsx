import React from 'react';
import { Landmark, CheckCheck, Clock, ClipboardCheck, Download } from 'lucide-react';
import './FinancialSettlementPanel.css';

const iconMap = {
  teal: CheckCheck,
  amber: Clock,
  slate: ClipboardCheck,
};

const FinancialSettlementPanel = ({ iban, claims = [], onViewArchive }) => {
  return (
    <section className="settlement-panel">
      <div className="settlement-panel__header">
        <div>
          <h2 className="settlement-panel__title">
            <Landmark size={19} color="#0b4252" />
            نظام التسوية والمطالبات المالية المباشرة (دون وسيط)
          </h2>
          <p className="settlement-panel__subtitle">
            تحويل مالي مصرفي مباشر من حساب منصة أثر الوقفية إلى الحساب البنكي الرسمي للمستشفى
          </p>
        </div>
        <span className="settlement-panel__iban">آيبان معتمد: {iban}</span>
      </div>

      <div className="settlement-list">
        {claims.map((claim) => {
          const Icon = iconMap[claim.tone] || ClipboardCheck;
          return (
            <article key={claim.id} className="settlement-item">
              <div className="settlement-item__right">
                <div className={`settlement-item__icon settlement-item__icon--${claim.tone}`}>
                  <Icon size={18} />
                </div>
                <div>
                  <div className="settlement-item__title-row">
                    <span className="settlement-item__title">{claim.title}</span>
                    <span className={`settlement-item__badge settlement-item__badge--${claim.tone}`}>
                      {claim.status}
                    </span>
                  </div>
                  <p className="settlement-item__desc">{claim.description}</p>
                </div>
              </div>

              <div className="settlement-item__left">
                <div className="settlement-item__amount">{claim.amount}</div>
                <div className="settlement-item__note">
                  {claim.hasDownload && <Download size={11} style={{ marginLeft: 4, verticalAlign: 'middle' }} />}
                  {claim.note}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="settlement-panel__footer">
        <span>جميع المعاملات المالية تتبع ضوابط هيئة الأوقاف والبنك المركزي السعودي (ساما).</span>
        <button type="button" className="settlement-panel__archive-btn" onClick={onViewArchive}>
          أرشيف التسويات السابقة (124 تسوية) ←
        </button>
      </div>
    </section>
  );
};

export default FinancialSettlementPanel;
