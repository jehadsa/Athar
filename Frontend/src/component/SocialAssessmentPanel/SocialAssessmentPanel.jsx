// SocialAssessmentPanel.jsx
import React from 'react';
import './SocialAssessmentPanel.css';

const SocialAssessmentPanel = ({ criteria, overallScore, grade, priorityText, onUploadVisitReport }) => {
  return (
    <aside className="assessment-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 className="assessment-panel__title">أداة التقييم والبحث الاجتماعي</h3>
        <span style={{ fontSize: 10, color: '#64748b' }}>معيار استحقاق أثر</span>
      </div>

      {criteria.map((item) => {
        const pct = Math.min(100, Math.round((item.score / item.max) * 100));
        return (
          <div key={item.label} className="assessment-panel__metric">
            <div className="assessment-panel__metric-top">
              <span>{item.label}</span>
              <span>{item.score} / {item.max}</span>
            </div>
            <div className="assessment-panel__bar">
              <div className="assessment-panel__fill" style={{ width: `${pct}%` }} />
            </div>
            <p style={{ margin: 0, fontSize: 11, color: '#64748b' }}>{item.note}</p>
          </div>
        );
      })}

      <div className="assessment-panel__index">
        <div>
          <div style={{ fontSize: 11, color: '#64748b' }}>إجمالي مؤشر الاحتياج المعتمد</div>
          <div style={{ fontSize: 22, fontWeight: 800, color: '#0b4252' }}>{overallScore}%</div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#047857' }}>{priorityText}</div>
        </div>
        <div className="assessment-panel__grade">{grade}</div>
      </div>

      <button type="button" className="assessment-panel__btn" onClick={onUploadVisitReport}>
        رفع تقرير الزيارة الميدانية والمرفقات
      </button>
      <p style={{ margin: 0, fontSize: 10, color: '#94a3b8', textAlign: 'center' }}>
        يتم تشفير وتوثيق المستندات بختم رقمي مائي معتمد من سدايا (SDAIA).
      </p>
    </aside>
  );
};

export default SocialAssessmentPanel;
