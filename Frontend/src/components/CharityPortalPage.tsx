import {AnimatePresence, motion} from 'motion/react';
import {FormEvent, useMemo, useRef, useState} from 'react';
import {ATHAR_LOGO_URL, SYRIAN_GOVERNORATES} from '../data/atharData';
import {LanguageToggle, useLanguage} from '../i18n/LanguageContext';
import {AppIcon} from './AppIcon';
import type {AuthenticatedUser} from './LoginPage';

type CharityNavSection =
  | 'overview'
  | 'queue'
  | 'disbursement'
  | 'assessment'
  | 'hospitals'
  | 'governance';

type CaseVerificationStatus =
  | 'pending_visit'
  | 'in_field'
  | 'pending_medical'
  | 'approved';

interface SocialCaseRecord {
  id: string;
  code: string;
  title: string;
  hospital: string;
  urgency: 'حرج جداً' | 'عاجل' | 'متوسط' | 'مكتمل التمويل' | 'قيد التحقق' | 'بانتظار الطبي' | 'بانتظار الزيارة';
  urgencyTone: 'error' | 'teal' | 'blue';
  socialStatus: string;
  socialSub: string;
  location: string;
  submittedDate: string;
  estimatedCost: number;
  progress: number;
  status: CaseVerificationStatus;
  statusLabel: string;
  researcher: string;
  icon: string;
  notes: string;
}

interface ResearcherMember {
  id: string;
  name: string;
  area: string;
  activeCases: number;
  verifiedCount: number;
  phone: string;
}

interface CharityPortalPageProps {
  currentUser: AuthenticatedUser | null;
  onOpenSupport: () => void;
  onBackToHome: () => void;
  onLogout: () => void;
}

const INITIAL_SOCIAL_CASES: SocialCaseRecord[] = [
  {
    id: 'sc-1',
    code: 'ATH-9410',
    title: 'عملية قسطرة قلبية وتبديل صمام عاجل',
    hospital: 'مركز جراحة القلب الجامعي - دمشق',
    urgency: 'حرج جداً',
    urgencyTone: 'error',
    socialStatus: 'بانتظار الزيارة الميدانية',
    socialSub: 'أب لـ 4 أطفال — معيل وحيد',
    location: 'ريف دمشق • قدسيا',
    submittedDate: '2026/12/22',
    estimatedCost: 24500000,
    progress: 70,
    status: 'pending_visit',
    statusLabel: 'بانتظار الزيارة',
    researcher: 'أ. سامر الحسن',
    icon: 'cardiology',
    notes: 'تم استلام التقارير القلبية المبدئية، وبانتظار إتمام الزيارة المنزلية لتثبيت درجة الاستحقاق.',
  },
  {
    id: 'sc-2',
    code: 'ATH-9384',
    title: 'زراعة قوقعة أذن إلكترونية لطفلة',
    hospital: 'مشفى المواساة الجامعي - دمشق',
    urgency: 'قيد التحقق',
    urgencyTone: 'teal',
    socialStatus: 'مؤهلة مبدئياً للدعم',
    socialSub: 'تقرير الدخل مطابق',
    location: 'حمص • الوعر',
    submittedDate: '2026/12/19',
    estimatedCost: 85000000,
    progress: 100,
    status: 'in_field',
    statusLabel: 'تقييم مكتمل',
    researcher: 'أ. ريم العبدالله',
    icon: 'hearing',
    notes: 'أُنجز البحث الاجتماعي بنسبة استحقاق عالية، والملف جاهز لإصدار موافقة اللجنة المشتركة.',
  },
  {
    id: 'sc-3',
    code: 'ATH-9342',
    title: 'جلسات غسيل كلى وتركيب قسطرة وريدية',
    hospital: 'مشفى حلب الجامعي - حلب',
    urgency: 'بانتظار الطبي',
    urgencyTone: 'blue',
    socialStatus: 'معتمد اجتماعياً',
    socialSub: 'مراجعة طبيب الكلية',
    location: 'حلب • الحمدانية',
    submittedDate: '2026/12/15',
    estimatedCost: 14200000,
    progress: 52,
    status: 'pending_medical',
    statusLabel: 'بانتظار التقرير الطبي',
    researcher: 'أ. عمر الدسوقي',
    icon: 'water_drop',
    notes: 'استُوفى البحث الاجتماعي والمستندات الأسرية، وبانتظار توقيع الفاتورة المبدئية من المشفى.',
  },
  {
    id: 'sc-4',
    code: 'ATH-9298',
    title: 'جراحة تثبيت فقرات واستئصال غضروف',
    hospital: 'مشفى تشرين الجامعي - اللاذقية',
    urgency: 'مكتمل التمويل',
    urgencyTone: 'teal',
    socialStatus: 'معتمد ومحوّل للمشفى',
    socialSub: 'صرف مباشر 0% نقدي',
    location: 'اللاذقية • الزراعة',
    submittedDate: '2026/12/08',
    estimatedCost: 31000000,
    progress: 80,
    status: 'approved',
    statusLabel: 'معتمد ومحوّل',
    researcher: 'أ. ليلى منصور',
    icon: 'healing',
    notes: 'تم تحويل الدفعة الأولى مباشرة إلى حساب مشفى تشرين الجامعي وتأكيد موعد العملية.',
  },
];

const HOSPITAL_PARTNERS = [
  {
    name: 'مشفى المواساة الجامعي - دمشق',
    desc: 'جراحة القلب والأذن • 12 حالة',
    status: 'نشط',
  },
  {
    name: 'مشفى حلب الجامعي - حلب',
    desc: 'غسيل الكلى والعظام • 9 حالات',
    status: 'نشط',
  },
  {
    name: 'مشفى تشرين الجامعي - اللاذقية',
    desc: 'الأعصاب والأورام • 6 حالات',
    status: 'نشط',
  },
];

