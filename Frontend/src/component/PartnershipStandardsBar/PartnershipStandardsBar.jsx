import React from 'react';
import { ShieldCheck, CheckCircle2, Lock, Landmark } from 'lucide-react';
import './PartnershipStandardsBar.css';

const PartnershipStandardsBar = ({
  title = 'معايير الشراكة الطبية لمنصة أثر',
  description = 'تخضع جميع العمليات لتدقيق سريري مزدوج بالتعاون مع المركز السعودي لاعتماد المنشآت الصحية (CBAHI)',
}) => {
  return (
    <section className="standards-bar">
      <div className="standards-bar__right">
        <div className="standards-bar__icon">
          <ShieldCheck size={20} />
        </div>
        <div>
          <h3 className="standards-bar__title">{title}</h3>
          <p className="standards-bar__desc">{description}</p>
        </div>
      </div>

      <div className="standards-bar__pills">
        <span className="standards-pill">
          <CheckCircle2 size={14} color="#0d9488" />
          معايير سباهي (CBAHI) معتمدة
        </span>
        <span className="standards-pill">
          <Lock size={14} color="#0d9488" />
          تشفير مطابق لـ HIPAA
        </span>
        <span className="standards-pill">
          <Landmark size={14} color="#0d9488" />
          حساب ضمان وقفي مصرفي
        </span>
      </div>
    </section>
  );
};

export default PartnershipStandardsBar;
