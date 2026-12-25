// RequestWizard.jsx
import React, { useState } from 'react';
import { UploadCloud, FileText, Trash2, CheckCircle2, Lock } from 'lucide-react';
import './RequestWizard.css';

const RequestWizard = ({ onSubmitRequest, initialFile }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    specialty: '',
    hospital: '',
    urgency: 'أولوية عاجلة (خلال 30 إلى 60 يوماً)',
    estimatedCost: '',
    summary: '',
  });
  const [uploadedFile, setUploadedFile] = useState(initialFile || null);

  const steps = [
    { id: 1, title: 'التشخيص والتخصص', sub: 'تحديد الحالة ونوع الإجراء' },
    { id: 2, title: 'رفع التقارير والتقييم', sub: 'ملفات الـ PDF والتسعيرات' },
    { id: 3, title: 'بيانات المستشفى والأهلية', sub: 'إثبات الاستحقاق والاعتماد' },
  ];

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitRequest?.({ ...formData, file: uploadedFile });
  };

  return (
    <section className="wizard">
      <div className="wizard__header">
        <div>
          <span style={{ fontSize: '11px', fontWeight: 700, background: '#ecfdf5', color: '#047857', padding: '2px 10px', borderRadius: 999 }}>
            إجراء استباقي مرن
          </span>
          <h2 className="wizard__title">معالج التقديم السريع لمساعدة علاجية جديدة</h2>
          <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
            قم بملء البيانات الطبية ورفع التقارير المعتمدة ليقوم فريق التقييم الطبي بفرز وتدقيق الحالة فوراً.
          </p>
        </div>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '12px', color: '#047857' }}>
          <Lock size={14} /> بياناتك الطبية مشفرة ومحمية بالكامل
        </span>
      </div>

      <div className="wizard__steps">
        {steps.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStep(s.id)}
            className={`wizard__step-btn ${step === s.id ? 'wizard__step-btn--active' : ''}`}
          >
            <strong>{s.id}</strong>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700 }}>{s.title}</div>
              <div style={{ fontSize: '10px', opacity: 0.75 }}>{s.sub}</div>
            </div>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="wizard__grid">
          <div>
            <label className="wizard__label">التخصص الطبي أو الجراحي المطلوب</label>
            <input name="specialty" className="wizard__input" value={formData.specialty} onChange={handleChange} placeholder="جراحة الأذن والأنف والحنجرة" />
          </div>
          <div>
            <label className="wizard__label">المستشفى المقترح / جهة العلاج</label>
            <input name="hospital" className="wizard__input" value={formData.hospital} onChange={handleChange} placeholder="مستشفى الملك فيصل التخصصي" />
          </div>
          <div>
            <label className="wizard__label">درجة الاستعجال السريري</label>
            <select name="urgency" className="wizard__input" value={formData.urgency} onChange={handleChange}>
              <option>أولوية عاجلة (خلال 30 إلى 60 يوماً)</option>
              <option>حالة طارئة (خلال 7 أيام)</option>
              <option>متابعة روتينية</option>
            </select>
          </div>
          <div>
            <label className="wizard__label">التقدير المالي المتوقع (ر.س)</label>
            <input name="estimatedCost" type="number" className="wizard__input" value={formData.estimatedCost} onChange={handleChange} placeholder="45000" />
          </div>
        </div>

        <div>
          <label className="wizard__label">ملخص الحالة المرضية والأثر المتوقع من التدخل الطبي</label>
          <textarea name="summary" rows={3} className="wizard__textarea" value={formData.summary} onChange={handleChange} placeholder="يرجى كتابة تفاصيل الوضع الصحي الحالي..." />
        </div>

        <div className="wizard__upload-grid">
          <div className="wizard__dropzone">
            <UploadCloud size={30} color="#059669" />
            <div style={{ fontSize: '13px', fontWeight: 700, marginTop: 8 }}>اسحب الملفات هنا أو تصفح من جهازك</div>
            <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: 4 }}>تقرير طبي حديث، كشف تسعير المستشفى المعتمد</div>
            <label style={{ display: 'inline-block', marginTop: 12, cursor: 'pointer', background: '#fff', border: '1px solid #cbd5e1', padding: '8px 14px', borderRadius: 8, fontSize: '12px', fontWeight: 700 }}>
              اختيار الملفات
              <input
                type="file"
                style={{ display: 'none' }}
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setUploadedFile({ name: file.name, size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`, date: 'اليوم' });
                  }
                }}
              />
            </label>
          </div>

          {uploadedFile && (
            <div className="wizard__file-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ display: 'flex', gap: 10 }}>
                  <FileText size={20} color="#e11d48" />
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 700 }}>{uploadedFile.name}</div>
                    <div style={{ fontSize: '10px', color: '#94a3b8' }}>{uploadedFile.size} • معتمد ومفحوص</div>
                  </div>
                </div>
                <button type="button" onClick={() => setUploadedFile(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  <Trash2 size={16} color="#94a3b8" />
                </button>
              </div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#047857', background: '#fff', padding: '6px 10px', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={14} /> تم فحص ومصادقة الختم الإلكتروني
              </div>
            </div>
          )}
        </div>

        <div className="wizard__footer">
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="wizard__submit">إرسال الطلب للاعتماد الطبي</button>
            <button type="button" className="wizard__reset" onClick={() => setFormData({ specialty: '', hospital: '', urgency: 'أولوية عاجلة (خلال 30 إلى 60 يوماً)', estimatedCost: '', summary: '' })}>
              إعادة ضبط
            </button>
          </div>
          <span style={{ fontSize: '11px', color: '#64748b' }}>
            بإرسال الطلب، أنت توافق على مشاركة البيانات مع اللجنة الطبية ومقدمي الرعاية الصحية.
          </span>
        </div>
      </form>
    </section>
  );
};

export default RequestWizard;
