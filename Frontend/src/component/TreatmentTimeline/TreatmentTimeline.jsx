// TreatmentTimeline.jsx
import React from 'react';
import { Check, FileCheck2, MessageCircle } from 'lucide-react';
import './TreatmentTimeline.css';

const TreatmentTimeline = ({ requestCode, priorityLabel, title, steps, onContactSpecialist }) => {
  return (
    <section className="timeline">
      <div>
        <div className="timeline__header">
          <div>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#b45309', background: '#fffbeb', padding: '2px 8px', borderRadius: 999 }}>
              الطلب الجاري {requestCode}
            </span>
            <span style={{ fontSize: '11px', color: '#64748b', marginRight: 8 }}>{priorityLabel}</span>
            <h2 className="timeline__title">{title}</h2>
          </div>
          <span style={{ fontSize: '12px', fontWeight: 600, background: '#ecfdf5', color: '#047857', padding: '4px 12px', borderRadius: 999 }}>
            ضمان التدفق المالي المباشر
          </span>
        </div>

        <div className="timeline__list">
          {steps.map((step) => {
            const isCompleted = step.status === 'completed';
            const isActive = step.status === 'active';
            return (
              <div key={step.number} className="timeline__item">
                <div className={`timeline__bullet timeline__bullet--${step.status}`}>
                  {isCompleted ? <Check size={15} /> : isActive ? <FileCheck2 size={15} /> : step.number}
                </div>
                <div className={`timeline__card ${isActive ? 'timeline__card--active' : ''}`}>
                  <div className="timeline__card-top">
                    <h3 className="timeline__step-title">
                      {step.title}
                      {step.badge && (
                        <span style={{ marginRight: 8, fontSize: '10px', padding: '2px 8px', borderRadius: 999, background: isActive ? '#0b4252' : '#d1fae5', color: isActive ? '#fff' : '#065f46' }}>
                          {step.badge}
                        </span>
                      )}
                    </h3>
                    {step.date && <span style={{ fontSize: '11px', color: '#94a3b8' }}>{step.date}</span>}
                  </div>
                  <p className="timeline__desc">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="timeline__footer">
        <span style={{ color: '#475569' }}>هل لديك استفسار عن مواعيد الجراحة أو التحويل؟</span>
        <button type="button" className="timeline__contact-btn" onClick={onContactSpecialist}>
          <MessageCircle size={14} />
          <span>مراسلة الأخصائي المكلف</span>
        </button>
      </div>
    </section>
  );
};

export default TreatmentTimeline;
