import React, { useState } from 'react';
import {
  User, HeartHandshake, Building2, Users,
  ShieldCheck, Home, FileBarChart,
  Wallet, Activity, Ticket, Hourglass
} from 'lucide-react';

import Sidebar from '../../component/Sidebar/Sidebar';
import Navbar from '../../component/Navbar/Navbar';
import StatCard from '../../component/StatCard/StatCard';
import HospitalHeaderCard from '../../component/HospitalHeaderCard/HospitalHeaderCard';
import VoucherVerificationPanel from '../../component/VoucherVerificationPanel/VoucherVerificationPanel';
import ReferralsTable from '../../component/ReferralsTable/ReferralsTable';
import FinancialSettlementPanel from '../../component/FinancialSettlementPanel/FinancialSettlementPanel';
import MedicalReportUploadCard from '../../component/MedicalReportUploadCard/MedicalReportUploadCard';
import PartnershipStandardsBar from '../../component/PartnershipStandardsBar/PartnershipStandardsBar';
import './HospitalPortal.css';

const HospitalPortal = () => {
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

  const sampleVoucher = {
    code: 'ATHR-8820-KFSHRC',
    referralId: '#REQ-9214',
    validityText: 'قسيمة علاجية صالحة ومطابقة للتمويل 100%',
    patientName: 'ريان محمد الزهراني (6 سنوات)',
    procedure: 'زراعة قوقعة الأذن الإلكترونية',
    coverageAmount: '85,000 ر.س',
    consultant: 'د. فيصل الشمري',
    escrowAccount: 'ESCROW-ATHR-09',
    breakdown: [
      { label: 'الجهاز التعويضي', amount: '55,000 ر.س' },
      { label: 'غرفة العمليات والتخدير', amount: '18,000 ر.س' },
      { label: 'التنويم والعناية (3 أيام)', amount: '7,000 ر.س' },
      { label: 'التأهيل السمعي بعد الجراحة', amount: '5,000 ر.س' },
    ],
  };

  const referralTabs = [
    { id: 'all', label: 'كافة الإحالات (18)' },
    { id: 'scheduled', label: 'جراحات مجدولة (6)' },
    { id: 'dialysis', label: 'عناية وغسيل كلى (5)' },
    { id: 'rehab', label: 'تأهيل وأطراف (4)' },
    { id: 'ready', label: 'جاهز لإغلاق الملف (3)' },
  ];

  const referrals = [
    {
      id: '#ATH-9214',
      voucherCode: 'ATHR-8820-KFSHRC',
      category: 'scheduled',
      patientName: 'ريان محمد الزهراني',
      patientMeta: 'العمر: 6 سنوات | هوية: 110948****',
      procedure: 'زراعة قوقعة إلكترونية',
      specialty: 'أنف وأذن وحنجرة',
      doctor: 'د. فيصل الشمري',
      department: 'مبنى الجراحة التخصصية 2',
      coverage: '85,000 ر.س',
      coverageNote: 'محجوزة بالكامل',
      statusLabel: 'مجدول للجراحة (غداً 07:00)',
      statusTone: 'teal',
      actionLabel: 'إدارة المسار',
    },
    {
      id: '#ATH-9188',
      voucherCode: 'ATHR-7741-KFSHRC',
      category: 'scheduled',
      patientName: 'سارة عبدالله الغامدي',
      patientMeta: 'العمر: 34 سنة | هوية: 104473****',
      procedure: 'استئصال ورم نخاعي حميد',
      specialty: 'جراحة المخ والأعصاب',
      doctor: 'بروفيسور طارق القحطاني',
      department: 'جناح الأعصاب المتقدم',
      coverage: '140,000 ر.س',
      coverageNote: 'محجوزة بالكامل',
      statusLabel: 'قيد الاستشفاء بعد العملية',
      statusTone: 'amber',
      actionLabel: 'رفع تقرير الخروج',
    },
    {
      id: '#ATH-8992',
      voucherCode: 'ATHR-6102-KFSHRC',
      category: 'ready',
      patientName: 'خالد عبدالرحمن العتيبي',
      patientMeta: 'العمر: 51 سنة | هوية: 101982****',
      procedure: 'تصحيح تشوه صمام أبهري',
      specialty: 'مركز جراحة القلب',
      doctor: 'د. ماجد السليمان',
      department: 'برج القلب والباحثين',
      coverage: '115,000 ر.س',
      coverageNote: 'محجوزة بالكامل',
      statusLabel: 'تم التعافي - جاهز للتسوية',
      statusTone: 'slate',
      actionLabel: 'عرض أمر الصرف',
      actionTone: 'teal',
    },
    {
      id: '#ATH-8730',
      voucherCode: 'ATHR-5510-KFSHRC',
      category: 'dialysis',
      patientName: 'فاطمة ناصر الدوسري',
      patientMeta: 'العمر: 42 سنة | هوية: 108849****',
      procedure: 'جلسات غسيل كلوي وتأهيل (6 أشهر)',
      specialty: 'وحدة أمراض الكلى',
      doctor: 'د. ريم الشهري',
      department: 'مركز الكلى التخصصي',
      coverage: '48,000 ر.س',
      coverageNote: 'صرف تدريجي شهري',
      statusLabel: 'قيد الجلسات الدورية (الجلسة 14/24)',
      statusTone: 'teal',
      actionLabel: 'سجل الجلسات',
    },
  ];

  const claims = [
    {
      id: 1,
      tone: 'teal',
      title: 'تسوية المطالبة #CLM-2024-811',
      status: 'تم الصرف لحساب المنشأة',
      description: 'المريض: خالد العتيبي | عملية صمام القلب ورعاية مركزة | مرجع البنك المركزي: SARIE-88401923',
      amount: '115,000 ر.س',
      note: 'إشعار التحويل البنكي',
      hasDownload: true,
    },
    {
      id: 2,
      tone: 'amber',
      title: 'تسوية المطالبة #CLM-2024-825',
      status: 'معتمد مالياً - أمر صرف مجدول',
      description: 'المريضة: سارة الغامدي | استئصال ورم نخاعي | موعد الإيداع: الخميس، 12 ظهراً',
      amount: '140,000 ر.س',
      note: 'بانتظار دورة الصرف الأسبوعية',
    },
    {
      id: 3,
      tone: 'slate',
      title: 'مطالبة قيد التدقيق #CLM-2024-839',
      status: 'مطابقة التقارير الطبية مع الفواتير',
      description: 'المريض: بدر الشمري | زراعة مفصل صناعي | تم التدقيق السريري، بانتظار توقيع المحاسب',
      amount: '52,500 ر.س',
      note: 'اكتمال المطابقة 90%',
    },
  ];

  return (
    <div dir="rtl" className="hospital-page">
      <Sidebar
        brandName="أثر"
        statusTitle="الحساب المعتمد"
        statusSubtitle="الشريك الطبي والمستشفيات"
        navGroups={navGroups}
        activeId="hospital"
        onLogout={() => console.log('تسجيل الخروج')}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="hospital-page__main">
        <Navbar
          systemStatus="نظام التحقق المالي والسريري نشط"
          searchPlaceholder="بحث في الملفات والطلبات..."
          notificationCount={2}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="hospital-page__content">
          <HospitalHeaderCard
            name="مستشفى الملك فيصل التخصصي ومركز الأبحاث"
            categoryBadge="شريك طبي معتمد (فئة أ)"
            city="الرياض"
            facilityCode="KFSHRC-MED-9921"
            syncText="الربط السحابي مع مركز المعلومات الوطني نشط ومحدث"
            noticeText="نظام الحجز المالي المسبق: يتم إيداع مخصصات الحالات في محفظة الضمان فور اكتمال التبرع الشرعي وقبل دخول المريض لغرفة العمليات."
            lastSettlement="آخر تسوية مالية مصرفية: اليوم، 08:30 ص"
            onScanVoucher={() => document.getElementById('voucher-section')?.scrollIntoView({ behavior: 'smooth' })}
            onCreateClaim={() => console.log('إصدار مطالبة مالية')}
            onWeeklyReport={() => console.log('تقرير الاعتماد الأسبوعي')}
          />

          <section className="hospital-page__stats">
            <StatCard
              title="إجمالي المطالبات المصروفة"
              value="1,420,000 ر.س"
              subtitle="+18% هذا الربع • حساب مصرفي مباشر"
              icon={Wallet}
              tone="sky"
            />
            <StatCard
              title="الحالات وقيد التدخل السريري"
              value="18 مريضاً نشطاً"
              subtitle="6 جراحات هذا الأسبوع • أجنحة الرعاية"
              icon={Activity}
              tone="teal"
            />
            <StatCard
              title="قسائم العلاج المفحوصة"
              value="142 قسيمة ذكية"
              subtitle="دقة تحقق 100% • موثقة تشفيرياً"
              icon={Ticket}
              tone="sky"
            />
            <StatCard
              title="مطالبات قيد التحويل المباشر"
              value="265,000 ر.س"
              subtitle="صرف خلال 48 ساعة • ضمان أثر"
              icon={Hourglass}
              tone="amber"
            />
          </section>

          <div id="voucher-section">
            <VoucherVerificationPanel
              voucher={sampleVoucher}
              onVerifyCode={(c) => console.log('فحص القسيمة:', c)}
              onActivateCamera={() => console.log('تفعيل الكاميرا')}
              onConfirmArrival={(v) => console.log('تأكيد استقبال:', v.patientName)}
            />
          </div>

          <ReferralsTable
            tabs={referralTabs}
            referrals={referrals}
            onRowAction={(row) => console.log('إجراء على الإحالة:', row.id)}
          />

          <section className="hospital-page__bottom-grid">
            <FinancialSettlementPanel
              iban="SABB 1000 0001 **** **** 9010"
              claims={claims}
              onViewArchive={() => console.log('أرشيف التسويات')}
            />
            <MedicalReportUploadCard
              patients={[
                'ريان محمد الزهراني (#ATH-9214)',
                'سارة عبدالله الغامدي (#ATH-9188)',
                'خالد عبدالرحمن العتيبي (#ATH-8992)',
              ]}
              onSubmitReport={(patient) => console.log('رفع تقرير للمريض:', patient)}
            />
          </section>

          <PartnershipStandardsBar />
        </main>
      </div>
    </div>
  );
};

export default HospitalPortal;
