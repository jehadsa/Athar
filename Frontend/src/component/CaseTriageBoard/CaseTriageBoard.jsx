// CaseTriageBoard.jsx
import React, { useState } from 'react';
import './CaseTriageBoard.css';

const CaseTriageBoard = ({ tabs, cases, onApproveCase, onInspectCase }) => {
  const [activeTab, setActiveTab] = useState(tabs[0]?.id || 'all');

  const filteredCases =
    activeTab === 'all' ? cases : cases.filter((item) => item.category === activeTab);

  return (
    <section className="triage-board">
      <div className="triage-board__header">
        <div>
          <h2 className="triage-board__title">منظومة فرز وتدقيق الحالات الاجتماعية والطبية</h2>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: '#64748b' }}>
            التحقق الآلي: الأهلية الاجتماعية، الكفاءة السريرية، وأمر الدفع المالي المشروط
          </p>
        </div>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#047857' }}>● تحديث تلقائي</span>
      </div>

      <div className="triage-board__tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`triage-board__tab ${activeTab === tab.id ? 'triage-board__tab--active' : ''}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="triage-board__list">
        {filteredCases.map((item) => (
          <article key={item.id} className="case-card">
            <div className="case-card__top">
              <div>
                <h3 className="case-card__name">
                  {item.patientName}
                  {item.badge && <span className="case-card__tag">{item.badge}</span>}
                </h3>
                <div style={{ fontSize: 12, color: '#0d9488', marginTop: 2 }}>{item.procedure}</div>
              </div>
              <div className="case-card__amount">{item.amount}</div>
            </div>

            <div className="case-card__grid">
              <div>
                <div style={{ color: '#94a3b8', fontSize: 10 }}>رقم الملف</div>
                <strong>{item.fileNo}</strong>
              </div>
              <div>
                <div style={{ color: '#94a3b8', fontSize: 10 }}>البيانات الاجتماعية</div>
                <strong>{item.socialInfo}</strong>
              </div>
              <div>
                <div style={{ color: '#94a3b8', fontSize: 10 }}>حالة التدقيق</div>
                <strong>{item.auditStatus}</strong>
              </div>
            </div>

            <div className="case-card__progress-row">
              <span style={{ color: '#64748b' }}>{item.progressLabel}:</span>
              <div className="case-card__bar">
                <div className="case-card__fill" style={{ width: `${item.progress}%` }} />
              </div>
              <span>{item.progress}%</span>
            </div>

            <div className="case-card__actions">
              <button type="button" className="case-card__btn-secondary" onClick={() => onInspectCase?.(item)}>
                فحص دراسة الحالة
              </button>
              <button type="button" className="case-card__btn-primary" onClick={() => onApproveCase?.(item)}>
                ✓ اعتماد ونشر في المنصة
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default CaseTriageBoard;
