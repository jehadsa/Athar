import React, { useState } from 'react';
import {
  User, HeartHandshake, Building2, Users,
  ShieldCheck, Home, FileBarChart,
  UserCheck, Wallet, Hourglass, Scale
} from 'lucide-react';

import Sidebar from '../../component/Sidebar/Sidebar';
import Navbar from '../../component/Navbar/Navbar';
import StatCard from '../../component/StatCard/StatCard';
import CharityHeaderCard from '../../component/CharityHeaderCard/CharityHeaderCard';
import CaseTriageBoard from '../../component/CaseTriageBoard/CaseTriageBoard';
import SocialAssessmentPanel from '../../component/SocialAssessmentPanel/SocialAssessmentPanel';
import DirectDisbursementProtocol from '../../component/DirectDisbursementProtocol/DirectDisbursementProtocol';
import PartnerHospitalsCard from '../../component/PartnerHospitalsCard/PartnerHospitalsCard';
import './CharityPortal.css';

const CharityPortal = ({ activePortal = 'charity', onChangePortal }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navGroups = [
    {
      title: 'التنقل السريع بين البوابات',
      items: [
        { id: 'patient', label: 'بوابة المريض', icon: User, path: '/patient' },
        { id: 'donor', label: 'بوابة المتبرع', icon: HeartHandshake, path: '/patient' },
        { id: 'hospital', label: 'الشريك الطبي والمستشفيات', icon: Building2, path: '/hospital' },
        { id: 'charity', label: 'بوابة الجمعيات الشريكة', icon: Users, path: '/charity' },
        { id: 'admin', label: 'لوحة الإشراف العليا', icon: ShieldCheck, path: '/charity' },
      ],
    },
    {
      title: 'العامة والأدوات',
      items: [
        { id: 'home', label: 'الرئيسية العامة', icon: Home, path: '/patient' },
        { id: 'reports', label: 'تقارير الأثر والتدقيق', icon: FileBarChart, path: '/charity' },
      ],
    },
  ];

  const triageTabs = [
    { id: 'all', label: 'كافة الحالات الواردة (26)' },
    { id: 'urgent', label: 'عاجلة وتدخل فوري (7)' },
    { id: 'pending_docs', label: 'قيد الاستيفاء المستندي (11)' },
    { id: 'ready', label: 'معتمدة وجاهزة للطرح' },
  ];

  const triageCases = [
    {
      id: 1,
      category: 'urgent',
      patientName: 'الطفل عبدالملك الدوسري (7 سنوات)',
      badge: 'حالة حرجة',
      procedure: 'عملية زراعة نخاع عظم وتثبيط مناعي',
      amount: '160,000 ر.س',
      fileNo: 'ATH-SOC-4819',
      socialInfo: 'دخل الأسرة الشهري: 2,800 ر.س (مستفيد ضمان مطور)',
      auditStatus: 'بانتظار التقرير الطبي الثاني',
      progressLabel: 'مستوى الجاهزية',
      progress: 70,
    },
    {
      id: 2,
      category: 'ready',
      patientName: 'المسنة مريم العتيبي (68 سنة)',
      badge: 'جاهزة للطرح',
      procedure: 'تغيير مفصل ركبة ومستلزمات حركية تأهيلية',
      amount: '42,000 ر.س',
      fileNo: 'ATH-SOC-4790',
      socialInfo: 'غير قادرة على الكسب - مستشفى الملك سعود الطبي',
      auditStatus: 'مكتملة الأهلية 100%',
      progressLabel: 'المطابقة الشرعية والطبية',
      progress: 100,
    },
  ];

  const assessmentCriteria = [
    { label: 'الدخل والالتزامات الأسرية', score: 38, max: 40, note: 'معدل الفرد أقل من 900 ر.س شهرياً بعد احتساب الإيجار الأساسي.' },
    { label: 'الوضع السكني والبيئي', score: 22, max: 25, note: 'سكن مستأجر قديم بحاجة إلى دعم بيئي موازٍ.' },
    { label: 'الاستحقاق الشرعي (مصرف الزكاة)', score: 20, max: 20, note: 'مستوفي كامل لشروط الفقراء والمساكين قطعي الثبوت.' },
    { label: 'تطابق التقارير السريرية الحكومية', score: 15, max: 15, note: 'تقرير من مستشفى تخصصي لم يمضِ عليه 60 يوماً.' },
  ];

  const disbursementSteps = [
    {
      title: '1. التدقيق الاجتماعي',
      description: 'اعتماد استحقاق الأسرة عبر زيارة باحث الجمعية وربط بيانات الضمان.',
    },
    {
      title: '2. تسعير المستشفى المعتمد',
      description: 'استلام عرض تكلفة سريرية مدقق بخصومات المنظمات غير الربحية.',
    },
    {
      title: '3. تحويل الدفعة للعمليات',
      description: 'تحويل المبلغ آلياً لحساب المستشفى مباشرة بمجرد اكتمال الطرح.',
    },
  ];

  const partnerHospitals = [
    { id: 1, name: 'مستشفى الملك فيصل التخصصي', casesSummary: '12 حالة تحت العلاج' },
    { id: 2, name: 'مدينة الملك فهد الطبية', casesSummary: '8 حالات تحت التدخل الجراحي' },
    { id: 3, name: 'مدينة الأمير سلطان الإنسانية', casesSummary: '5 برامج تأهيل حركي وعصبي' },
  ];

  return (
    <div dir="rtl" className="charity-page">
      <Sidebar
        brandName="أثر"
        statusTitle="الحساب المعتمد"
        statusSubtitle="الشريك الطبي والمستشفيات"
        navGroups={navGroups}
        activeId={activePortal}
        onSelect={onChangePortal}
        onLogout={() => console.log('تسجيل الخروج')}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="charity-page__main">
        <Navbar
          systemStatus="نظام التحقق المالي والسريري نشط"
          searchPlaceholder="بحث في الملفات والطلبات..."
          notificationCount={3}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="charity-page__content">
          <CharityHeaderCard
            name="جمعية رعاية للتكافل والتأهيل الطبي - الرياض"
            badgeText="شريك تنفيذي معتمد"
            licenseNo="#1420"
            region="الرياض الكبرى"
            syncStatus="حالة الربط نشطة ومباشرة"
            lastSync="آخر مزامنة تدقيقية: منذ 4 دقائق"
            onAddCase={() => console.log('إضافة ملف حالة')}
          />

          <section className="charity-page__stats">
            <StatCard title="إجمالي الحالات المعتمدة" value="384 حالة طبية" subtitle="مكتملة التدقيق والبحث الاجتماعي" icon={UserCheck} tone="emerald" />
            <StatCard title="المبالغ المحولة لمسارات العلاج" value="4,890,000 ر.س" subtitle="تحويل مباشر للمستشفيات عبر منصة أثر" icon={Wallet} tone="amber" />
            <StatCard title="قيد البحث الميداني والتدقيق" value="26 ملفاً نشطاً" subtitle="متوسط وقت التدقيق الإجمالي: 18 ساعة" icon={Hourglass} tone="sky" />
            <StatCard title="نسبة الشفافية وتطابق المعايير" value="99.4%" subtitle="مطابقة تامة لمعايير أثر وحوكمة وفار" icon={Scale} tone="teal" />
          </section>

          <section className="charity-page__grid">
            <div className="charity-page__col">
              <CaseTriageBoard
                tabs={triageTabs}
                cases={triageCases}
                onApproveCase={(c) => console.log('اعتماد الحالة:', c.fileNo)}
              />
              <DirectDisbursementProtocol
                steps={disbursementSteps}
                settlementNote="تم إصدار أمر صرف علاجي مباشر لمدينة الملك عبدالعزيز الطبية (الحرس الوطني) بمبلغ 78,000 ر.س لعلاج المريض سعيد الغامدي."
                onViewBond={() => console.log('عرض السند')}
              />
            </div>

            <div className="charity-page__col">
              <SocialAssessmentPanel
                criteria={assessmentCriteria}
                overallScore={95}
                grade="A+"
                priorityText="استحقاق أولوية قصوى"
                onUploadVisitReport={() => console.log('رفع تقرير الزيارة')}
              />
              <PartnerHospitalsCard
                hospitals={partnerHospitals}
                onOpenSla={() => console.log('فتح اتفاقيات SLA')}
              />
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default CharityPortal;
