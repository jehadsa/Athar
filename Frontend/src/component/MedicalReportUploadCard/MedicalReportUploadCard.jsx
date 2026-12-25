import React, { useState } from 'react';
import { CloudUpload, FileText, Send } from 'lucide-react';
import './MedicalReportUploadCard.css';

const MedicalReportUploadCard = ({
  patients = [],
  uploadedFileName = 'Discharge_Summary_Rayyan.pdf',
  uploadPercent = 100,
  onSubmitReport,
}) => {
  const [selectedPatient, setSelectedPatient] = useState(patients[0] || '');

  return (
    <section className="report-upload">
      <div>
        <h2 className="report-upload__title">
          <CloudUpload size={19} color="#0d9488" />
          رفع التقارير الطبية وإغلاق الملف
        </h2>
        <p className="report-upload__subtitle">
          رفع ملخص الخروج الجراحي وفواتير المستشفى المعتمدة لإطلاق الصرف المالي الفوري لحسابكم
        </p>
      </div>

      <div>
        <label className="report-upload__label">اختر المريض أو رقم الإحالة:</label>
        <select
          className="report-upload__select"
          value={selectedPatient}
          onChange={(e) => setSelectedPatient(e.target.value)}
        >
          {patients.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div className="report-upload__dropzone">
        <div className="report-upload__icon">
          <FileText size={20} />
        </div>
        <div className="report-upload__drop-title">اسحب ملفات التقرير الطبي أو تصفح</div>
        <div className="report-upload__drop-hint">صيغ مدعومة: PDF, DICOM, JPG حتى 50MB</div>
        <span className="report-upload__tag">ملخص الجراحة + فواتير الخدمات السريرية</span>
      </div>

      <div className="report-upload__file">
        <div className="report-upload__file-row">
          <span>{uploadedFileName}</span>
          <span style={{ color: '#0d9488' }}>{uploadPercent}%</span>
        </div>
        <div className="report-upload__progress">
          <div className="report-upload__progress-fill" style={{ width: `${uploadPercent}%` }} />
        </div>
      </div>

      <button
        type="button"
        className="report-upload__submit"
        onClick={() => onSubmitReport?.(selectedPatient)}
      >
        <Send size={15} />
        إرسال وتفعيل التحويل الفوري
      </button>

      <p className="report-upload__footer-note">
        يتم إشعار المتبرعين بشفاء المريض تلقائياً فور الاعتماد
      </p>
    </section>
  );
};

export default MedicalReportUploadCard;
