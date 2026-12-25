import React, { useState } from 'react';
import {
  ShieldCheck, Lock, QrCode, Camera, History, Check, ClipboardCheck, Info
} from 'lucide-react';
import './VoucherVerificationPanel.css';

const VoucherVerificationPanel = ({
  initialCode = 'ATHR-8820-KFSHRC',
  voucher,
  onVerifyCode,
  onActivateCamera,
  onConfirmArrival,
}) => {
  const [code, setCode] = useState(initialCode);

  const handleSubmit = (e) => {
    e.preventDefault();
    onVerifyCode?.(code);
  };

  return (
    <section className="voucher-panel">
      <div className="voucher-panel__header">
        <div>
          <h2 className="voucher-panel__title">
            <ShieldCheck size={20} color="#0d9488" />
            قسم التحقق السريري ومسح قسائم العلاج الذكية
          </h2>
          <p className="voucher-panel__subtitle">
            التحقق اللحظي المشفر من أهلية التغطية المالية وربط المريض بالغرفة الجراحية المعتمدة فور وصوله للمستشفى
          </p>
        </div>
        <span className="voucher-panel__enc">
          <Lock size={13} />
          مشفر بموجب نظام أثر لربط المانح بالمستشفى
        </span>
      </div>

      <div className="voucher-panel__grid">
        <div className="voucher-scanner">
          <label className="voucher-scanner__label">إدخال رمز القسيمة الطبية أو هوية المريض:</label>
          <form className="voucher-scanner__input-row" onSubmit={handleSubmit}>
            <input
              type="text"
              className="voucher-scanner__input"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <button type="submit" className="voucher-scanner__btn">
              فحص
            </button>
          </form>

          <div className="voucher-scanner__qr-box">
            <div className="voucher-scanner__qr-frame">
              <QrCode size={62} />
              <span className="voucher-scanner__qr-line" />
            </div>
            <p className="voucher-scanner__hint">وجّه كاميرا الجهاز اللوحي نحو الباركود الطبي للمريض</p>
          </div>

          <div className="voucher-scanner__actions">
            <button type="button" className="voucher-scanner__cam-btn" onClick={onActivateCamera}>
              <Camera size={16} />
              تفعيل الكاميرا المباشرة
            </button>
            <button type="button" className="voucher-scanner__history-btn" title="سجل المسح">
              <History size={16} />
            </button>
          </div>
        </div>

        <div className="voucher-result">
          <div className="voucher-result__top">
            <div className="voucher-result__patient">
              <div className="voucher-result__check">
                <Check size={18} strokeWidth={3} />
              </div>
              <div>
                <div className="voucher-result__valid">{voucher.validityText}</div>
                <h3 className="voucher-result__name">{voucher.patientName}</h3>
              </div>
            </div>
            <div className="voucher-result__code">
              <span className="voucher-result__pill">{voucher.code}</span>
              <div className="voucher-result__ref">طلب إحالة: {voucher.referralId}</div>
            </div>
          </div>

          <div className="voucher-result__info-grid">
            <div className="voucher-info-box">
              <div className="voucher-info-box__label">التدخل الجراحي المصرح</div>
              <div className="voucher-info-box__value">{voucher.procedure}</div>
            </div>
            <div className="voucher-info-box">
              <div className="voucher-info-box__label">سقف التغطية المضمون</div>
              <div className="voucher-info-box__value voucher-info-box__value--teal">
                {voucher.coverageAmount}
              </div>
            </div>
            <div className="voucher-info-box">
              <div className="voucher-info-box__label">الاستشاري الجراح المعتمد</div>
              <div className="voucher-info-box__value">{voucher.consultant}</div>
            </div>
          </div>

          <div className="voucher-breakdown">
            <div className="voucher-breakdown__head">
              <span>تفاصيل التغطية المعتمدة فوراً من محفظة أثر الوقفية:</span>
              <span className="voucher-breakdown__escrow">حساب الحجز: {voucher.escrowAccount}</span>
            </div>
            <div className="voucher-breakdown__grid">
              {voucher.breakdown.map((item) => (
                <div key={item.label} className="voucher-breakdown__item">
                  <div className="voucher-breakdown__name">{item.label}</div>
                  <div className="voucher-breakdown__amount">{item.amount}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="voucher-result__footer">
            <div className="voucher-result__note">
              <Info size={16} color="#0d9488" style={{ flexShrink: 0 }} />
              <span>تأكيد الاستقبال يفعل مسار السرير الطبي ويبلغ المانحين ببدء العلاج</span>
            </div>
            <button
              type="button"
              className="voucher-result__confirm-btn"
              onClick={() => onConfirmArrival?.(voucher)}
            >
              <ClipboardCheck size={18} />
              تأكيد استقبال المريض وبدء الإجراء
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VoucherVerificationPanel;