const INITIAL_RESEARCHERS: ResearcherMember[] = [
  {
    id: 'rs-1',
    name: 'أ. سامر الحسن',
    area: 'دمشق وريفها',
    activeCases: 6,
    verifiedCount: 42,
    phone: '0932145890',
  },
  {
    id: 'rs-2',
    name: 'أ. ريم العبدالله',
    area: 'حمص وحماة',
    activeCases: 5,
    verifiedCount: 38,
    phone: '0944812034',
  },
  {
    id: 'rs-3',
    name: 'أ. عمر الدسوقي',
    area: 'حلب وإدلب',
    activeCases: 4,
    verifiedCount: 29,
    phone: '0956102938',
  },
];

export function CharityPortalPage({
  currentUser,
  onOpenSupport,
  onBackToHome,
  onLogout,
}: CharityPortalPageProps) {
  const {dir} = useLanguage();
  const [activeNav, setActiveNav] = useState<CharityNavSection>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | CaseVerificationStatus>('all');
  const [cases, setCases] = useState<SocialCaseRecord[]>(INITIAL_SOCIAL_CASES);
  const [selectedCase, setSelectedCase] = useState<SocialCaseRecord | null>(null);
  const [showNewCaseModal, setShowNewCaseModal] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // New Case Form
  const [newTitle, setNewTitle] = useState('');
  const [newHospital, setNewHospital] = useState('مشفى المواساة الجامعي - دمشق');
  const [newCity, setNewCity] = useState('دمشق');
  const [newCost, setNewCost] = useState('');
  const [newSocialNote, setNewSocialNote] = useState('');
  const [newCaseError, setNewCaseError] = useState('');

  // Field Assessment Interactive Rubric Points (total max = 100)
  const [incomePts, setIncomePts] = useState(38); // max 40
  const [housingPts, setHousingPts] = useState(22); // max 25
  const [zakatPts, setZakatPts] = useState(20); // max 20
  const [clinicalPts, setClinicalPts] = useState(15); // max 15

  const [toast, setToast] = useState('');
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 3500);
  };

  const charityName = currentUser?.name || 'جمعية العطاء الطبي الخيرية - دمشق';
  const charityCode = currentUser?.identifier || 'ATH-CHR-1420-SY';
  const charityCity = currentUser?.city || 'دمشق';

  const totalScore = useMemo(() => {
    return incomePts + housingPts + zakatPts + clinicalPts;
  }, [incomePts, housingPts, zakatPts, clinicalPts]);

  const gradeLabel = useMemo(() => {
    if (totalScore >= 90) return 'A+';
    if (totalScore >= 80) return 'A';
    if (totalScore >= 70) return 'B+';
    if (totalScore >= 60) return 'B';
    return 'C';
  }, [totalScore]);

  const counts = useMemo(() => {
    return {
      all: cases.length,
      pending_visit: cases.filter((c) => c.status === 'pending_visit').length,
      in_field: cases.filter((c) => c.status === 'in_field').length,
      pending_medical: cases.filter((c) => c.status === 'pending_medical').length,
      approved: cases.filter((c) => c.status === 'approved').length,
    };
  }, [cases]);

  const filteredCases = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return cases.filter((c) => {
      if (filterTab !== 'all' && c.status !== filterTab) return false;
      if (!q) return true;
      return `${c.code} ${c.title} ${c.hospital} ${c.location} ${c.researcher} ${c.socialStatus}`
        .toLowerCase()
        .includes(q);
    });
  }, [cases, filterTab, searchTerm]);

  const scrollToSection = (sectionId: string, navKey: CharityNavSection) => {
    setActiveNav(navKey);
    setMobileSidebarOpen(false);
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  const handleApproveCase = (item: SocialCaseRecord) => {
    setCases((prev) =>
      prev.map((c) =>
        c.id === item.id
          ? {
              ...c,
              status: 'approved',
              urgency: 'مكتمل التمويل',
              urgencyTone: 'teal',
              statusLabel: 'معتمد ومحوّل',
              socialStatus: 'معتمد اجتماعياً ومحوّل',
              progress: 100,
            }
          : c,
      ),
    );
    showToast(`تم اعتماد البحث الاجتماعي للحالة ${item.code} وإحالتها للصرف المباشر`);
  };

  const handleCreateCase = (e: FormEvent) => {
    e.preventDefault();
    setNewCaseError('');
    if (!newTitle.trim()) {
      setNewCaseError('يرجى إدخال عنوان الحالة أو الإجراء الطبي المطلوب.');
      return;
    }
    const numericCost = Number(newCost.replace(/[^\d]/g, ''));
    if (!numericCost || numericCost <= 0) {
      setNewCaseError('يرجى إدخال تكلفة تقديرية صحيحة بالليرة السورية.');
      return;
    }
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '/');
    const codeNum = Math.floor(9500 + Math.random() * 490);
    const created: SocialCaseRecord = {
      id: `sc-${Date.now()}`,
      code: `ATH-${codeNum}`,
      title: newTitle.trim(),
      hospital: newHospital,
      urgency: 'بانتظار الزيارة',
      urgencyTone: 'blue',
      socialStatus: 'بانتظار الزيارة الميدانية',
      socialSub: newSocialNote.trim() || 'ملف جديد قيد التقييم',
      location: `${newCity} • مركز المدينة`,
      submittedDate: today,
      estimatedCost: numericCost,
      progress: 25,
      status: 'pending_visit',
      statusLabel: 'بانتظار الزيارة',
      researcher: 'أ. سامر الحسن',
      icon: 'medical_services',
      notes: newSocialNote.trim() || 'تم رفع الملف من بوابة الجمعية الشريكة وبانتظار زيارة الباحث الميداني.',
    };
    setCases((prev) => [created, ...prev]);
    setShowNewCaseModal(false);
    setNewTitle('');
    setNewCost('');
    setNewSocialNote('');
    setFilterTab('all');
    showToast(`تم رفع الحالة الجديدة (${created.code}) بنجاح ضمن قائمة التحقق`);
  };

  const handleExportReport = () => {
    showToast('تم تجهيز تقرير الأثر الشهري الموثق بصيغة PDF بنجاح');
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between py-4 px-2">
      <div className="space-y-4">
        {/* Brand Row */}
        <div className="flex items-center justify-between gap-2 px-2">
          <div className="flex items-center gap-2">
            <img
              src={ATHAR_LOGO_URL}
              alt="شعار منصة أثر"
              className="h-8 w-auto object-contain shrink-0"
            />
            <span className="font-headline-sm text-[20px] font-bold text-[#003D60] leading-none">
              أثر
            </span>
          </div>
          <span className="px-2 py-0.5 rounded bg-[#94F2F7] text-[#002021] text-[10px] font-semibold whitespace-nowrap">
            شريك ميداني
          </span>
        </div>

        {/* Active Charity Profile */}
        <div className="px-2">
          <div className="bg-[#F0F3FF] rounded-xl p-2.5 flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-[#003D60] text-white flex items-center justify-center shrink-0">
              <AppIcon name="handshake" size={18} />
            </div>
            <div className="min-w-0 flex-1 text-right">
              <p className="text-[13px] font-bold text-[#111C2D] truncate">{charityName}</p>
              <p className="text-[11px] font-semibold text-[#00696D] truncate">
                شريك اجتماعي معتمد
              </p>
            </div>
          </div>
        </div>

        {/* Nav List */}
        <nav className="space-y-4 px-1" aria-label="تنقل بوابة الجمعية">
          <div className="space-y-1">
            <p className="px-2 text-[11px] font-semibold text-[#72787F]">القائمة الرئيسية</p>
            {(
              [
                {key: 'overview', target: 'chr-overview', label: 'لوحة التحكم', icon: 'dashboard'},
                {key: 'queue', target: 'chr-queue', label: 'طلبات البحث الاجتماعي', icon: 'fact_check'},
                {key: 'disbursement', target: 'chr-disbursement', label: 'سياسة الصرف المباشر', icon: 'account_balance'},
                {key: 'assessment', target: 'chr-assessment', label: 'أداة التقييم الميداني', icon: 'speed'},
                {key: 'hospitals', target: 'chr-hospitals', label: 'الشراكة مع المستشفيات', icon: 'local_hospital'},
              ] as Array<{key: CharityNavSection; target: string; label: string; icon: string}>
            ).map((item) => {
              const isActive = activeNav === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => scrollToSection(item.target, item.key)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13.5px] transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#20547A] text-white font-semibold'
                      : 'text-[#41474E] hover:bg-[#F0F3FF] hover:text-[#003D60]'
                  }`}
                >
                  <AppIcon
                    name={item.icon}
                    size={16}
                    className={isActive ? 'text-[#94F2F7]' : 'text-[#00696D]'}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-1 pt-2 border-t border-[#E7EEFF]">
            <p className="px-2 text-[11px] font-semibold text-[#72787F]">الحوكمة والرقابة</p>
            <button
              type="button"
              onClick={() => scrollToSection('chr-governance', 'governance')}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13.5px] text-[#41474E] hover:bg-[#F0F3FF] hover:text-[#003D60] transition-colors cursor-pointer"
            >
              <AppIcon name="verified_user" size={16} className="text-[#003D60]" />
              <span>سجل الاعتماد والرقابة</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileSidebarOpen(false);
                onOpenSupport();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13.5px] text-[#41474E] hover:bg-[#F0F3FF] hover:text-[#003D60] transition-colors cursor-pointer"
            >
              <AppIcon name="support_agent" size={16} className="text-[#003D60]" />
              <span>الدعم والمساعدة</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileSidebarOpen(false);
                onBackToHome();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13.5px] text-[#003D60] hover:bg-[#DEE8FF] transition-colors font-semibold cursor-pointer"
            >
              <AppIcon name="home" size={16} />
              <span>العودة للرئيسية</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Logout */}
      <div className="px-2 pt-3 border-t border-[#E7EEFF]">
        <button
          type="button"
          onClick={onLogout}
          className="w-full h-9 rounded-xl bg-[#E7EEFF] hover:bg-[#FFDAD6] text-[#BA1A1A] text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <AppIcon name="logout" size={14} />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  return (
    <div dir={dir} className="min-h-screen bg-[#F9F9FF] text-[#111C2D] font-body-md">
      {/* Desktop Fixed Right Sidebar */}
      <aside className="hidden lg:block fixed right-0 top-0 bottom-0 w-72 bg-white shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-30 border-l border-[#E7EEFF]">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            className="fixed inset-0 z-50 lg:hidden bg-[#001d32]/40 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
          >
            <motion.aside
              initial={{x: '100%'}}
              animate={{x: 0}}
              exit={{x: '100%'}}
              transition={{type: 'spring', stiffness: 300, damping: 32}}
              className="w-72 max-w-[85vw] h-full bg-white shadow-2xl mr-0 ml-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {renderSidebarContent()}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="lg:pr-72 min-h-screen flex flex-col">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 h-16 bg-white/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="فتح القائمة"
              className="lg:hidden w-9 h-9 rounded-xl bg-[#F0F3FF] text-[#003D60] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <AppIcon name="menu" size={20} />
            </button>

            <div className="hidden sm:flex items-center bg-[#F0F3FF] rounded-xl px-3 h-9 w-full max-w-[260px]">
              <AppIcon name="search" size={15} className="text-[#72787F] ml-2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ابحث عن حالة أو باحث أو مشفى..."
                className="w-full bg-transparent text-[12px] text-[#111C2D] placeholder:text-[#9CA3AF] focus:outline-none"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="text-[#72787F] hover:text-[#003D60] cursor-pointer"
                >
                  <AppIcon name="close" size={14} />
                </button>
              )}
            </div>

            <div className="hidden md:flex items-center gap-2 bg-[#E7EEFF] rounded-xl px-3 h-9 max-w-[260px]">
              <AppIcon name="handshake" size={15} className="text-[#003D60] shrink-0" />
              <span className="text-[12.5px] font-semibold text-[#111C2D] truncate">
                {charityName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle compact />
            <div className="hidden sm:inline-flex items-center gap-1.5 bg-[#94F2F7] text-[#002021] rounded-full px-3 py-1 text-[11px] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#00696D] animate-pulse" />
              <span>الربط الحي مع لجنة التدقيق نشط</span>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifications((p) => !p)}
                aria-label="الإشعارات"
                className="relative w-9 h-9 rounded-full hover:bg-[#F0F3FF] text-[#41474E] flex items-center justify-center transition-colors cursor-pointer"
              >
                <AppIcon name="notifications" size={18} />
                <span className="w-2 h-2 rounded-full bg-[#BA1A1A] absolute top-1.5 right-1.5" />
              </button>
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{opacity: 0, y: 8, scale: 0.96}}
                    animate={{opacity: 1, y: 0, scale: 1}}
                    exit={{opacity: 0, y: 8, scale: 0.96}}
                    className="absolute left-0 top-11 w-72 bg-white rounded-2xl shadow-xl border border-[#E7EEFF] p-3 space-y-2 z-40"
                  >
                    <div className="flex items-center justify-between px-1 pb-1 border-b border-[#F0F3FF]">
                      <span className="text-[12.5px] font-bold text-[#003D60]">التنبيهات الحديثة</span>
                      <button
                        type="button"
                        onClick={() => setShowNotifications(false)}
                        className="text-[11px] text-[#72787F] hover:text-[#003D60] cursor-pointer"
                      >
                        إغلاق
                      </button>
                    </div>
                    <div className="p-2 rounded-xl bg-[#F0F3FF] text-[11.5px] text-[#111C2D]">
                      <strong className="block text-[#00696D]">تسوية بنكية مؤكدة</strong>
                      تم تحويل دفعة الحالة ATH-9298 مباشرة إلى مشفى تشرين الجامعي.
                    </div>
                    <div className="p-2 rounded-xl bg-[#F9F9FF] text-[11.5px] text-[#41474E]">
                      <strong className="block text-[#003D60]">زيارة ميدانية مطلوبة</strong>
                      الحالة ATH-9410 (قدسيا) بانتظار تثبيت استمارة البحث الاجتماعي.
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="w-9 h-9 rounded-full bg-[#003D60] text-white flex items-center justify-center shrink-0">
              <AppIcon name="person" size={16} />
            </div>
          </div>
        </header>

        {/* Scrollable Dashboard Content */}
        <main className="p-4 sm:p-6 space-y-6 max-w-[1280px] w-full mx-auto">
          {/* 1. Top Organization Header & Live Linkage Notice */}
          <section
            id="chr-overview"
            className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-16 h-16 rounded-2xl bg-[#20547A] shadow-sm flex items-center justify-center shrink-0">
                  <AppIcon name="handshake" size={30} className="text-[#99C8F4]" />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-headline-sm text-[20px] sm:text-[24px] font-bold text-[#003D60] leading-tight">
                      {charityName}
                    </h1>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#94F2F7] text-[#002021] text-[11px] font-semibold">
                      <AppIcon name="verified" size={13} />
                      <span>شريك اجتماعي معتمد</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#41474E]">
                    <span>
                      رمز الاعتماد: <strong dir="ltr" className="font-numeral-md text-[#111C2D]">{charityCode}</strong>
                    </span>
                    <span className="hidden sm:inline w-1.5 h-1.5 rounded-full bg-[#C1C7CF]" />
                    <span className="inline-flex items-center gap-1 text-[#00696D] font-semibold">
                      <AppIcon name="check_circle" size={13} />
                      <span>مفوّضة بالتحقق الميداني المعتمد</span>
                    </span>
                    <span className="hidden sm:inline w-1.5 h-1.5 rounded-full bg-[#C1C7CF]" />
                    <span>{charityCity} — سوريا</span>
                  </div>
                </div>
              </div>

              {/* Quick Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowNewCaseModal(true)}
                  className="h-9.5 px-4 rounded-xl bg-[#00696D] hover:bg-[#005559] text-white text-[13px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <AppIcon name="add_circle" size={15} />
                  <span>رفع حالة جديدة</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowTeamModal(true)}
                  className="h-9.5 px-4 rounded-xl bg-[#E7EEFF] hover:bg-[#DEE8FF] text-[#003D60] text-[13px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <AppIcon name="groups" size={16} />
                  <span>إدارة فريق الباحثين</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportReport}
                  className="h-9.5 px-4 rounded-xl bg-[#FFDEA1] hover:brightness-95 text-[#261900] text-[13px] font-semibold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
                >
                  <AppIcon name="download" size={16} />
                  <span>تصدير تقرير الأثر الشهري</span>
                </button>
              </div>
            </div>

            {/* Live Sync Status Banner */}
            <div className="bg-[#F0F3FF] rounded-xl px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#94F2F7] text-[#002021] flex items-center justify-center shrink-0">
                  <AppIcon name="refresh" size={14} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#00696D]" />
                    <span className="text-[13px] font-semibold text-[#111C2D]">
                      مزامنة اللجنة الطبية نشطة
                    </span>
                  </div>
                  <p className="text-[12px] text-[#41474E] truncate">
                    تُحال الملفات المعتمدة اجتماعياً فوراً إلى لجنة التدقيق الطبي والمستشفيات الشريكة.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#72787F] shrink-0">
                <AppIcon name="schedule" size={13} />
                <span>آخر تحديث: منذ دقيقتين</span>
              </div>
            </div>
          </section>

          {/* 2. Executive KPI & Impact Metrics Grid */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-[#41474E]">حالات قيد التحقق الميداني</p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-numeral-md text-[28px] font-bold text-[#003D60] leading-none">
                      {counts.pending_visit + counts.in_field + 46}
                    </span>
                    <span className="text-[12px] text-[#41474E]">حالة</span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#E7EEFF] text-[#003D60] flex items-center justify-center shrink-0">
                  <AppIcon name="fact_check" size={20} />
                </div>
              </div>
              <p className="text-[12px] text-[#00696D] flex items-center gap-1">
                <AppIcon name="check_circle" size={14} />
                <span>نسبة إنجاز أسبوعي 94%</span>
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-[#41474E]">قيمة الكفالات المصدّقة</p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-numeral-md text-[24px] font-bold text-[#003D60] leading-none tabular-nums">
                      142.5M
                    </span>
                    <span className="text-[12px] font-semibold text-[#72787F]">ل.س</span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#FFDEA1] text-[#261900] flex items-center justify-center shrink-0">
                  <AppIcon name="payments" size={20} />
                </div>
              </div>
              <p className="text-[12px] text-[#41474E] flex items-center gap-1">
                <AppIcon name="verified" size={14} className="text-[#00696D]" />
                <span>تحويل مباشر 100% للمشافي</span>
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-[#41474E]">متوسط زمن الاستجابة</p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-numeral-md text-[28px] font-bold text-[#00696D] leading-none">
                      18
                    </span>
                    <span className="text-[12px] text-[#41474E]">ساعة</span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#94F2F7] text-[#002021] flex items-center justify-center shrink-0">
                  <AppIcon name="speed" size={20} />
                </div>
              </div>
              <p className="text-[12px] text-[#72787F] flex items-center gap-1">
                <AppIcon name="schedule" size={14} />
                <span>الهدف المعتمد: أقل من <strong>24</strong> ساعة</span>
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold text-[#41474E]">نسبة دقة وقبول الملفات</p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-numeral-md text-[28px] font-bold text-[#003D60] leading-none">
                      98.4%
                    </span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#DEE8FF] text-[#003D60] flex items-center justify-center shrink-0">
                  <AppIcon name="verified_user" size={20} />
                </div>
              </div>
              <p className="text-[12px] text-[#00696D] flex items-center gap-1">
                <AppIcon name="stars" size={14} />
                <span>تصنيف الفئة الممتازة</span>
              </p>
            </div>
          </section>

          {/* 3. Main Dashboard Bento Layout (8 cols / 4 cols) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            {/* Right 8 Cols: Verification Queue & Disbursement Flow */}
            <div className="xl:col-span-8 space-y-4">
              {/* Case Verification Queue */}
              <section
                id="chr-queue"
                className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[20px] font-semibold text-[#003D60]">
                      قائمة التحقق والبحث الاجتماعي النشط
                    </h2>
                    <p className="text-[12px] text-[#41474E]">
                      راجع الملفات الميدانية واعتمد درجة الاستحقاق لإحالتها للمستشفيات الشريكة.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#72787F]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00696D]" />
                    <span>مزامنة فورية</span>
                  </span>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {(
                    [
                      {key: 'all', label: `الكل (${counts.all})`},
                      {key: 'pending_visit', label: `بانتظار الزيارة (${counts.pending_visit})`},
                      {key: 'in_field', label: `قيد التحقق (${counts.in_field})`},
                      {key: 'pending_medical', label: `بانتظار التقرير الطبي (${counts.pending_medical})`},
                      {key: 'approved', label: `معتمدة ومحوّلة (${counts.approved})`},
                    ] as Array<{key: 'all' | CaseVerificationStatus; label: string}>
                  ).map((tab) => {
                    const isActive = filterTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setFilterTab(tab.key)}
                        className={`px-4 py-1.5 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#003D60] text-white shadow-2xs'
                            : 'bg-[#E7EEFF] text-[#111C2D] hover:bg-[#DEE8FF]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Cases List */}
                <div className="space-y-3">
                  {filteredCases.length === 0 ? (
                    <div className="bg-[#F9F9FF] rounded-xl p-8 text-center text-[13px] text-[#72787F]">
                      لا توجد حالات مطابقة لعوامل التصفية الحالية.
                    </div>
                  ) : (
                    filteredCases.map((item) => {
                      const badgeCls =
                        item.urgencyTone === 'error'
                          ? 'bg-[#FFDAD6] text-[#93000A]'
                          : item.urgencyTone === 'teal'
                            ? 'bg-[#94F2F7] text-[#002021]'
                            : 'bg-[#DEE8FF] text-[#003D60]';

                      return (
                        <article
                          key={item.id}
                          className="bg-[#F9F9FF] rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.05)] space-y-3"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0">
                              <div className="w-12 h-12 rounded-xl bg-[#DEE8FF] text-[#003D60] flex items-center justify-center shrink-0">
                                <AppIcon name={item.icon} size={20} />
                              </div>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="text-[16px] sm:text-[17px] font-semibold text-[#111C2D]">
                                    {item.title}
                                  </h3>
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${badgeCls}`}
                                  >
                                    {item.urgency}
                                  </span>
                                </div>
                                <p className="text-[12px] font-semibold text-[#00696D]">
                                  {item.hospital}
                                </p>
                              </div>
                            </div>

                            <div className="text-left sm:text-left shrink-0">
                              <div className="flex items-baseline gap-1 sm:justify-end">
                                <span
                                  dir="ltr"
                                  className="font-numeral-md text-[17px] font-semibold text-[#003D60] tabular-nums"
                                >
                                  {item.estimatedCost.toLocaleString('en-US')}
                                </span>
                                <span className="text-[11px] font-semibold text-[#72787F]">ل.س</span>
                              </div>
                              <span className="text-[11px] font-semibold text-[#72787F]">
                                {item.code}
                              </span>
                            </div>
                          </div>

                          {/* Case Metadata Bar */}
                          <div className="bg-white rounded-lg px-3 py-2.5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-[12px]">
                            <div>
                              <span className="block text-[11px] font-semibold text-[#72787F]">
                                الحالة الاجتماعية
                              </span>
                              <span className="font-bold text-[#4C3600]">{item.socialStatus}</span>
                              <span className="block text-[10.5px] text-[#00696D]">
                                {item.socialSub}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[11px] font-semibold text-[#72787F]">
                                مكان الإقامة
                              </span>
                              <span className="text-[#111C2D]">{item.location}</span>
                            </div>
                            <div>
                              <span className="block text-[11px] font-semibold text-[#72787F]">
                                تاريخ التقديم
                              </span>
                              <span dir="ltr" className="font-numeral-md text-[#111C2D] inline-block">
                                {item.submittedDate}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[11px] font-semibold text-[#72787F]">
                                الباحث الميداني
                              </span>
                              <span className="text-[#111C2D]">{item.researcher}</span>
                            </div>
                          </div>

                          {/* Progress & Actions */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-semibold text-[#72787F]">
                                {item.statusLabel}
                              </span>
                              <div className="w-28 h-2 rounded-full bg-[#E7EEFF] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#00696D]"
                                  style={{width: `${item.progress}%`}}
                                />
                              </div>
                              <span className="font-numeral-md text-[11px] font-bold text-[#003D60]">
                                {item.progress}%
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {item.status !== 'approved' && (
                                <button
                                  type="button"
                                  onClick={() => handleApproveCase(item)}
                                  className={`h-8 px-3 rounded-lg text-[12.5px] font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                                    item.status === 'in_field'
                                      ? 'bg-[#FFDEA1] text-[#261900] hover:brightness-95'
                                      : 'bg-[#003D60] text-white hover:bg-[#002b46]'
                                  }`}
                                >
                                  <AppIcon name="check" size={13} />
                                  <span>اعتماد البحث الاجتماعي</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setSelectedCase(item)}
                                className="h-8 px-3 rounded-lg bg-[#E7EEFF] hover:bg-[#DEE8FF] text-[#003D60] text-[12.5px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <AppIcon name="visibility" size={14} />
                                <span>معاينة الملف</span>
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </section>

              {/* 4. Direct Hospital Disbursement & Zero-Cash Policy */}
              <section
                id="chr-disbursement"
                className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#003D60] text-white flex items-center justify-center shrink-0">
                      <AppIcon name="account_balance" size={18} />
                    </div>
                    <div>
                      <h3 className="text-[18px] font-semibold text-[#003D60]">
                        آلية الصرف المباشر للمستشفيات
                      </h3>
                      <p className="text-[12px] text-[#41474E]">
                        تُحوَّل كافة المبالغ مباشرةً إلى المنشأة الطبية دون أي تداول نقدي مع المستفيد.
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E7EEFF] text-[#111C2D] text-[11px] font-semibold shrink-0">
                    <AppIcon name="lock" size={12} className="text-[#00696D]" />
                    <span>سياسة الصفر النقدي 0%</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    {
                      title: '1. اعتماد البحث الميداني',
                      desc: 'تثبيت الاستحقاق الاجتماعي وإرسال الاستمارة الموقعة رقمياً للجنة التدقيق.',
                      icon: 'fact_check',
                    },
                    {
                      title: '2. مطابقة الفاتورة الطبية',
                      desc: 'التحقق من القسيمة العلاجية الصادرة عن المستشفى الشريك واعتمادها.',
                      icon: 'receipt_long',
                    },
                    {
                      title: '3. تحويل بنكي مباشر',
                      desc: 'صرف التكلفة إلى حساب المنشأة الطبية مع إرفاق إشعار التسوية فوراً.',
                      icon: 'verified',
                    },
                  ].map((step) => (
                    <div key={step.title} className="bg-[#F0F3FF] rounded-xl p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-semibold text-[#003D60]">{step.title}</span>
                        <AppIcon name={step.icon} size={17} className="text-[#00696D]" />
                      </div>
                      <p className="text-[12px] text-[#41474E] leading-relaxed">{step.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-[#94F2F7] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 text-[12px] text-[#002021]">
                    <AppIcon name="check_circle" size={17} className="text-[#002021] shrink-0" />
                    <span>
                      <strong>أحدث تسوية مؤكدة:</strong> تم تحويل دفعة الحالة{' '}
                      <span dir="ltr" className="font-numeral-md font-bold">
                        ATH-9298
                      </span>{' '}
                      بقيمة <strong>31,000,000 ل.س</strong> مباشرة إلى مشفى تشرين الجامعي.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportReport}
                    className="px-3 py-1 rounded bg-white text-[#111C2D] text-[12px] font-bold hover:bg-[#F0F3FF] shrink-0 cursor-pointer"
                  >
                    عرض السند
                  </button>
                </div>
              </section>
            </div>

            {/* Left 4 Cols: Field Assessment Rubric, Hospital Partners & Governance */}
            <div className="xl:col-span-4 space-y-4">
              {/* 5. Field Assessment Evaluation Tool */}
              <section
                id="chr-assessment"
                className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 space-y-3.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2 min-w-0">
                    <AppIcon name="fact_check" size={22} className="text-[#00696D] shrink-0 mt-0.5" />
                    <h3 className="text-[18px] font-bold text-[#003D60] leading-snug">
                      أداة التقييم والبحث الاجتماعي
                    </h3>
                  </div>
                  <span className="text-[11px] font-medium text-[#72787F] text-left leading-tight shrink-0 mt-1">
                    معيار
                    <br />
                    استحقاق أثر
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      id: 'rubric-income',
                      label: 'الدخل والالتزامات الأسرية',
                      value: incomePts,
                      max: 40,
                      setValue: setIncomePts,
                      barColor: 'bg-[#00696D]',
                      note: 'معدل الفرد أقل من 350,000 ل.س شهرياً بعد احتساب الإيجار الأساسي.',
                      noteBold: false,
                    },
                    {
                      id: 'rubric-housing',
                      label: 'الوضع السكني والبيئي',
                      value: housingPts,
                      max: 25,
                      setValue: setHousingPts,
                      barColor: 'bg-[#00696D]',
                      note: 'سكن مستأجر قديم بحاجة إلى دعم بيئي موازٍ.',
                      noteBold: false,
                    },
                    {
                      id: 'rubric-zakat',
                      label: 'الاستحقاق الشرعي (مصرف الزكاة)',
                      value: zakatPts,
                      max: 20,
                      setValue: setZakatPts,
                      barColor: 'bg-[#003D60]',
                      note: 'مستوفي كامل لشروط الفقراء والمساكين قطعي الثبوت.',
                      noteBold: true,
                    },
                    {
                      id: 'rubric-clinical',
                      label: 'تطابق التقارير السريرية الحكومية',
                      value: clinicalPts,
                      max: 15,
                      setValue: setClinicalPts,
                      barColor: 'bg-[#00696D]',
                      note: 'تقرير من مستشفى تخصصي لم يمضِ عليه 60 يوماً.',
                      noteBold: false,
                    },
                  ].map((metric) => {
                    const pct = Math.round((metric.value / metric.max) * 100);
                    return (
                      <div
                        key={metric.id}
                        className="bg-[#F9F9FF] rounded-xl px-3.5 py-3 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2 text-[13px]">
                          <span className="font-bold text-[#111C2D] leading-snug">
                            {metric.label}
                          </span>
                          <span
                            dir="ltr"
                            className="font-numeral-md font-bold text-[#00696D] whitespace-nowrap shrink-0 tabular-nums"
                          >
                            {metric.value} / {metric.max}
                          </span>
                        </div>

                        <div className="relative h-2 rounded-full bg-[#E7EEFF] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-200 ${metric.barColor}`}
                            style={{width: `${pct}%`}}
                          />
                          <input
                            type="range"
                            aria-label={metric.label}
                            min={0}
                            max={metric.max}
                            value={metric.value}
                            onChange={(e) => metric.setValue(Number(e.target.value))}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                        </div>

                        <p
                          className={`text-[11.5px] leading-relaxed ${
                            metric.noteBold
                              ? 'text-[#00696D] font-bold'
                              : 'text-[#72787F] font-normal'
                          }`}
                        >
                          {metric.note}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Total Score Gauge Summary */}
                <div className="bg-[#F0F3FF] rounded-xl px-4 py-4 flex items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-[11.5px] font-medium text-[#72787F]">
                      إجمالي مؤشر الاحتياج المعتمد
                    </p>
                    <p
                      dir="ltr"
                      className="font-numeral-md text-[26px] font-extrabold text-[#003D60] leading-tight text-right tabular-nums"
                    >
                      {totalScore}%
                    </p>
                    <p className="text-[12.5px] font-bold text-[#00696D]">
                      {totalScore >= 85
                        ? 'استحقاق أولوية قصوى'
                        : totalScore >= 65
                          ? 'مستحق للدعم العاجل'
                          : 'قيد المراجعة الإضافية'}
                    </p>
                  </div>
                  <div className="w-[68px] h-[68px] rounded-full bg-white border-[5px] border-[#00696D] flex items-center justify-center shrink-0 shadow-2xs">
                    <span className="font-numeral-md text-[19px] font-extrabold text-[#003D60]">
                      {gradeLabel}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setShowNewCaseModal(true)}
                    className="w-full h-11 rounded-xl bg-[#003D60] hover:bg-[#002b46] text-white text-[13.5px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <AppIcon name="upload_file" size={17} />
                    <span>رفع تقرير الزيارة الميدانية والمرفقات</span>
                  </button>
                  <p className="text-[11.5px] text-center text-[#72787F] leading-relaxed">
                    يتم تشفير وتوثيق المستندات بختم رقمي مائي معتمد وفق ضوابط الخصوصية.
                  </p>
                </div>
              </section>

              {/* 6. Operational Hospital Partners Overview */}
              <section
                id="chr-hospitals"
                className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[17px] font-semibold text-[#003D60]">
                    المستشفيات الشريكة المرتبطة
                  </h3>
                  <span className="text-[11px] font-bold text-[#00696D]">SLA نشط</span>
                </div>

                <div className="space-y-2">
                  {HOSPITAL_PARTNERS.map((h) => (
                    <div
                      key={h.name}
                      className="bg-[#F9F9FF] rounded-xl p-3 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <AppIcon name="local_hospital" size={16} className="text-[#003D60] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#111C2D] truncate">
                            {h.name}
                          </p>
                          <p className="text-[11px] text-[#72787F] truncate">{h.desc}</p>
                        </div>
                      </div>
                      <span className="w-2.5 h-2.5 rounded-full bg-[#00696D] shrink-0" title={h.status} />
                    </div>
                  ))}
                </div>
              </section>

              {/* 7. Regulatory Governance & Trust Badge */}
              <section
                id="chr-governance"
                className="bg-[#F0F3FF] rounded-2xl p-4 space-y-1.5"
              >
                <h4 className="text-[13px] font-semibold text-[#003D60] flex items-center gap-1.5">
                  <AppIcon name="verified_user" size={15} className="text-[#00696D]" />
                  <span>الرقابة والامتثال المؤسسي</span>
                </h4>
                <p className="text-[12px] text-[#41474E] leading-relaxed">
                  تخضع كافة طلبات البحث الاجتماعي والتقارير المرفوعة عبر بوابة الجمعيات للتدقيق الدوري لضمان وصول الدعم لمستحقيه في سوريا بشفافية كاملة.
                </p>
              </section>
            </div>
          </div>
        </main>
      </div>

      {/* New Case Modal */}
      <AnimatePresence>
        {showNewCaseModal && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            className="fixed inset-0 z-50 bg-[#001d32]/45 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setShowNewCaseModal(false)}
          >
            <motion.form
              onSubmit={handleCreateCase}
              initial={{opacity: 0, scale: 0.95, y: 12}}
              animate={{opacity: 1, scale: 1, y: 0}}
              exit={{opacity: 0, scale: 0.95, y: 12}}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-white rounded-2xl shadow-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F0F3FF]">
                <h3 className="text-[17px] font-bold text-[#003D60]">رفع حالة جديدة للتحقق</h3>
                <button
                  type="button"
                  onClick={() => setShowNewCaseModal(false)}
                  className="w-8 h-8 rounded-full hover:bg-[#F0F3FF] text-[#72787F] flex items-center justify-center cursor-pointer"
                >
                  <AppIcon name="close" size={16} />
                </button>
              </div>

              {newCaseError && (
                <div className="bg-[#FFDAD6] text-[#93000A] px-3 py-2 rounded-xl text-[12.5px] font-semibold">
                  {newCaseError}
                </div>
              )}

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-[12.5px] font-semibold text-[#111C2D]">
                    عنوان الحالة / الإجراء الطبي
                  </label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="مثال: عملية جراحية لتثبيت كسر معقد"
                    className="w-full h-10 bg-[#F9F9FF] border border-[#E7EEFF] rounded-xl px-3 text-[13px] focus:outline-none focus:border-[#00696D]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[12.5px] font-semibold text-[#111C2D]">
                      المستشفى الشريك
                    </label>
                    <select
                      value={newHospital}
                      onChange={(e) => setNewHospital(e.target.value)}
                      className="w-full h-10 bg-[#F9F9FF] border border-[#E7EEFF] rounded-xl px-2.5 text-[12.5px] focus:outline-none focus:border-[#00696D]"
                    >
                      {HOSPITAL_PARTNERS.map((h) => (
                        <option key={h.name} value={h.name}>
                          {h.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[12.5px] font-semibold text-[#111C2D]">
                      المحافظة
                    </label>
                    <select
                      value={newCity}
                      onChange={(e) => setNewCity(e.target.value)}
                      className="w-full h-10 bg-[#F9F9FF] border border-[#E7EEFF] rounded-xl px-2.5 text-[12.5px] focus:outline-none focus:border-[#00696D]"
                    >
                      {SYRIAN_GOVERNORATES.map((g) => (
                        <option key={g.key} value={g.label}>
                          {g.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[12.5px] font-semibold text-[#111C2D]">
                    التكلفة التقديرية (ل.س)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    inputMode="numeric"
                    value={newCost}
                    onChange={(e) => setNewCost(e.target.value.replace(/[^\d]/g, ''))}
                    placeholder="15000000"
                    className="w-full h-10 bg-[#F9F9FF] border border-[#E7EEFF] rounded-xl px-3 font-numeral-md text-[13px] text-right focus:outline-none focus:border-[#00696D]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[12.5px] font-semibold text-[#111C2D]">
                    ملاحظات البحث الاجتماعي المبدئية
                  </label>
                  <textarea
                    rows={3}
                    value={newSocialNote}
                    onChange={(e) => setNewSocialNote(e.target.value)}
                    placeholder="ملخص وضع الأسرة وعدد المعالين وسبب الاستحقاق..."
                    className="w-full bg-[#F9F9FF] border border-[#E7EEFF] rounded-xl p-3 text-[12.5px] focus:outline-none focus:border-[#00696D] resize-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  className="flex-1 h-10 bg-[#00696D] hover:bg-[#005559] text-white text-[13px] font-bold rounded-xl transition-colors cursor-pointer"
                >
                  حفظ وإضافة لقائمة التحقق
                </button>
                <button
                  type="button"
                  onClick={() => setShowNewCaseModal(false)}
                  className="px-4 h-10 bg-[#F0F3FF] text-[#41474E] text-[13px] font-semibold rounded-xl cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Case Details Modal */}
      <AnimatePresence>
        {selectedCase && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            className="fixed inset-0 z-50 bg-[#001d32]/45 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setSelectedCase(null)}
          >
            <motion.div
              initial={{opacity: 0, scale: 0.95, y: 12}}
              animate={{opacity: 1, scale: 1, y: 0}}
              exit={{opacity: 0, scale: 0.95, y: 12}}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-[#00696D]">{selectedCase.code}</span>
                  <h3 className="text-[17px] font-bold text-[#003D60]">{selectedCase.title}</h3>
                  <p className="text-[12px] text-[#72787F]">{selectedCase.hospital}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCase(null)}
                  className="w-8 h-8 rounded-full hover:bg-[#F0F3FF] text-[#72787F] flex items-center justify-center cursor-pointer"
                >
                  <AppIcon name="close" size={16} />
                </button>
              </div>

              <div className="bg-[#F9F9FF] rounded-xl p-3.5 space-y-2 text-[12.5px]">
                <div className="flex justify-between">
                  <span className="text-[#72787F]">التكلفة التقديرية</span>
                  <strong className="font-numeral-md text-[#003D60]">
                    {selectedCase.estimatedCost.toLocaleString('en-US')} ل.س
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#72787F]">الموقع</span>
                  <span className="font-semibold text-[#111C2D]">{selectedCase.location}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#72787F]">الباحث المكلف</span>
                  <span className="font-semibold text-[#111C2D]">{selectedCase.researcher}</span>
                </div>
              </div>

              <div className="text-[12.5px] text-[#41474E] leading-relaxed bg-[#F0F3FF] rounded-xl p-3">
                {selectedCase.notes}
              </div>

              <div className="flex items-center gap-2">
                {selectedCase.status !== 'approved' && (
                  <button
                    type="button"
                    onClick={() => {
                      handleApproveCase(selectedCase);
                      setSelectedCase(null);
                    }}
                    className="flex-1 h-10 bg-[#00696D] hover:bg-[#005559] text-white text-[13px] font-bold rounded-xl cursor-pointer"
                  >
                    اعتماد البحث الاجتماعي
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedCase(null)}
                  className="flex-1 h-10 bg-[#E7EEFF] text-[#003D60] text-[13px] font-semibold rounded-xl cursor-pointer"
                >
                  إغلاق
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Researchers Team Modal */}
      <AnimatePresence>
        {showTeamModal && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            className="fixed inset-0 z-50 bg-[#001d32]/45 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setShowTeamModal(false)}
          >
            <motion.div
              initial={{opacity: 0, scale: 0.95, y: 12}}
              animate={{opacity: 1, scale: 1, y: 0}}
              exit={{opacity: 0, scale: 0.95, y: 12}}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F0F3FF]">
                <h3 className="text-[17px] font-bold text-[#003D60]">فريق الباحثين الميدانيين</h3>
                <button
                  type="button"
                  onClick={() => setShowTeamModal(false)}
                  className="w-8 h-8 rounded-full hover:bg-[#F0F3FF] text-[#72787F] flex items-center justify-center cursor-pointer"
                >
                  <AppIcon name="close" size={16} />
                </button>
              </div>
              <div className="space-y-2.5">
                {INITIAL_RESEARCHERS.map((m) => (
                  <div
                    key={m.id}
                    className="bg-[#F9F9FF] rounded-xl p-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-[13.5px] font-bold text-[#111C2D]">{m.name}</p>
                      <p className="text-[11.5px] text-[#72787F]">{m.area}</p>
                    </div>
                    <div className="text-left">
                      <p className="text-[11.5px] font-bold text-[#00696D]">
                        {m.verifiedCount} ملف منجز
                      </p>
                      <p className="text-[10.5px] text-[#72787F]">{m.activeCases} قيد الزيارة</p>
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowTeamModal(false)}
                className="w-full h-10 bg-[#003D60] text-white text-[13px] font-semibold rounded-xl cursor-pointer"
              >
                إغلاق
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{opacity: 0, y: 18, scale: 0.96}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 18, scale: 0.96}}
            className="fixed bottom-5 left-5 z-50 bg-[#003D60] text-white px-4 py-3 rounded-xl shadow-xl text-[13px] font-semibold flex items-center gap-2 border border-white/15"
          >
            <AppIcon name="check_circle" size={17} className="text-[#94F2F7]" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
