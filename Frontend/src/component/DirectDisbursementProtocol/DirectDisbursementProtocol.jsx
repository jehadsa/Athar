import React from 'react';
import { Lock, ShieldCheck, FileCheck2, Landmark, BadgeCheck } from 'lucide-react';
import './DirectDisbursementProtocol.css';

const stepIcons = [ShieldCheck, FileCheck2, Landmark];

const DirectDisbursementProtocol = ({
  policyLabel = 'سياسة الصفر النقدي (Zero-Cash Policy)',
  steps = [],
  settlementNote,
  onViewBond,
}) => {
  return (
    <section className="disbursement-card">
      <div className="disbursement-card__top">
        <div className="disbursement-card__heading">
          <div className="disbursement-card__icon">
            <BadgeCheck size={20} />
          </div>
          <div>
            <h3 className="disbursement-card__title">بروتوكول الصرف المباشر والحوكمة المالية</h3>
            <p className="disbursement-card__subtitle">
              التحويل المالي المباشر لمزودي الخدمة الصحية دون أي وسيط نقدي للمريض
            </p>
          </div>
        </div>

        <span className="disbursement-card__policy">
          <Lock size={13} />
          {policyLabel}
        </span>
      </div>

      <div className="disbursement-card__steps">
        {steps.map((step, index) => {
          const Icon = stepIcons[index % stepIcons.length];
          return (
            <article key={step.title} className="disbursement-step">
              <div className="disbursement-step__head">
                <Icon size={16} color="#0d9488" />
                <span>{step.title}</span>
              </div>
              <p className="disbursement-step__desc">{step.description}</p>
            </article>
          );
        })}
      </div>

      {settlementNote && (
        <div className="disbursement-settlement">
          <div className="disbursement-settlement__text">
            <strong>أحدث تسوية مؤكدة:</strong> {settlementNote}
          </div>
          <button type="button" className="disbursement-settlement__btn" onClick={onViewBond}>
            عرض السند
          </button>
        </div>
      )}
    </section>
  );
};

export default DirectDisbursementProtocol;
