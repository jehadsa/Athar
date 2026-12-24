import {AnimatePresence, motion} from 'motion/react';
import {DragEvent, FormEvent, useEffect, useMemo, useRef, useState} from 'react';
import {ATHAR_LOGO_URL} from '../data/atharData';
import {LanguageToggle, useLanguage} from '../i18n/LanguageContext';
import {AppIcon} from './AppIcon';
import type {AuthenticatedUser} from './LoginPage';

export type ReferralStatus =
  | 'بانتظار القبول'
  | 'قيد العلاج'
  | 'مكتمل وبانتظار التقرير'
  | 'تمت التسوية';

interface VoucherRecord {
  code: string;
  patientName: string;
  nationalIdMasked: string;
  specialty: string;
  procedure: string;
  hospital: string;
  priority: 'حرج جداً' | 'عاجل' | 'متوسط';
  totalAmount: number;
  validUntil: string;
  appointment: string;
  status: ReferralStatus;
  breakdown: {
    anesthesiaAndOR: number;
    medicalSupplies: number;
    inpatientStay: number;
    labsAndImaging: number;
  };
}

interface SettlementClaim {
  id: string;
  title: string;
  reference: string;
  date: string;
  amount: number;
  status: 'مكتملة ومحوّلة' | 'معتمدة ومجدولة' | 'قيد التدقيق';
  note: string;
}

const PARTNER_HOSPITALS = [
  {
    name: 'مشفى المواساة الجامعي - دمشق',
    code: 'ATH-HSP-014-SY',
    tier: 'مرجعي',
    city: 'دمشق',
  },
  {
    name: 'مشفى حلب الجامعي - حلب',
    code: 'ATH-HSP-021-SY',
    tier: 'مرجعي',
    city: 'حلب',
  },
  {
    name: 'مركز جراحة القلب الجامعي - دمشق',
    code: 'ATH-HSP-008-SY',
    tier: 'تخصصي',
    city: 'دمشق',
  },
  {
    name: 'مشفى تشرين الجامعي - اللاذقية',
    code: 'ATH-HSP-032-SY',
    tier: 'مرجعي',
    city: 'اللاذقية',
  },
];

const INITIAL_VOUCHERS: VoucherRecord[] = [
  {
    code: 'ATH-VCH-8491-SY',
    patientName: 'م. ح. (ملف محمي)',
    nationalIdMasked: '0101••••482',
    specialty: 'جراحة الأذن والسمع',
    procedure: 'زراعة قوقعة أذن إلكترونية ثنائية',
    hospital: 'مشفى المواساة الجامعي - دمشق',
    priority: 'حرج جداً',
    totalAmount: 85000000,
    validUntil: '2027/01/05',
    appointment: 'الخميس • 09:30 ص',
    status: 'بانتظار القبول',
    breakdown: {
      anesthesiaAndOR: 22000000,
      medicalSupplies: 46000000,
      inpatientStay: 9500000,
      labsAndImaging: 7500000,
    },
  },
  {
    code: 'ATH-VCH-7712-SY',
    patientName: 'س. ع. (ملف محمي)',
    nationalIdMasked: '0204••••917',
    specialty: 'جراحة وزراعة القلب',
    procedure: 'قثطرة قلبية علاجية وتركيب شبكة',
    hospital: 'مشفى المواساة الجامعي - دمشق',
    priority: 'عاجل',
    totalAmount: 32000000,
    validUntil: '2027/01/02',
    appointment: 'اليوم • 11:00 ص',
    status: 'قيد العلاج',
    breakdown: {
      anesthesiaAndOR: 8500000,
      medicalSupplies: 16500000,
      inpatientStay: 4200000,
      labsAndImaging: 2800000,
    },
  },
  {
    code: 'ATH-VCH-6309-SY',
    patientName: 'ر. ن. (ملف محمي)',
    nationalIdMasked: '0103••••265',
    specialty: 'جراحة العيون والشبكية',
    procedure: 'تثبيت شبكية بالليزر وإزالة مياه بيضاء',
    hospital: 'مشفى المواساة الجامعي - دمشق',
    priority: 'عاجل',
    totalAmount: 14500000,
    validUntil: '2026/12/30',
    appointment: 'تم الإجراء • 12/18',
    status: 'مكتمل وبانتظار التقرير',
    breakdown: {
      anesthesiaAndOR: 4000000,
      medicalSupplies: 6500000,
      inpatientStay: 2200000,
      labsAndImaging: 1800000,
    },
  },
  {
    code: 'ATH-VCH-5940-SY',
    patientName: 'ف. خ. (ملف محمي)',
    nationalIdMasked: '0402••••701',
    specialty: 'علاج الأورام والكيماوي',
    procedure: 'استئصال ورم جراحي مع جرعة تمهيدية',
    hospital: 'مشفى المواساة الجامعي - دمشق',
    priority: 'متوسط',
    totalAmount: 48000000,
    validUntil: '2026/12/20',
    appointment: 'مكتمل • 12/10',
    status: 'تمت التسوية',
    breakdown: {
      anesthesiaAndOR: 14000000,
      medicalSupplies: 21000000,
      inpatientStay: 7500000,
      labsAndImaging: 5500000,
    },
  },
];

const INITIAL_CLAIMS: SettlementClaim[] = [
  {
    id: 'clm-1',
    title: 'تسوية الدفعة الجراحية #SY-409',
    reference: 'BNK-2026-88412',
    date: '2026/12/16',
    amount: 148000000,
    status: 'مكتملة ومحوّلة',
    note: 'تم التحويل المباشر إلى الحساب المصرفي المعتمد للمشفى بدون أي اقتطاعات.',
  },
  {
    id: 'clm-2',
    title: 'مطالبة قسائم القلب والأورام #SY-418',
    reference: 'SCH-2026-90144',
    date: '2026/12/22',
    amount: 65000000,
    status: 'معتمدة ومجدولة',
    note: 'مجدولة للصرف المباشر خلال 48 ساعة عمل بعد مطابقة الفاتورة النهائية.',
  },
  {
    id: 'clm-3',
    title: 'مطالبة فحوص وتصوير طبي #SY-423',
    reference: 'AUD-2026-90402',
    date: '2026/12/24',
    amount: 24500000,
    status: 'قيد التدقيق',
    note: 'بانتظار استكمال مراجعة تقرير الخروج النهائي من اللجنة الطبية.',
  },
];

type PartnerNavSection =
  | 'welcome'
  | 'scanner'
  | 'referrals'
  | 'ledger'
  | 'uploader'
  | 'compliance';

type ReferralTab = 'الكل' | ReferralStatus;

interface MedicalPartnerPortalPageProps {
  currentUser?: AuthenticatedUser | null;
  onOpenSupport: () => void;
  onBackToHome: () => void;
  onLogout: () => void;
}

