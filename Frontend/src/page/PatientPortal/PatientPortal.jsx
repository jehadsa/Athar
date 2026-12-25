import React, { useState } from 'react';
import {
  User, HeartHandshake, Building2, Users,
  ShieldCheck, Home, FileBarChart, CheckCircle2, Wallet, Hospital, Stethoscope
} from 'lucide-react';

import Sidebar from '../../component/Sidebar/Sidebar';
import Navbar from '../../component/Navbar/Navbar';
import HeroBanner from '../../component/HeroBanner/HeroBanner';
import StatCard from '../../component/StatCard/StatCard';
import SmartVoucherCard from '../../component/SmartVoucherCard/SmartVoucherCard';
import TreatmentTimeline from '../../component/TreatmentTimeline/TreatmentTimeline';
import RequestWizard from '../../component/RequestWizard/RequestWizard';
import RequestsHistoryTable from '../../component/RequestsHistoryTable/RequestsHistoryTable';
import ChatWidget from '../../component/ChatWidget/ChatWidget';

import './PatientPortal.css';

const PatientPortal = () => {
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

  const timelineSteps = [
    { number: 1, status: 'completed', title: 'الخطوة 1: تقديم الطلب والبيانات الأولية', date: '12 أكتوبر 2024', description: 'تم رفع التقارير السمعية والبيانات الديموغرافية للطفل وتأكيد الهوية عبر النفاذ الوطني.' },
    { number: 2, status: 'completed', title: 'الخطوة 2: التدقيق الطبي والبحث الاجتماعي', date: '18 أكتوبر 2024', description: 'اعتمدت اللجنة الطبية المستقلة معايير الأهلية وتأكد الباحث الاجتماعي من استحقاق الدعم الإنساني الكامل.' },
    { number: 3, status: 'completed', title: 'الخطوة 3: طرح الحالة للتمويل وتغطية التكلفة', badge: 'مكتمل 100% (85,000 ر.س)', description: 'تمت التغطية بالكامل عبر منصة أثر بمشاركة متبرعي الخير وشركاء الأثر الطبي المعتمدين.' },
    { number: 4, status: 'active', title: 'الخطوة 4: إصدار أمر العلاج والتحويل للمستشفى', badge: 'المرحلة النشطة الآن', description: 'تم إصدار أمر الشراء الطبي وتوجيهه لقسم العمليات والمالية بمستشفى الملك فيصل التخصصي، لا يتطلب أي دفعات مالية من المستفيد.' },
    { number: 5, status: 'pending', title: 'الخطوة 5: التدخل الجراحي والشفاء', date: 'مجدول: 28 نوفمبر 2024', description: 'تنويم المريض وإجراء عملية زراعة الجهاز الداخلي تحت إشراف د. فيصل الشمري.' },
    { number: 6, status: 'pending', title: 'الخطوة 6: جلسات التأهيل السمعي والبرمجة', date: 'لمدة 6 أشهر لاحقة', description: 'تشغيل المعالج الخارجي، و12 جلسة نطق وتخاطب مغطاة تكاليفها بالكامل ضمن الموازنة المعتمدة.' },
  ];

  const historyRequests = [
    { id: '#REQ-9214', beneficiary: 'ريان الزهراني', relation: 'ابن المستفيد', specialty: 'زراعة قوقعة الأذن', cost: '85,000 ر.س', status: 'أمر علاج نشط', isActive: true },
    { id: '#REQ-8102', beneficiary: 'فاطمة الزهراني', relation: 'الزوجة', specialty: 'جراحة عيون وشبكية', cost: '14,200 ر.س', status: 'مكتمل ومنتهي', isActive: false },
    { id: '#REQ-7450', beneficiary: 'محمد الزهراني', relation: 'المستفيد الأساسي', specialty: 'أدوية أمراض مزمنة', cost: '4,800 ر.س', status: 'مكتمل ومنتهي', isActive: false },
  ];

  const initialMessages = [
    { id: 1, sender: 'specialist', text: 'السلام عليكم أخي محمد، تم بحمد الله اعتماد كشف التكاليف الإضافي للأدوية ما بعد الجراحة وجاري إضافتها رسمياً لأمر العلاج.', time: '10:24 ص' },
    { id: 2, sender: 'user', text: 'وعليكم السلام ورحمة الله، شكراً جزيلاً لجهودكم المخلصة. تم اليوم رفع تقرير فحص الأذن الوسطى والتخطيط السمعي الأخير عبر البوابة.', time: '11:05 ص • تمت القراءة' },
  ];

  return (
    <div dir="rtl" className="portal-layout">
      <Sidebar
        brandName="أثر"
        statusTitle="الحساب النشط"
        statusSubtitle="مفعل ومعتمد طبياً"
        navGroups={navGroups}
        activeId="patient"
        onLogout={() => console.log('تسجيل الخروج')}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="portal-main-wrapper">
        <Navbar
          systemStatus="نظام التحقق المالي والسريري نشط"
          searchPlaceholder="بحث في الملفات والطلبات..."
          notificationCount={2}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="portal-content">
          <HeroBanner
            name="محمد أحمد الزهراني"
            badgeText="مستفيد معتمد - أهلية علاجية نشطة"
            nationalId="1082****"
            medicalFileId="#MED-4091"
            location="الرياض، المملكة العربية السعودية"
            onNewRequest={() => document.getElementById('wizard-section')?.scrollIntoView({ behavior: 'smooth' })}
          />

          <section className="portal-stats-grid">
            <StatCard
              title="حالة الطلب الحالي"
              value="مكتمل التمويل بنجاح"
              subtitle="بانتظار جدولة موعد العملية بالمستشفى"
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              title="المبلغ المعتمد طبياً"
              value="85,000 ر.س"
              badge="مغطى بنسبة 100%"
              subtitle="عبر 412 متبرع"
              icon={Wallet}
              tone="amber"
            />
            <StatCard
              title="المستشفى المعالج"
              value="مستشفى الملك فيصل"
              subtitle="مركز الأبحاث - المقر الرئيسي بالرياض"
              icon={Hospital}
              tone="sky"
            />
            <StatCard
              title="الاستشاري الجراحي المشرف"
              value="د. فيصل الشمري"
              subtitle="استشاري جراحة الأذن وزراعة القوقعة الدقيقة"
              icon={Stethoscope}
              tone="teal"
            />
          </section>

          <section className="portal-split-grid">
            <TreatmentTimeline
              requestCode="#REQ-9214"
              priorityLabel="فئة ذات أولوية سريرية"
              title="مسار التدخل: زراعة قوقعة إلكترونية متطورة للطفل ريان (4 سنوات)"
              steps={timelineSteps}
            />
            <SmartVoucherCard
              authCode="ATHR-8820-KFSHRC"
              patientName="ريان محمد الزهراني"
              coverageAmount="85,000 ر.س"
              validUntil="صالحة حتى 31 يناير 2025"
            />
          </section>

          <div id="wizard-section">
            <RequestWizard
              initialFile={{
                name: 'Medical_Report_KFSH_2024.pdf',
                size: '1.8 MB',
                date: '24 نوفمبر 2024',
              }}
              onSubmitRequest={(data) => console.log('الطلب المرسل:', data)}
            />
          </div>

          <section className="portal-split-grid">
            <RequestsHistoryTable requests={historyRequests} />
            <ChatWidget
              specialistName="سارة العتيبي"
              specialistRole="أخصائية الرعاية والتمكين الاجتماعي (جمعية رعاية)"
              initialMessages={initialMessages}
            />
          </section>
        </main>
      </div>
    </div>
  );
};

export default PatientPortal;
