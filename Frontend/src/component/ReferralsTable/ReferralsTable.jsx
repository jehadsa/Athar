import React, { useState } from 'react';
import './ReferralsTable.css';

const ReferralsTable = ({ tabs = [], referrals = [], onRowAction }) => {
  const [activeTab, setActiveTab] = useState(tabs[0]?.id || 'all');

  const filtered =
    activeTab === 'all'
      ? referrals
      : referrals.filter((row) => row.category === activeTab);

  return (
    <section className="referrals-card">
      <div className="referrals-card__top">
        <div>
          <h2 className="referrals-card__title">جدول الإحالات الطبية والمسار السريري النشط</h2>
          <p className="referrals-card__subtitle">
            متابعة مباشرة لمسارات المرضى من لحظة استلام القسيمة وحتى إجراء الجراحة والتعافي
          </p>
        </div>

        <div className="referrals-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`referrals-tab ${activeTab === tab.id ? 'referrals-tab--active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="referrals-table-wrap">
        <table className="referrals-table">
          <thead>
            <tr>
              <th>رقم الإحالة / القسيمة</th>
              <th>المريض وبيانات الهوية</th>
              <th>التدخل الطبي والتخصص</th>
              <th>الاستشاري / القسم</th>
              <th>سقف التغطية المضمون</th>
              <th>الحالة السريرية</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.id}>
                <td>
                  <div className="ref-code">{row.id}</div>
                  <div className="ref-voucher">{row.voucherCode}</div>
                </td>
                <td>
                  <div className="ref-patient">{row.patientName}</div>
                  <div className="ref-meta">{row.patientMeta}</div>
                </td>
                <td>
                  <span className="ref-procedure">{row.procedure}</span>
                  <div className="ref-meta">{row.specialty}</div>
                </td>
                <td>
                  <div className="ref-patient">{row.doctor}</div>
                  <div className="ref-meta">{row.department}</div>
                </td>
                <td>
                  <div className="ref-coverage">{row.coverage}</div>
                  <div className="ref-coverage-note">{row.coverageNote}</div>
                </td>
                <td>
                  <span className={`ref-status ref-status--${row.statusTone}`}>
                    {row.statusLabel}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className={`ref-action ${row.actionTone === 'teal' ? 'ref-action--teal' : ''}`}
                    onClick={() => onRowAction?.(row)}
                  >
                    {row.actionLabel}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default ReferralsTable;
