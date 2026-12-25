// RequestsHistoryTable.jsx
import React from 'react';
import { Eye, FileText, Download } from 'lucide-react';
import './RequestsHistoryTable.css';

const RequestsHistoryTable = ({ requests, onFilter, onDownloadAll }) => {
  return (
    <section className="history-table">
      <div>
        <div className="history-table__header">
          <div>
            <h2 className="history-table__title">سجل الطلبات والتقارير الطبية السابقة</h2>
            <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#64748b' }}>
              أرشيف شامل لجميع الحالات والمطالبات العلاجية المسجلة باسم المستفيد وتابعيه.
            </p>
          </div>
          <button type="button" className="history-table__filter-btn" onClick={onFilter}>
            تصفية السجل
          </button>
        </div>

        <div className="history-table__wrapper">
          <table className="history-table__table">
            <thead>
              <tr>
                <th>رقم الطلب</th>
                <th>المستفيد</th>
                <th>التخصص</th>
                <th>التكلفة</th>
                <th>الحالة</th>
                <th style={{ textAlign: 'center' }}>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req.id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 700, color: '#0b4252' }}>{req.id}</td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{req.beneficiary}</div>
                    <div style={{ fontSize: '10px', color: '#94a3b8' }}>{req.relation}</div>
                  </td>
                  <td>{req.specialty}</td>
                  <td style={{ fontWeight: 700 }}>{req.cost}</td>
                  <td>
                    <span className={`history-table__status ${req.isActive ? 'history-table__status--active' : ''}`}>
                      {req.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <Eye size={15} style={{ marginLeft: 8, cursor: 'pointer' }} />
                    <FileText size={15} style={{ cursor: 'pointer' }} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="history-table__footer">
        <span style={{ color: '#94a3b8' }}>عرض {requests.length} من أصل {requests.length} طلبات مسجلة</span>
        <button type="button" className="history-table__download" onClick={onDownloadAll}>
          <Download size={14} /> تحميل السجل المالي الطبي الكامل
        </button>
      </div>
    </section>
  );
};

export default RequestsHistoryTable;