export function MedicalPartnerPortalPage({
  currentUser,
  onOpenSupport,
  onBackToHome,
  onLogout,
}: MedicalPartnerPortalPageProps) {
  const {dir} = useLanguage();
  const [activeNav, setActiveNav] = useState<PartnerNavSection>('scanner');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState(PARTNER_HOSPITALS[0]);
  const [hospitalMenuOpen, setHospitalMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const [vouchers, setVouchers] = useState<VoucherRecord[]>(INITIAL_VOUCHERS);
  const [claims] = useState<SettlementClaim[]>(INITIAL_CLAIMS);
  const [activeTab, setActiveTab] = useState<ReferralTab>('الكل');

  // Scanner state
  const [scanInput, setScanInput] = useState('ATH-VCH-8491-SY');
  const [scannedVoucherCode, setScannedVoucherCode] = useState('ATH-VCH-8491-SY');
  const [scanError, setScanError] = useState('');
  const [isScanningAnim, setIsScanningAnim] = useState(false);
  const scanInputRef = useRef<HTMLInputElement>(null);

  // Modal details state
  const [detailVoucher, setDetailVoucher] = useState<VoucherRecord | null>(null);

  // Discharge report uploader state
  const [uploadCaseCode, setUploadCaseCode] = useState('ATH-VCH-6309-SY');
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadFileSize, setUploadFileSize] = useState('');
  const [uploadDragging, setUploadDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const uploadInputRef = useRef<HTMLInputElement>(null);

  // Toast feedback
  const [toast, setToast] = useState<string>('');
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 3600);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const activeVoucher = useMemo(
    () => vouchers.find((v) => v.code === scannedVoucherCode) || vouchers[0],
    [vouchers, scannedVoucherCode],
  );

  const filteredVouchers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return vouchers.filter((v) => {
      if (activeTab !== 'الكل' && v.status !== activeTab) return false;
      if (!q) return true;
      return `${v.code} ${v.patientName} ${v.specialty} ${v.procedure} ${v.status}`
        .toLowerCase()
        .includes(q);
    });
  }, [vouchers, activeTab, searchTerm]);

  const activePendingCount = useMemo(
    () =>
      vouchers.filter(
        (v) => v.status === 'بانتظار القبول' || v.status === 'قيد العلاج',
      ).length,
    [vouchers],
  );

  const totalSettledAmount = useMemo(() => {
    const base = 412500000;
    const newlySettled = vouchers
      .filter((v) => v.status === 'تمت التسوية' && v.code !== 'ATH-VCH-5940-SY')
      .reduce((acc, v) => acc + v.totalAmount, 0);
    return base + newlySettled;
  }, [vouchers]);

  const scrollToSection = (sectionId: string, navKey: PartnerNavSection) => {
    setActiveNav(navKey);
    setMobileSidebarOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  const handleVerifyVoucher = (e?: FormEvent, forcedCode?: string) => {
    e?.preventDefault();
    const query = (forcedCode ?? scanInput).trim().toUpperCase();
    if (!query) {
      setScanError('يرجى إدخال رمز القسيمة الجراحية أولاً.');
      return;
    }
    const found = vouchers.find((v) => v.code.toUpperCase() === query);
    if (!found) {
      setScanError(`لم يتم العثور على قسيمة بالرمز ${query}. تأكد من الرمز وأعد المحاولة.`);
      return;
    }
    setScanError('');
    setScanInput(found.code);
    setIsScanningAnim(true);
    setTimeout(() => {
      setScannedVoucherCode(found.code);
      setIsScanningAnim(false);
      showToast(`تم التحقق من القسيمة ${found.code} بنجاح`);
    }, 450);
  };

  const handleSimulateCameraScan = () => {
    const pending = vouchers.find((v) => v.status === 'بانتظار القبول') || vouchers[0];
    setScanInput(pending.code);
    handleVerifyVoucher(undefined, pending.code);
  };

  const handleRedeemVoucher = (code: string) => {
    const target = vouchers.find((v) => v.code === code);
    if (!target) return;
    if (target.status === 'تمت التسوية') {
      showToast('هذه القسيمة مكتملة وتمت تسويتها مسبقاً');
      return;
    }
    setVouchers((prev) =>
      prev.map((v) => (v.code === code ? {...v, status: 'قيد العلاج'} : v)),
    );
    showToast(`تم تأكيد قبول المريض وتفعيل القسيمة ${code}`);
  };

  const handleExportLedger = () => {
    const lines = [
      `كشف التسويات والمطالبات المالية — ${selectedHospital.name}`,
      `رمز الاعتماد: ${selectedHospital.code}`,
      '======================================================',
      '',
      ...claims.map(
        (c) =>
          `[${c.date}] ${c.reference} | ${c.title} | ${c.amount.toLocaleString('en-US')} ل.س | ${c.status}`,
      ),
      '',
      `إجمالي التسويات المعتمدة: ${totalSettledAmount.toLocaleString('en-US')} ل.س`,
    ].join('\n');

    const blob = new Blob([lines], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `athar-settlements-${selectedHospital.code}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('تم تصدير كشف التسويات المالية بنجاح');
  };

  const handleDownloadClaimReceipt = (claim: SettlementClaim) => {
    const lines = [
      `إيصال تحويل بنكي مباشر — منصة أثر`,
      '=================================',
      `الجهة الطبية: ${selectedHospital.name}`,
      `المرجع: ${claim.reference}`,
      `الدفعة: ${claim.title}`,
      `القيمة: ${claim.amount.toLocaleString('en-US')} ل.س`,
      `التاريخ: ${claim.date}`,
      `الحالة: ${claim.status}`,
      `ملاحظة: ${claim.note}`,
    ].join('\n');

    const blob = new Blob([lines], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${claim.reference}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`تم تحميل إيصال الدفعة ${claim.reference}`);
  };

  const acceptReportFile = (file: File | undefined) => {
    if (!file) return;
    const isAllowed =
      file.type === 'application/pdf' ||
      file.type.startsWith('image/') ||
      /\.(pdf|jpe?g|png|webp)$/i.test(file.name);
    if (!isAllowed || file.size > 10 * 1024 * 1024) {
      setUploadError('يرجى اختيار ملف PDF أو صورة لا يتجاوز حجمها 10 ميغابايت.');
      return;
    }
    setUploadError('');
    setUploadFileName(file.name);
    setUploadFileSize(
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`,
    );
    setUploadProgress(100);
  };

  const handleDropReport = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setUploadDragging(false);
    acceptReportFile(e.dataTransfer.files?.[0]);
  };

  const handleSubmitReport = (e: FormEvent) => {
    e.preventDefault();
    if (!uploadCaseCode) {
      setUploadError('يرجى اختيار القسيمة المرتبطة بالتقرير.');
      return;
    }
    if (!uploadFileName) {
      setUploadError('يرجى إرفاق تقرير الإنجاز الطبي أو ملخص الخروج قبل الاعتماد.');
      return;
    }
    setUploadError('');
    setVouchers((prev) =>
      prev.map((v) => (v.code === uploadCaseCode ? {...v, status: 'تمت التسوية'} : v)),
    );
    showToast(`تم رفع واعتماد تقرير الإنجاز للقسيمة ${uploadCaseCode}`);
    setUploadFileName('');
    setUploadFileSize('');
    setUploadProgress(0);
  };

  const sidebarItems: Array<{
    key: PartnerNavSection;
    targetId: string;
    label: string;
    icon: string;
  }> = [
    {key: 'welcome', targetId: 'partner-welcome', label: 'لوحة التحكم الطبية', icon: 'dashboard'},
    {key: 'scanner', targetId: 'partner-scanner', label: 'التحقق من القسائم QR', icon: 'qr_code_scanner'},
    {key: 'referrals', targetId: 'partner-referrals', label: 'التحويلات والحالات الجراحية', icon: 'medical_services'},
    {key: 'ledger', targetId: 'partner-ledger', label: 'التسويات والمطالبات المالية', icon: 'payments'},
    {key: 'uploader', targetId: 'partner-uploader', label: 'رفع تقارير الإنجاز', icon: 'upload_file'},
    {key: 'compliance', targetId: 'partner-compliance', label: 'الامتثال والاعتمادات', icon: 'verified_user'},
  ];

  const renderSidebarBody = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-5">
        {/* Brand Row */}
        <div className="flex items-center justify-between gap-2 px-1 pt-1">
          <div className="flex items-center gap-2.5">
            <img
              src={ATHAR_LOGO_URL}
              alt="شعار منصة أثر"
              className="h-9 w-auto object-contain shrink-0"
            />
            <div>
              <span className="font-headline-sm text-[20px] font-extrabold text-[#003D60] leading-none block">
                أثر
              </span>
              <span className="font-label-sm text-[11px] text-[#00696D] font-semibold">
                للعطاء الصحي الموثق
              </span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#94F2F7] text-[#002021] text-[10.5px] font-bold whitespace-nowrap">
            شريك طبي
          </span>
        </div>

        {/* Hospital Mini-Card */}
        <div className="bg-[#F0F3FF] rounded-xl p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#003D60] text-white flex items-center justify-center shrink-0">
            <AppIcon name="local_hospital" size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold text-[#111C2D] truncate">
              {selectedHospital.name.split(' - ')[0]}
            </p>
            <p className="text-[11px] font-semibold text-[#00696D] flex items-center gap-1 mt-0.5">
              <AppIcon name="verified" size={12} />
              <span>اعتماد منشأة موثقة</span>
            </p>
          </div>
        </div>

        {/* Main Navigation */}
        <div className="space-y-1.5">
          <p className="px-2 text-[11px] font-bold text-[#72787F]">بوابة المستشفيات</p>
          <nav className="space-y-1" aria-label="تنقل بوابة الشريك الطبي">
            {sidebarItems.map((item) => {
              const isActive = activeNav === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => scrollToSection(item.targetId, item.key)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all cursor-pointer text-right ${
                    isActive
                      ? 'bg-[#20547A] text-[#99C8F4] font-bold shadow-xs'
                      : 'text-[#41474E] hover:bg-[#F0F3FF] hover:text-[#003D60] font-medium'
                  }`}
                >
                  <AppIcon
                    name={item.icon}
                    size={18}
                    className={isActive ? 'text-[#94F2F7]' : 'text-[#00696D]'}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Secondary Links */}
        <div className="space-y-1.5 pt-2 border-t border-[#D8E3FB]/70">
          <p className="px-2 text-[11px] font-bold text-[#72787F]">الدعم والتنقل</p>
          <button
            type="button"
            onClick={() => {
              setMobileSidebarOpen(false);
              onOpenSupport();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] text-[#41474E] hover:bg-[#F0F3FF] hover:text-[#003D60] font-medium transition-colors cursor-pointer"
          >
            <AppIcon name="support_agent" size={18} className="text-[#00696D]" />
            <span>مركز الدعم والشفافية</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileSidebarOpen(false);
              onBackToHome();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] text-[#003D60] bg-[#F0F3FF]/80 hover:bg-[#DEE8FF] font-bold transition-colors cursor-pointer"
          >
            <AppIcon name="home" size={18} className="text-[#003D60]" />
            <span>العودة للواجهة العامة</span>
          </button>
        </div>
      </div>

      <div className="pt-4 border-t border-[#D8E3FB]/70">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#E7EEFF] hover:bg-[#FFDAD6] text-[#BA1A1A] font-bold text-[13px] transition-colors cursor-pointer"
        >
          <AppIcon name="logout" size={16} />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  const referralTabs: ReferralTab[] = [
    'الكل',
    'بانتظار القبول',
    'قيد العلاج',
    'مكتمل وبانتظار التقرير',
    'تمت التسوية',
  ];

  const getStatusBadgeClasses = (status: ReferralStatus) => {
    switch (status) {
      case 'بانتظار القبول':
        return 'bg-[#94F2F7] text-[#002021]';
      case 'قيد العلاج':
        return 'bg-[#FFDEA1] text-[#261900]';
      case 'مكتمل وبانتظار التقرير':
        return 'bg-[#DEE8FF] text-[#003D60]';
      case 'تمت التسوية':
        return 'bg-[#E7EEFF] text-[#00696D]';
    }
  };

  return (
    <div dir={dir} className="min-h-screen bg-[#F9F9FF] text-[#111C2D]">
      {/* Fixed Right Desktop Sidebar */}
      <aside className="hidden lg:block fixed top-0 right-0 bottom-0 w-72 bg-white shadow-[0_1px_12px_rgba(0,0,0,0.04)] border-l border-[#D8E3FB]/70 z-30">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              onClick={() => setMobileSidebarOpen(false)}
              className="fixed inset-0 bg-[#111C2D]/40 backdrop-blur-xs"
            />
            <motion.aside
              initial={{x: '100%'}}
              animate={{x: 0}}
              exit={{x: '100%'}}
              transition={{duration: 0.28, ease: [0.16, 1, 0.3, 1]}}
              className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl z-10 overflow-y-auto"
            >
              {renderSidebarBody()}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Sticky Top Header */}
      <header className="fixed top-0 left-0 right-0 lg:right-72 h-16 bg-white/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-b border-[#D8E3FB]/60 z-20 px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="فتح قائمة بوابة الشريك الطبي"
            className="lg:hidden p-2 rounded-xl bg-[#F0F3FF] text-[#003D60] hover:bg-[#DEE8FF] cursor-pointer"
          >
            <AppIcon name="menu" size={20} />
          </button>

          {/* Live Search */}
          <div className="flex items-center bg-[#F0F3FF] rounded-xl px-3 py-1.5 w-full max-w-xs sm:max-w-sm focus-within:ring-2 focus-within:ring-[#00696D]/30">
            <AppIcon name="search" size={16} className="text-[#72787F] ml-2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث برقم القسيمة أو التخصص..."
              className="bg-transparent w-full text-[12.5px] text-[#111C2D] placeholder:text-[#9CA3AF] focus:outline-none"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="text-[#72787F] hover:text-[#003D60] cursor-pointer"
                aria-label="مسح البحث"
              >
                <AppIcon name="close" size={14} />
              </button>
            )}
          </div>

          {/* Hospital Switcher */}
          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setHospitalMenuOpen((p) => !p)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#E7EEFF] hover:bg-[#DEE8FF] text-[#111C2D] text-[12.5px] font-semibold transition-colors cursor-pointer"
            >
              <AppIcon name="local_hospital" size={15} className="text-[#003D60]" />
              <span className="max-w-[180px] truncate">{selectedHospital.name}</span>
              <AppIcon name="chevron_down" size={14} className="text-[#72787F]" />
            </button>
            {hospitalMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-[#D8E3FB] p-2 z-40 space-y-1">
                {PARTNER_HOSPITALS.map((h) => (
                  <button
                    key={h.code}
                    type="button"
                    onClick={() => {
                      setSelectedHospital(h);
                      setHospitalMenuOpen(false);
                      showToast(`تم التبديل إلى ${h.name}`);
                    }}
                    className={`w-full text-right px-3 py-2 rounded-xl text-[12.5px] transition-colors cursor-pointer ${
                      h.code === selectedHospital.code
                        ? 'bg-[#F0F3FF] text-[#003D60] font-bold'
                        : 'hover:bg-[#F9F9FF] text-[#41474E]'
                    }`}
                  >
                    <p>{h.name}</p>
                    <p className="text-[11px] font-numeral-md text-[#72787F]">{h.code}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <LanguageToggle compact />
          <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#94F2F7] text-[#002021] text-[11px] font-semibold whitespace-nowrap">
            <span className="w-2 h-2 rounded-full bg-[#00696D] animate-pulse" />
            <span>ربط مباشر نشط • نظام التحقق</span>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((p) => !p);
                setUnreadNotifications(false);
              }}
              aria-label="الإشعارات"
              className="relative w-9 h-9 rounded-full bg-[#F0F3FF] hover:bg-[#DEE8FF] text-[#41474E] flex items-center justify-center cursor-pointer"
            >
              <AppIcon name="notifications" size={18} />
              {unreadNotifications && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#BA1A1A] ring-2 ring-white" />
              )}
            </button>
            {notificationsOpen && (
              <div className="absolute left-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#D8E3FB] p-4 space-y-3 z-40">
                <div className="flex items-center justify-between border-b border-[#F0F3FF] pb-2">
                  <span className="font-bold text-[13px] text-[#003D60]">تنبيهات الشريك الطبي</span>
                  <button
                    type="button"
                    onClick={() => setNotificationsOpen(false)}
                    className="text-[#72787F] hover:text-[#003D60] cursor-pointer"
                  >
                    <AppIcon name="close" size={15} />
                  </button>
                </div>
                <div className="space-y-2 text-[12px]">
                  <div className="p-2.5 rounded-xl bg-[#F0F3FF]">
                    <p className="font-bold text-[#00696D]">قسيمة جديدة بانتظار القبول</p>
                    <p className="text-[#41474E] mt-0.5">
                      تم إصدار ATH-VCH-8491-SY لزراعة قوقعة بتغطية كاملة 100%.
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#F0F3FF]">
                    <p className="font-bold text-[#003D60]">تحويل بنكي مكتمل</p>
                    <p className="text-[#41474E] mt-0.5">
                      الدفعة #SY-409 بقيمة 148,000,000 ل.س أصبحت في حساب المشفى.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div
            title={currentUser?.name || selectedHospital.name}
            className="w-8 h-8 rounded-full bg-[#003D60] text-white flex items-center justify-center shrink-0"
          >
            <AppIcon name="person" size={15} />
          </div>
        </div>
      </header>

      {/* Main Content Area with Ambient Top Glow */}
      <main className="lg:pr-72 pt-16 relative overflow-x-hidden">
        {/* Ambient Glow Blurs */}
        <div className="pointer-events-none absolute -top-24 right-12 w-96 h-96 rounded-full bg-[#94F2F7]/30 blur-3xl" />
        <div className="pointer-events-none absolute -top-20 left-1/4 w-80 h-80 rounded-full bg-[#CDE5FF]/40 blur-3xl" />

        <div className="relative z-10 max-w-[1060px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
          {/* Section 1: Partner Profile Banner / Header */}
          <motion.section
            id="partner-welcome"
            initial={{opacity: 0, y: 12}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
            className="bg-white rounded-2xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.06),0_2px_4px_-2px_rgba(0,0,0,0.05)] p-6 space-y-4 border border-[#D8E3FB]/60"
          >
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
              {/* Hospital Identity */}
              <div className="flex items-start sm:items-center gap-4 min-w-0">
                <div className="relative w-20 h-20 rounded-2xl bg-[#F0F3FF] shadow-xs flex items-center justify-center shrink-0">
                  <AppIcon name="local_hospital" size={32} className="text-[#003D60]" />
                  <span className="absolute -bottom-1 -left-1 w-6 h-6 rounded-full bg-[#00696D] text-white flex items-center justify-center shadow-xs ring-2 ring-white">
                    <AppIcon name="verified" size={13} />
                  </span>
                </div>

                <div className="space-y-1.5 min-w-0">
                  <h1 className="font-headline-md text-[22px] sm:text-[24px] font-bold text-[#111C2D] leading-snug">
                    {selectedHospital.name}
                  </h1>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#94F2F7] text-[#007074] text-[11px] font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00696D]" />
                      <span>شريك طبي معتمد وموثق</span>
                    </span>
                    <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#DEE8FF] text-[#41474E] text-[11px] font-semibold">
                      {selectedHospital.tier}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] pt-0.5">
                    <span className="inline-flex items-center gap-1.5 text-[#41474E]">
                      <AppIcon name="verified_user" size={14} className="text-[#72787F]" />
                      <span>رمز الاعتماد:</span>
                      <strong className="font-numeral-md text-[#003D60]">
                        {selectedHospital.code}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#00696D]">
                      <span className="w-2 h-2 rounded-full bg-[#00696D]" />
                      <span>الربط المالي والمحاسبي المباشر مفعّل</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Action Buttons */}
              <div className="flex flex-col gap-2.5 shrink-0 xl:items-end">
                <button
                  type="button"
                  onClick={() => {
                    scrollToSection('partner-scanner', 'scanner');
                    setTimeout(() => scanInputRef.current?.focus(), 350);
                  }}
                  className="h-11 px-5 rounded-xl bg-[#FFDEA1] hover:bg-[#F2BF50] text-[#261900] font-semibold text-[15px] sm:text-[16px] shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4C3600] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#4C3600]" />
                  </span>
                  <AppIcon name="qr_code_scanner" size={17} />
                  <span>مسح قسيمة مريض جديد</span>
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollToSection('partner-uploader', 'uploader')}
                    className="h-9 px-4 rounded-xl bg-[#003D60] hover:bg-[#20547A] text-white font-semibold text-[13px] shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <AppIcon name="upload_file" size={15} />
                    <span>رفع تقرير عملية</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportLedger}
                    className="h-9 px-3.5 rounded-xl bg-[#E7EEFF] hover:bg-[#DEE8FF] text-[#111C2D] font-semibold text-[13px] flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <AppIcon name="download" size={15} />
                    <span>تصدير كشف التسويات</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Real-time Trust Ribbon */}
            <div className="bg-[#F0F3FF] rounded-xl px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11.5px]">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#003D60] whitespace-nowrap">
                <AppIcon name="verified" size={14} />
                <span>تحديثات آنية ومباشرة • منصة أثر</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#41474E]">
                <AppIcon name="lock" size={13} className="text-[#00696D]" />
                <span>لا يتم تحصيل أي رسوم نقدية من المرضى — التحويلات البنكية تتم مباشرة إلى حساب المنشأة بعد اعتماد القسيمة.</span>
              </span>
            </div>
          </motion.section>

          {/* Section 2: 4 KPI Metrics */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* Metric 1 */}
            <div className="bg-white rounded-2xl p-4 shadow-xs border border-[#D8E3FB]/60 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[#41474E]">إجمالي التسويات المعتمدة</span>
                <div className="w-10 h-10 rounded-xl bg-[#CDE5FF] text-[#003D60] flex items-center justify-center shrink-0">
                  <AppIcon name="payments" size={18} />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span className="font-numeral-md text-[22px] font-bold text-[#003D60] leading-none">
                    {totalSettledAmount.toLocaleString('en-US')}
                  </span>
                  <span className="text-[12px] text-[#41474E]">ل.س</span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-[#00696D]">+18.4% هذا الشهر</span>
                  <span className="text-[#72787F]">مباشر للمشفى</span>
                </div>
              </div>
            </div>

            {/* Metric 2 */}
            <div className="bg-white rounded-2xl p-4 shadow-xs border border-[#D8E3FB]/60 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[#41474E]">قسائم قيد التنفيذ</span>
                <div className="w-10 h-10 rounded-xl bg-[#94F2F7] text-[#00696D] flex items-center justify-center shrink-0">
                  <AppIcon name="qr_code" size={18} />
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-numeral-md text-[28px] font-bold text-[#00696D] leading-none">
                    {activePendingCount}
                  </span>
                  <span className="text-[12px] text-[#41474E]">حالات نشطة</span>
                </div>
                <div className="flex items-center justify-between gap-1 text-[11px] font-semibold">
                  <span className="px-2 py-0.5 rounded bg-[#FFDEA1] text-[#684C00]">
                    أولوية عاجلة
                  </span>
                  <span className="text-[#72787F]">جاهزة للمسح</span>
                </div>
              </div>
            </div>

            {/* Metric 3 */}
            <div className="bg-white rounded-2xl p-4 shadow-xs border border-[#D8E3FB]/60 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[#41474E]">العمليات المنجزة</span>
                <div className="w-10 h-10 rounded-xl bg-[#DEE8FF] text-[#003D60] flex items-center justify-center shrink-0">
                  <AppIcon name="fact_check" size={18} />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-numeral-md text-[28px] font-bold text-[#111C2D] leading-none">
                    {48 + vouchers.filter((v) => v.status === 'تمت التسوية').length - 1}
                  </span>
                  <span className="text-[12px] text-[#41474E]">عملية</span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-[#00696D] inline-flex items-center gap-1">
                    <AppIcon name="check_circle" size={12} />
                    <span>مكتملة وموثقة</span>
                  </span>
                  <span className="text-[#72787F]">آخر 30 يوماً</span>
                </div>
              </div>
            </div>

            {/* Metric 4 */}
            <div className="bg-white rounded-2xl p-4 shadow-xs border border-[#D8E3FB]/60 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[#41474E]">المستحقات قيد التحويل</span>
                <div className="w-10 h-10 rounded-xl bg-[#FFDEA1] text-[#4C3600] flex items-center justify-center shrink-0">
                  <AppIcon name="schedule" size={18} />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span className="font-numeral-md text-[22px] font-bold text-[#4C3600] leading-none">
                    65,000,000
                  </span>
                  <span className="text-[12px] text-[#41474E]">ل.س</span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-[#41474E]">خلال 48 ساعة</span>
                  <span className="text-[#00696D]">مجدولة</span>
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Fast Patient Verification & QR Voucher Redemption */}
          <section
            id="partner-scanner"
            className="bg-white rounded-2xl shadow-xs border border-[#D8E3FB]/60 p-6 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-headline-sm text-[20px] font-semibold text-[#111C2D] flex items-center gap-2">
                  <AppIcon name="qr_code_scanner" size={20} className="text-[#00696D]" />
                  <span>التحقق الفوري من القسيمة الجراحية الذكية</span>
                </h2>
                <p className="text-[12.5px] text-[#41474E]">
                  امسح رمز QR الخاص بالمريض أو أدخل رقم القسيمة للتحقق من التغطية وتأكيد القبول السريري.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F0F3FF] text-[#00696D] text-[11.5px] font-semibold whitespace-nowrap self-start sm:self-center">
                <AppIcon name="lock" size={13} />
                <span>تشفير لحظي • منع الاستخدام المكرر</span>
              </span>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
              {/* Scanner Input & Controls (5 cols) */}
              <div className="xl:col-span-5 bg-[#F0F3FF] rounded-2xl p-4 flex flex-col justify-between gap-4">
                <form onSubmit={handleVerifyVoucher} className="space-y-2">
                  <label
                    htmlFor="voucher-code-input"
                    className="text-[13px] font-semibold text-[#111C2D] block"
                  >
                    أدخل رقم القسيمة أو امسح رمز QR
                  </label>
                  <div className="relative flex items-center">
                    <input
                      ref={scanInputRef}
                      id="voucher-code-input"
                      type="text"
                      dir="ltr"
                      value={scanInput}
                      onChange={(e) => {
                        setScanInput(e.target.value.toUpperCase());
                        if (scanError) setScanError('');
                      }}
                      placeholder="ATH-VCH-8491-SY"
                      className="w-full h-12 rounded-xl bg-white pr-3.5 pl-20 text-right font-numeral-md text-[14px] text-[#111C2D] focus:outline-none focus:ring-2 focus:ring-[#00696D]/30"
                    />
                    <button
                      type="submit"
                      className="absolute left-2 h-8 px-3.5 rounded-lg bg-[#003D60] hover:bg-[#20547A] text-white text-[12px] font-semibold transition-colors cursor-pointer"
                    >
                      تحقق
                    </button>
                  </div>
                  {scanError && (
                    <p className="text-[11.5px] font-semibold text-[#BA1A1A]">{scanError}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {vouchers.slice(0, 3).map((v) => (
                      <button
                        key={v.code}
                        type="button"
                        onClick={() => {
                          setScanInput(v.code);
                          handleVerifyVoucher(undefined, v.code);
                        }}
                        className={`px-2 py-0.5 rounded-md font-numeral-md text-[10.5px] font-semibold transition-colors cursor-pointer ${
                          activeVoucher.code === v.code
                            ? 'bg-[#003D60] text-white'
                            : 'bg-white text-[#41474E] hover:bg-[#DEE8FF]'
                        }`}
                      >
                        {v.code}
                      </button>
                    ))}
                  </div>
                </form>

                {/* Visual QR Scanner Simulation Frame */}
                <div className="bg-white rounded-xl p-5 flex flex-col items-center justify-center gap-3">
                  <div className="relative w-40 h-36 flex items-center justify-center">
                    <span className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-[#00696D] rounded-tr-lg" />
                    <span className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-[#00696D] rounded-tl-lg" />
                    <span className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-[#00696D] rounded-br-lg" />
                    <span className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-[#00696D] rounded-bl-lg" />

                    <div className="w-16 h-16 rounded-lg bg-[#F0F3FF] flex items-center justify-center text-[#003D60]">
                      <AppIcon name="qr_code" size={44} />
                    </div>

                    <motion.div
                      animate={{y: isScanningAnim ? [-45, 45, -45] : [-38, 38, -38]}}
                      transition={{
                        duration: isScanningAnim ? 0.45 : 2.8,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="absolute left-2 right-2 h-0.5 bg-[#00696D] shadow-[0_0_12px_#00696D]"
                    />
                  </div>
                  <p className="text-[11px] font-semibold text-[#41474E] text-center">
                    ضع رمز القسيمة الذكية داخل الإطار للمسح التلقائي
                  </p>
                </div>

                {/* Controls Row */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSimulateCameraScan}
                    className="flex-1 h-11 rounded-xl bg-[#DEE8FF] hover:bg-[#CDE5FF] text-[#111C2D] text-[13px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <AppIcon name="photo_camera" size={16} />
                    <span>محاكاة مسح بالكاميرا</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScanInput('');
                      setScanError('');
                      scanInputRef.current?.focus();
                    }}
                    title="مسح الحقل"
                    className="w-11 h-11 rounded-xl bg-[#DEE8FF] hover:bg-[#CDE5FF] text-[#111C2D] flex items-center justify-center cursor-pointer"
                  >
                    <AppIcon name="refresh" size={16} />
                  </button>
                </div>
              </div>

              {/* Live Validation Preview Dossier Card (7 cols) */}
              <div className="xl:col-span-7 relative bg-[#F9F9FF] rounded-2xl p-6 border border-[#D8E3FB] flex flex-col justify-between gap-4 overflow-hidden">
                <div className="pointer-events-none absolute top-0 left-0 w-32 h-32 rounded-br-full bg-[#94F2F7]/25" />

                <div className="relative z-10 space-y-4">
                  {/* Result Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#DEE8FF]">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#94F2F7] text-[#00696D] flex items-center justify-center shrink-0">
                        <AppIcon name="check" size={18} />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-[#00696D]">
                          {activeVoucher.status === 'بانتظار القبول'
                            ? 'قسيمة صالحة وجاهزة للاعتماد'
                            : `الحالة الحالية: ${activeVoucher.status}`}
                        </p>
                        <h3 className="text-[18px] sm:text-[20px] font-semibold text-[#111C2D]">
                          {activeVoucher.specialty}
                        </h3>
                      </div>
                    </div>
                    <div className="text-left">
                      <span className="inline-block px-2.5 py-0.5 rounded bg-[#94F2F7] text-[#002021] font-numeral-md text-[11.5px] font-bold">
                        {activeVoucher.code}
                      </span>
                      <p className="text-[11px] text-[#72787F] font-semibold mt-0.5">
                        صالحة حتى {activeVoucher.validUntil}
                      </p>
                    </div>
                  </div>

                  {/* 3-Card Patient Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-white rounded-xl p-3 space-y-1">
                      <p className="text-[11px] font-semibold text-[#41474E]">بيانات المستفيد</p>
                      <p className="text-[15px] font-semibold text-[#111C2D]">
                        {activeVoucher.patientName}
                      </p>
                      <p className="text-[11px] font-numeral-md text-[#72787F]">
                        {activeVoucher.nationalIdMasked}
                      </p>
                    </div>
                    <div className="bg-white rounded-xl p-3 space-y-1">
                      <p className="text-[11px] font-semibold text-[#41474E]">قيمة التغطية</p>
                      <p className="font-numeral-md text-[20px] font-bold text-[#00696D] leading-tight">
                        {activeVoucher.totalAmount.toLocaleString('en-US')}
                      </p>
                      <p className="text-[11px] text-[#00696D] font-semibold">ل.س (تغطية 100%)</p>
                    </div>
                    <div className="bg-white rounded-xl p-3 space-y-1">
                      <p className="text-[11px] font-semibold text-[#41474E]">التدخل الجراحي</p>
                      <p className="text-[13.5px] font-bold text-[#003D60] leading-snug">
                        {activeVoucher.procedure}
                      </p>
                    </div>
                  </div>

                  {/* Cost Breakdown Box */}
                  <div className="bg-white rounded-xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="font-semibold text-[#111C2D]">
                        تفصيل التغطية المالية المعتمدة من أثر
                      </span>
                      <span className="font-semibold text-[#00696D]">لا يتحمل المريض أي مبلغ</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        {label: 'التخدير والعمليات', val: activeVoucher.breakdown.anesthesiaAndOR},
                        {label: 'المستلزمات الطبية', val: activeVoucher.breakdown.medicalSupplies},
                        {label: 'الإقامة السريرية', val: activeVoucher.breakdown.inpatientStay},
                        {label: 'الفحوصات والأشعة', val: activeVoucher.breakdown.labsAndImaging},
                      ].map((part) => (
                        <div
                          key={part.label}
                          className="bg-[#F0F3FF] rounded-lg p-2.5 text-center space-y-1"
                        >
                          <p className="text-[11px] font-semibold text-[#72787F]">{part.label}</p>
                          <p className="font-numeral-md text-[12.5px] font-bold text-[#003D60]">
                            {part.val.toLocaleString('en-US')}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Confirmation Action Bottom */}
                <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#DEE8FF]">
                  <p className="text-[11.5px] font-semibold text-[#41474E] flex items-center gap-1.5">
                    <AppIcon name="verified_user" size={15} className="text-[#00696D]" />
                    <span>تأكيد القبول يفعّل المطالبة المالية مباشرة في سجل التسويات.</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => handleRedeemVoucher(activeVoucher.code)}
                    disabled={activeVoucher.status === 'تمت التسوية'}
                    className="px-6 h-12 rounded-xl bg-[#FFDEA1] hover:bg-[#F2BF50] disabled:bg-[#DEE8FF] disabled:text-[#72787F] text-[#261900] font-bold text-[14.5px] shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                  >
                    <AppIcon name="check_circle" size={18} />
                    <span>
                      {activeVoucher.status === 'بانتظار القبول'
                        ? 'تأكيد قبول المريض وبدء العلاج'
                        : activeVoucher.status === 'قيد العلاج'
                          ? 'مفعّلة • قيد العلاج'
                          : activeVoucher.status === 'مكتمل وبانتظار التقرير'
                            ? 'بانتظار رفع تقرير الخروج'
                            : 'تمت التسوية بالكامل'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Section 4: Active Clinical Referrals & Tracking */}
          <section
            id="partner-referrals"
            className="bg-white rounded-2xl shadow-xs border border-[#D8E3FB]/60 p-6 space-y-5"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-headline-sm text-[20px] font-semibold text-[#111C2D]">
                  التحويلات والحالات الجراحية المحالة
                </h2>
                <p className="text-[12.5px] text-[#41474E]">
                  متابعة فورية لجميع القسائم النشطة والعمليات المجدولة وتقارير الإنجاز المرتبطة بها.
                </p>
              </div>

              {/* Category Filter Tabs */}
              <div className="bg-[#F0F3FF] rounded-xl p-1.5 flex flex-wrap items-center gap-1">
                {referralTabs.map((tab) => {
                  const isSelected = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setActiveTab(tab)}
                      className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-[#003D60] text-white shadow-xs'
                          : 'text-[#41474E] hover:bg-white/70'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse min-w-[780px]">
                <thead>
                  <tr className="bg-[#F0F3FF] text-[#41474E] text-[12.5px] font-bold">
                    <th className="py-3.5 px-4 rounded-r-xl whitespace-nowrap">رقم القسيمة</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">المريض / التخصص</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">التدخل الجراحي</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">الأولوية</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">قيمة التغطية</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">الحالة</th>
                    <th className="py-3.5 px-4 rounded-l-xl text-center whitespace-nowrap">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7EEFF] text-[13px]">
                  {filteredVouchers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-[#72787F]">
                        لا توجد حالات مطابقة للبحث أو التصنيف المحدد.
                      </td>
                    </tr>
                  ) : (
                    filteredVouchers.map((row) => (
                      <tr key={row.code} className="hover:bg-[#F9F9FF] transition-colors">
                        <td className="py-4 px-4 whitespace-nowrap">
                          <div className="font-numeral-md font-bold text-[#003D60] flex items-center gap-1.5">
                            <AppIcon name="qr_code" size={14} className="text-[#00696D]" />
                            <span>{row.code}</span>
                          </div>
                          <p className="text-[11px] text-[#72787F] mt-0.5">{row.appointment}</p>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <p className="font-bold text-[#111C2D]">{row.patientName}</p>
                          <p className="text-[11px] text-[#72787F] mt-0.5">{row.specialty}</p>
                        </td>
                        <td className="py-4 px-4 min-w-[190px]">
                          <span className="inline-block px-2 py-0.5 rounded bg-[#DEE8FF] text-[#003D60] text-[11.5px] font-semibold">
                            {row.procedure}
                          </span>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span className="font-semibold text-[#111C2D]">{row.priority}</span>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <p className="font-numeral-md font-bold text-[#00696D]">
                            {row.totalAmount.toLocaleString('en-US')} ل.س
                          </p>
                          <p className="text-[11px] text-[#00696D]">مغطى 100%</p>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${getStatusBadgeClasses(row.status)}`}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
                            <span>{row.status}</span>
                          </span>
                        </td>
                        <td className="py-4 px-4 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setDetailVoucher(row)}
                              className="px-3 py-1.5 rounded-lg bg-[#E7EEFF] hover:bg-[#CDE5FF] text-[#003D60] text-[11.5px] font-semibold transition-colors cursor-pointer"
                            >
                              التفاصيل
                            </button>
                            {row.status === 'مكتمل وبانتظار التقرير' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setUploadCaseCode(row.code);
                                  scrollToSection('partner-uploader', 'uploader');
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#94F2F7] hover:bg-[#70E5EC] text-[#002021] text-[11.5px] font-semibold transition-colors cursor-pointer"
                              >
                                رفع التقرير
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Section 5: Direct Financial Settlement Ledger (7 cols) & Medical Report Uploader (5 cols) */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            {/* Financial Ledger */}
            <div
              id="partner-ledger"
              className="xl:col-span-7 bg-white rounded-2xl shadow-xs border border-[#D8E3FB]/60 p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-[19px] font-semibold text-[#111C2D] flex items-center gap-2">
                      <AppIcon name="account_balance" size={19} className="text-[#003D60]" />
                      <span>التسويات والتحويلات البنكية المباشرة</span>
                    </h3>
                    <p className="text-[12px] text-[#41474E]">
                      متابعة فورية لمستحقات المشفى المحوّلة والمجدولة دون أي وسطاء نقديين.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#94F2F7] text-[#002021] text-[11px] font-semibold whitespace-nowrap">
                    حساب بنكي موثق ومفعّل
                  </span>
                </div>

                <div className="space-y-3">
                  {claims.map((claim) => {
                    const iconStyle =
                      claim.status === 'مكتملة ومحوّلة'
                        ? 'bg-[#00696D] text-white'
                        : claim.status === 'معتمدة ومجدولة'
                          ? 'bg-[#FFDEA1] text-[#4C3600]'
                          : 'bg-[#DEE8FF] text-[#003D60]';
                    const badgeStyle =
                      claim.status === 'مكتملة ومحوّلة'
                        ? 'bg-[#94F2F7] text-[#002021]'
                        : claim.status === 'معتمدة ومجدولة'
                          ? 'bg-[#FFDEA1] text-[#261900]'
                          : 'bg-[#D8E3FB] text-[#003D60]';

                    return (
                      <div
                        key={claim.id}
                        className="bg-[#F0F3FF] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconStyle}`}
                          >
                            <AppIcon
                              name={
                                claim.status === 'مكتملة ومحوّلة'
                                  ? 'check_circle'
                                  : claim.status === 'معتمدة ومجدولة'
                                    ? 'schedule'
                                    : 'fact_check'
                              }
                              size={18}
                            />
                          </div>
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-[15px] font-bold text-[#111C2D]">{claim.title}</p>
                              <span
                                className={`px-2 py-0.5 rounded text-[11px] font-semibold ${badgeStyle}`}
                              >
                                {claim.status}
                              </span>
                            </div>
                            <p className="text-[12px] text-[#41474E]">{claim.note}</p>
                            <p className="text-[11px] font-numeral-md text-[#72787F]">
                              المرجع: {claim.reference} • {claim.date}
                            </p>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                          <div className="text-left sm:text-left">
                            <p className="font-numeral-md text-[20px] font-bold text-[#003D60] leading-none">
                              {claim.amount.toLocaleString('en-US')}
                            </p>
                            <p className="text-[11px] text-[#41474E] mt-0.5">ل.س</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDownloadClaimReceipt(claim)}
                            className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#00696D] hover:text-[#003D60] cursor-pointer whitespace-nowrap"
                          >
                            <AppIcon name="download" size={13} />
                            <span>إيصال التحويل</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-[#F0F3FF] flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11.5px] font-semibold text-[#41474E]">
                  جميع التحويلات موثقة في سجل الحوكمة والرقابة المالية المستقلة.
                </span>
                <button
                  type="button"
                  onClick={handleExportLedger}
                  className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#003D60] hover:underline cursor-pointer whitespace-nowrap"
                >
                  <AppIcon name="download" size={14} />
                  <span>تنزيل كشف الحساب الكامل</span>
                </button>
              </div>
            </div>

            {/* Medical Report & Discharge Uploader */}
            <form
              id="partner-uploader"
              onSubmit={handleSubmitReport}
              className="xl:col-span-5 bg-white rounded-2xl shadow-xs border border-[#D8E3FB]/60 p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-[18px] font-bold text-[#111C2D] flex items-center gap-2">
                    <AppIcon name="upload_file" size={19} className="text-[#00696D]" />
                    <span>رفع تقرير الإنجاز والخروج الطبي</span>
                  </h3>
                  <p className="text-[12px] text-[#41474E]">
                    أرفق التقرير الجراحي النهائي وملخص خروج المريض لإتمام اعتماد الصرف المباشر.
                  </p>
                </div>

                {/* Case Selector */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="partner-upload-case"
                    className="text-[12px] font-semibold text-[#111C2D] block"
                  >
                    اختر القسيمة المرتبطة
                  </label>
                  <select
                    id="partner-upload-case"
                    value={uploadCaseCode}
                    onChange={(e) => setUploadCaseCode(e.target.value)}
                    className="w-full h-11 rounded-xl bg-[#F0F3FF] px-3 text-[12.5px] text-[#111C2D] focus:outline-none focus:ring-2 focus:ring-[#00696D]/30 cursor-pointer"
                  >
                    {vouchers.map((v) => (
                      <option key={v.code} value={v.code}>
                        {v.code} — {v.specialty} ({v.status})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Drag & Drop Zone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setUploadDragging(true);
                  }}
                  onDragLeave={() => setUploadDragging(false)}
                  onDrop={handleDropReport}
                  onClick={() => uploadInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      uploadInputRef.current?.click();
                    }
                  }}
                  className={`rounded-2xl p-6 text-center flex flex-col items-center justify-center gap-2 border-2 border-dashed transition-colors cursor-pointer ${
                    uploadDragging
                      ? 'bg-[#DEE8FF] border-[#00696D]'
                      : 'bg-[#F0F3FF]/60 border-[#C1C7CF] hover:border-[#00696D]'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-[#94F2F7] text-[#00696D] flex items-center justify-center">
                    <AppIcon name="upload_file" size={22} />
                  </div>
                  <p className="text-[13.5px] font-semibold text-[#111C2D]">
                    اسحب وأفلت تقرير الخروج هنا
                  </p>
                  <p className="text-[11px] font-semibold text-[#72787F]">
                    PDF, JPG, PNG — حتى 10 ميغابايت
                  </p>
                  <span className="px-3 py-1 rounded bg-[#DEE8FF] text-[#003D60] text-[11px] font-semibold">
                    أو اضغط لاختيار ملف من الجهاز
                  </span>
                  <input
                    ref={uploadInputRef}
                    type="file"
                    accept=".pdf,image/*"
                    onChange={(e) => {
                      acceptReportFile(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </div>

                {/* Progress Preview */}
                {uploadFileName && (
                  <div className="bg-[#F0F3FF] rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11.5px]">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#111C2D] truncate">
                        <AppIcon name="description" size={14} className="text-[#00696D]" />
                        <span className="truncate">{uploadFileName}</span>
                      </span>
                      <span className="font-numeral-md font-bold text-[#00696D] shrink-0">
                        {uploadProgress}% ({uploadFileSize})
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#E7EEFF] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#00696D] transition-all"
                        style={{width: `${uploadProgress}%`}}
                      />
                    </div>
                  </div>
                )}

                {uploadError && (
                  <p className="text-[12px] font-semibold text-[#BA1A1A] bg-[#FFDAD6]/60 rounded-xl px-3 py-2">
                    {uploadError}
                  </p>
                )}
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-[#003D60] hover:bg-[#20547A] text-white font-bold text-[15px] shadow-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <AppIcon name="check_circle" size={18} />
                  <span>اعتماد ورفع تقرير الإنجاز</span>
                </button>
                <p className="text-[11px] font-semibold text-[#72787F] text-center">
                  يُحال التقرير تلقائياً للمراجعة الطبية والرقابة المالية فور الرفع.
                </p>
              </div>
            </form>
          </section>

          {/* Section 6: Medical Partnership Compliance & Accreditations */}
          <section
            id="partner-compliance"
            className="bg-[#F0F3FF] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
          >
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white shadow-xs flex items-center justify-center text-[#003D60] shrink-0">
                <AppIcon name="verified_user" size={24} />
              </div>
              <div className="space-y-1">
                <h4 className="text-[17px] font-bold text-[#111C2D]">
                  الامتثال والحوكمة الطبية المعتمدة
                </h4>
                <p className="text-[12px] text-[#41474E] max-w-xl leading-relaxed">
                  تخضع جميع القسائم الجراحية والتحويلات البنكية لمعايير الشفافية والخصوصية الطبية
                  المعتمدة في الجمهورية العربية السورية بدون أي اقتطاعات من مبلغ التبرع.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {[
                {icon: 'lock', label: 'معيار ISO للخصوصية الطبية'},
                {icon: 'verified', label: 'موافقة الجهات الصحية'},
                {icon: 'balance', label: 'رقابة مالية مباشرة 100%'},
              ].map((badge) => (
                <div
                  key={badge.label}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white shadow-xs text-[11.5px] font-semibold text-[#111C2D]"
                >
                  <AppIcon name={badge.icon} size={14} className="text-[#00696D]" />
                  <span>{badge.label}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* Referral Details Modal */}
      {detailVoucher && (
        <div
          className="fixed inset-0 z-50 bg-[#111C2D]/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative space-y-4">
            <button
              type="button"
              onClick={() => setDetailVoucher(null)}
              aria-label="إغلاق"
              className="absolute top-4 left-4 w-8 h-8 rounded-full bg-[#F0F3FF] hover:bg-[#DEE8FF] flex items-center justify-center text-[#41474E] cursor-pointer"
            >
              <AppIcon name="close" size={16} />
            </button>
            <div className="pl-8 space-y-1">
              <span className="font-numeral-md text-[11.5px] font-bold text-[#00696D]">
                {detailVoucher.code}
              </span>
              <h3 className="text-[18px] font-extrabold text-[#003D60]">
                {detailVoucher.specialty}
              </h3>
            </div>
            <div className="bg-[#F0F3FF] rounded-xl p-4 space-y-2 text-[12.5px]">
              <div className="flex justify-between gap-2">
                <span className="text-[#41474E]">التدخل:</span>
                <span className="font-bold text-[#111C2D] text-left">{detailVoucher.procedure}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#41474E]">المريض:</span>
                <span className="font-semibold text-[#111C2D]">{detailVoucher.patientName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#41474E]">قيمة التغطية:</span>
                <span className="font-numeral-md font-bold text-[#00696D]">
                  {detailVoucher.totalAmount.toLocaleString('en-US')} ل.س
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#41474E]">الموعد:</span>
                <span className="font-semibold text-[#111C2D]">{detailVoucher.appointment}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const code = detailVoucher.code;
                  setDetailVoucher(null);
                  setScanInput(code);
                  handleVerifyVoucher(undefined, code);
                  scrollToSection('partner-scanner', 'scanner');
                }}
                className="flex-1 h-11 rounded-xl bg-[#003D60] hover:bg-[#20547A] text-white font-bold text-[13.5px] cursor-pointer"
              >
                فتح في الماسح
              </button>
              <button
                type="button"
                onClick={() => setDetailVoucher(null)}
                className="px-5 h-11 rounded-xl bg-[#E7EEFF] hover:bg-[#DEE8FF] text-[#003D60] font-bold text-[13.5px] cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{opacity: 0, y: 20, scale: 0.96}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 16, scale: 0.96}}
            className="fixed bottom-6 left-6 z-50 bg-[#263143] text-[#ECF1FF] px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2.5 text-[12.5px] font-semibold max-w-sm"
          >
            <AppIcon name="check_circle" size={18} className="text-[#00696D]" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
