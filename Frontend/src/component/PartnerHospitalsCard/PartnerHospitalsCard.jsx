import React from 'react';
import { Hospital, ShieldCheck } from 'lucide-react';
import './PartnerHospitalsCard.css';

const PartnerHospitalsCard = ({
  hospitals = [],
  totalLabel = '5 مستشفيات',
  slaLabel = 'عرض اتفاقيات التسعير وتفويضات الصرف (SLA) ←',
  complianceTitle = 'الامتثال والحوكمة الوطنية الموحدة',
  complianceText = 'جميع التدقيقات خاضعة لرقابة المركز الوطني لتنمية القطاع غير الربحي والمعايير المحاسبية المعتمدة للزكاة والصدقات الطبية، ومحمية بأنظمة حماية البيانات الشخصية بالمملكة العربية السعودية.',
  onOpenSla,
}) => {
  return (
    <div className="partner-hospitals-stack">
      <section className="partner-hospitals">
        <div className="partner-hospitals__header">
          <h3 className="partner-hospitals__title">المستشفيات الشريكة المرتبطة</h3>
          <span className="partner-hospitals__count">{totalLabel}</span>
        </div>

        <div className="partner-hospitals__list">
          {hospitals.map((hospital) => (
            <div key={hospital.id} className="partner-hospitals__item">
              <span className="partner-hospitals__dot" />
              <div className="partner-hospitals__icon">
                <Hospital size={17} />
              </div>
              <div className="partner-hospitals__info">
                <div className="partner-hospitals__name">{hospital.name}</div>
                <div className="partner-hospitals__meta">{hospital.casesSummary}</div>
              </div>
            </div>
          ))}
        </div>

        <button type="button" className="partner-hospitals__link" onClick={onOpenSla}>
          {slaLabel}
        </button>
      </section>

      <section className="compliance-card">
        <div className="compliance-card__header">
          <ShieldCheck size={17} color="#059669" />
          <span>{complianceTitle}</span>
        </div>
        <p className="compliance-card__text">{complianceText}</p>
      </section>
    </div>
  );
};

export default PartnerHospitalsCard;
