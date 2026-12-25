import {AnimatePresence, motion} from 'motion/react';
import {useEffect, useMemo, useRef, useState} from 'react';
import {ATHAR_LOGO_URL} from '../data/atharData';
import {
  CharityJoinRequest,
  loadCharityRequests,
  updateCharityRequestStatus,
} from '../data/charityRequests';
import {
  loadPartnerRequests,
  PartnerJoinRequest,
  PartnerRequestStatus,
  updatePartnerRequestStatus,
} from '../data/partnerRequests';
import {LanguageToggle, useLanguage} from '../i18n/LanguageContext';
import {AppIcon} from './AppIcon';

type AdminNavSection =
  | 'overview'
  | 'analytics'
  | 'hospitals'
  | 'charities'
  | 'governance'
  | 'audit'
  | 'settings';

type GovernanceTab = 'hospitals' | 'charities' | 'accounts' | 'approved';
type FilterTab = 'all' | PartnerRequestStatus;
type ChartRange = '6m' | 'q4';
type AuditFilter = 'all' | 'financial' | 'approval' | 'alert';

interface NormalizedRequestItem {
  id: string;
  entityType: 'hospitals' | 'charities';
  requestCode: string;
  name: string;
  city: string;
  licenseNumber: string;
  categoryLabel: string;
  phone: string;
  email: string;
  submittedAt: string;
  status: PartnerRequestStatus;
  reviewedAt?: string;
  accreditationCode?: string;
  rejectionReason?: string;
}

interface GovernanceAccount {
  id: string;
  code: string;
  name: string;
  email: string;
  role: string;
  entity: string;
  city: string;
  lastActive: string;
  status: 'active' | 'review' | 'suspended';
  flagged?: boolean;
  flagReason?: string;
}

interface AuditEntry {
  id: string;
  category: 'financial' | 'approval' | 'alert';
  title: string;
  detail: string;
  actor: string;
  time: string;
  tone: 'teal' | 'info' | 'alert' | 'warning';
}

interface AdminDashboardPageProps {
  onOpenMedicalPartner: () => void;
  onOpenCharityPortal?: () => void;
  onBackToHome: () => void;
  onOpenSupport: () => void;
}

const CHART_DATA: Record<
  ChartRange,
  Array<{month: string; inflow: number; outflow: number; forecast?: boolean}>
> = {
  '6m': [
    {month: 'تموز', inflow: 680, outflow: 590},
    {month: 'آب', inflow: 740, outflow: 645},
    {month: 'أيلول', inflow: 820, outflow: 710},
    {month: 'تشرين 1', inflow: 910, outflow: 795},
    {month: 'تشرين 2*', inflow: 980, outflow: 860, forecast: true},
    {month: 'كانون 1*', inflow: 1060, outflow: 920, forecast: true},
  ],
  q4: [
    {month: 'تشرين 1', inflow: 910, outflow: 795},
    {month: 'أسبوع 2', inflow: 240, outflow: 210},
    {month: 'أسبوع 3', inflow: 275, outflow: 245},
    {month: 'تشرين 2', inflow: 310, outflow: 268},
    {month: 'كانون 1*', inflow: 345, outflow: 295, forecast: true},
    {month: 'توقع الإغلاق*', inflow: 390, outflow: 330, forecast: true},
  ],
};

const SPECIALTY_BREAKDOWN = [
  {label: 'جراحة القلب', pct: 34, amount: '1.64B ل.س', color: '#003D60'},
  {label: 'الأورام', pct: 28, amount: '1.35B ل.س', color: '#00696D'},
  {label: 'غسيل الكلى', pct: 22, amount: '1.06B ل.س', color: '#F2BF50'},
  {label: 'الأذن والأطفال', pct: 16, amount: '770M ل.س', color: '#72787F'},
];

const INITIAL_ACCOUNTS: GovernanceAccount[] = [
  {
    id: 'acc-1',
    code: 'USR-ADM-01',
    name: 'د. ريم الخطيب',
    email: 'r.khatib@athar-sy.org',
    role: 'مديرة التدقيق السريري',
    entity: 'لجنة الاعتماد المركزية',
    city: 'دمشق',
    lastActive: 'منذ 4 دقائق',
    status: 'active',
  },
  {
    id: 'acc-2',
    code: 'USR-FIN-04',
    name: 'أ. طارق العلي',
    email: 't.ali@athar-sy.org',
    role: 'مراقب الضمان البنكي',
    entity: 'إدارة التسويات المالية',
    city: 'دمشق',
    lastActive: 'منذ 12 دقيقة',
    status: 'active',
  },
  {
    id: 'acc-3',
    code: 'USR-HSP-19',
    name: 'مشفى الشام التخصصي',
    email: 'billing@alsham-hosp.sy',
    role: 'مفوّض شريك طبي',
    entity: 'قسم الفوترة والقبول',
    city: 'حلب',
    lastActive: 'منذ 26 دقيقة',
    status: 'review',
    flagged: true,
    flagReason: 'محاولة رفع فاتورة علاجية بمبلغ يختلف عن التسعيرة المعتمدة بنسبة 14%.',
  },
  {
    id: 'acc-4',
    code: 'USR-CHR-08',
    name: 'م. سامر الحسن',
    email: 's.hassan@nour-charity.sy',
    role: 'منسق بحث اجتماعي',
    entity: 'جمعية نور للرعاية الصحية',
    city: 'حمص',
    lastActive: 'منذ ساعة',
    status: 'active',
  },
  {
    id: 'acc-5',
    code: 'USR-AUD-03',
    name: 'أ. ليلى منصور',
    email: 'l.mansour@athar-sy.org',
    role: 'مدققة امتثال خارجية',
    entity: 'مكتب الرقابة المستقلة',
    city: 'اللاذقية',
    lastActive: 'منذ 3 ساعات',
    status: 'active',
  },
  {
    id: 'acc-6',
    code: 'USR-HSP-22',
    name: 'مركز النور للجراحة',
    email: 'ops@alnoor-center.sy',
    role: 'مفوّض شريك طبي',
    entity: 'وحدة القبول الطبي',
    city: 'طرطوس',
    lastActive: 'منذ يومين',
    status: 'suspended',
  },
];

const INITIAL_AUDIT_LOG: AuditEntry[] = [
  {
    id: 'aud-1',
    category: 'financial',
    title: 'تحويل بنكي مباشر معتمد — عملية جراحة قلب',
    detail: 'تم تحويل مبلغ 42,500,000 ل.س من حساب الضمان إلى مشفى المواساة الجامعي بعد توثيق محضر الجراحة.',
    actor: 'نظام التسوية الآلي',
    time: 'منذ 8 دقائق',
    tone: 'teal',
  },
  {
    id: 'aud-2',
    category: 'approval',
    title: 'اعتماد ملف بحثي اجتماعي بدرجة أولوية A+',
    detail: 'أتمّت جمعية البر والخدمات توثيق الزيارة الميدانية للحالة رقم #ATH-2026-884 بموافقة مزدوجة.',
    actor: 'د. ريم الخطيب',
    time: 'منذ 24 دقيقة',
    tone: 'info',
  },
  {
    id: 'aud-3',
    category: 'alert',
    title: 'تنبيه امتثال: تفاوت في تسعيرة فاتورة مستشفى',
    detail: 'تم إيقاف صرف الفاتورة رقم INV-4920 مؤقتاً (مشفى الشام التخصصي - حلب) لحين مطابقة اللجنة الطبية.',
    actor: 'درع التدقيق المالي',
    time: 'منذ 41 دقيقة',
    tone: 'alert',
  },
  {
    id: 'aud-4',
    category: 'alert',
    title: 'تذكير حوكمة: انتهاء صلاحية ترخيص قريب',
    detail: 'يتبقى 14 يوماً على تجديد شهادة الاعتماد الصحي لمركزين طبيين ضمن محافظة حماة.',
    actor: 'رادار التراخيص',
    time: 'منذ ساعتين',
    tone: 'warning',
  },
];

const INTEGRATIONS = [
  {
    id: 'int-moh',
    name: 'وزارة الصحة السورية',
    subtitle: 'التحقق من التراخيص الطبية',
    status: 'متصل',
    icon: 'local_hospital',
  },
  {
    id: 'int-cbs',
    name: 'مصرف سوريا المركزي',
    subtitle: 'مطابقة حسابات الضمان',
    status: 'متصل',
    icon: 'account_balance',
  },
  {
    id: 'int-mosa',
    name: 'الشؤون الاجتماعية',
    subtitle: 'اعتماد قيد الجمعيات الخيرية',
    status: 'متصل',
    icon: 'handshake',
  },
  {
    id: 'int-audit',
    name: 'التدقيق الشرعي المستقل',
    subtitle: 'رقابة مصارف الزكاة والعلاج',
    status: 'نشط',
    icon: 'balance',
  },
];

function normalizeHospital(item: PartnerJoinRequest): NormalizedRequestItem {
  return {
    id: item.id,
    entityType: 'hospitals',
    requestCode: item.requestCode,
    name: item.hospitalName,
    city: item.city,
    licenseNumber: item.licenseNumber,
    categoryLabel: item.tier,
    phone: item.phone,
    email: item.email,
    submittedAt: item.submittedAt,
    status: item.status,
    reviewedAt: item.reviewedAt,
    accreditationCode: item.accreditationCode,
    rejectionReason: item.rejectionReason,
  };
}

function normalizeCharity(item: CharityJoinRequest): NormalizedRequestItem {
  return {
    id: item.id,
    entityType: 'charities',
    requestCode: item.requestCode,
    name: item.charityName,
    city: item.city,
    licenseNumber: item.licenseNumber,
    categoryLabel: item.category,
    phone: item.phone,
    email: item.email,
    submittedAt: item.submittedAt,
    status: item.status,
    reviewedAt: item.reviewedAt,
    accreditationCode: item.accreditationCode,
    rejectionReason: item.rejectionReason,
  };
}

function formatNowTime(): string {
  try {
    return new Intl.DateTimeFormat('ar-SY', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date());
  } catch {
    return 'الآن';
  }
}

export function AdminDashboardPage({
  onOpenMedicalPartner,
  onOpenCharityPortal,
  onBackToHome,
  onOpenSupport,
}: AdminDashboardPageProps) {
  const {dir} = useLanguage();
  const [activeNav, setActiveNav] = useState<AdminNavSection>('overview');
  const [governanceTab, setGovernanceTab] = useState<GovernanceTab>('hospitals');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [seenAlertCount, setSeenAlertCount] = useState(0);

  const [hospitalRequests, setHospitalRequests] = useState<PartnerJoinRequest[]>(() =>
    loadPartnerRequests(),
  );
  const [charityRequests, setCharityRequests] = useState<CharityJoinRequest[]>(() =>
    loadCharityRequests(),
  );
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [chartRange, setChartRange] = useState<ChartRange>('6m');
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  const [accounts, setAccounts] = useState<GovernanceAccount[]>(INITIAL_ACCOUNTS);
  const [accountsPage, setAccountsPage] = useState(1);
  const accountsPerPage = 4;

  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>(INITIAL_AUDIT_LOG);
  const [auditFilter, setAuditFilter] = useState<AuditFilter>('all');

  const [toggles, setToggles] = useState({
    zeroCashMandatory: true,
    dualClinicalAudit: true,
    adminTwoFactor: true,
  });

  const [emergencyFreeze, setEmergencyFreeze] = useState(false);
  const [confirmEmergencyModal, setConfirmEmergencyModal] = useState(false);

  const [selectedRequest, setSelectedRequest] = useState<NormalizedRequestItem | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<GovernanceAccount | null>(null);
  const [rejectTarget, setRejectTarget] = useState<NormalizedRequestItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const [toast, setToast] = useState('');
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 3600);
  };

  const pushAudit = (entry: Omit<AuditEntry, 'id' | 'time'>) => {
    setAuditEntries((prev) => [
      {
        ...entry,
        id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        time: `الساعة ${formatNowTime()}`,
      },
      ...prev,
    ]);
  };

  useEffect(() => {
    const syncHospitals = () => setHospitalRequests(loadPartnerRequests());
    const syncCharities = () => setCharityRequests(loadCharityRequests());
    const syncAll = () => {
      syncHospitals();
      syncCharities();
    };
    window.addEventListener('storage', syncAll);
    window.addEventListener('athar-partner-requests-updated', syncHospitals);
    window.addEventListener('athar-charity-requests-updated', syncCharities);
    return () => {
      window.removeEventListener('storage', syncAll);
      window.removeEventListener('athar-partner-requests-updated', syncHospitals);
      window.removeEventListener('athar-charity-requests-updated', syncCharities);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const hospitalStats = useMemo(() => {
    const pending = hospitalRequests.filter((r) => r.status === 'pending').length;
    const approved = hospitalRequests.filter((r) => r.status === 'approved').length;
    const rejected = hospitalRequests.filter((r) => r.status === 'rejected').length;
    return {pending, approved, rejected, total: hospitalRequests.length};
  }, [hospitalRequests]);

  const charityStats = useMemo(() => {
    const pending = charityRequests.filter((r) => r.status === 'pending').length;
    const approved = charityRequests.filter((r) => r.status === 'approved').length;
    const rejected = charityRequests.filter((r) => r.status === 'rejected').length;
    return {pending, approved, rejected, total: charityRequests.length};
  }, [charityRequests]);

  const totalPending = hospitalStats.pending + charityStats.pending;
  const totalApproved = hospitalStats.approved + charityStats.approved;

  const isHospitalView = governanceTab === 'hospitals';
  const isRequestTab = governanceTab === 'hospitals' || governanceTab === 'charities';
  const activeStats = isHospitalView ? hospitalStats : charityStats;

  const allNormalizedHospitals = useMemo(
    () => hospitalRequests.map(normalizeHospital),
    [hospitalRequests],
  );
  const allNormalizedCharities = useMemo(
    () => charityRequests.map(normalizeCharity),
    [charityRequests],
  );

  const activeNormalized = useMemo<NormalizedRequestItem[]>(() => {
    return isHospitalView ? allNormalizedHospitals : allNormalizedCharities;
  }, [isHospitalView, allNormalizedHospitals, allNormalizedCharities]);

  const filteredRequests = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return activeNormalized.filter((r) => {
      if (filterTab !== 'all' && r.status !== filterTab) return false;
      if (!q) return true;
      return `${r.requestCode} ${r.name} ${r.city} ${r.licenseNumber} ${r.email} ${r.phone} ${r.categoryLabel}`
        .toLowerCase()
        .includes(q);
    });
  }, [activeNormalized, filterTab, searchTerm]);

  const filteredAccounts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (!q) return true;
      return `${acc.code} ${acc.name} ${acc.email} ${acc.role} ${acc.entity} ${acc.city}`
        .toLowerCase()
        .includes(q);
    });
  }, [accounts, searchTerm]);

  const totalAccountPages = Math.max(1, Math.ceil(filteredAccounts.length / accountsPerPage));
  const paginatedAccounts = useMemo(() => {
    const safePage = Math.min(accountsPage, totalAccountPages);
    const start = (safePage - 1) * accountsPerPage;
    return filteredAccounts.slice(start, start + accountsPerPage);
  }, [filteredAccounts, accountsPage, totalAccountPages]);

  const allApprovedEntities = useMemo(
    () => [
      ...allNormalizedHospitals.filter((r) => r.status === 'approved'),
      ...allNormalizedCharities.filter((r) => r.status === 'approved'),
    ],
    [allNormalizedHospitals, allNormalizedCharities],
  );

  const filteredAuditEntries = useMemo(() => {
    if (auditFilter === 'all') return auditEntries;
    return auditEntries.filter((e) => e.category === auditFilter);
  }, [auditEntries, auditFilter]);

  const flaggedAccountsCount = useMemo(
    () => accounts.filter((a) => a.flagged || a.status === 'review').length,
    [accounts],
  );
  const totalAlerts = totalPending + flaggedAccountsCount;
  const unreadAlertsCount = Math.max(0, totalAlerts - seenAlertCount);

  useEffect(() => {
    setSeenAlertCount((prev) => (totalAlerts < prev ? totalAlerts : prev));
  }, [totalAlerts]);

  const handleApprove = (item: NormalizedRequestItem) => {
    if (item.entityType === 'hospitals') {
      const next = updatePartnerRequestStatus(item.id, 'approved');
      setHospitalRequests(next);
      const updated = next.find((r) => r.id === item.id);
      if (selectedRequest?.id === item.id && updated) {
        setSelectedRequest(normalizeHospital(updated));
      }
      pushAudit({
        category: 'approval',
        title: `اعتماد شريك طبي جديد: ${item.name}`,
        detail: `تم تفعيل دخول المنشأة عبر #/MedicalPartner وإصدار رمز الاعتماد الرسمي (${updated?.accreditationCode || 'ATH-HSP-SY'}).`,
        actor: 'مدير النظام',
        tone: 'teal',
      });
      showToast(`تم قبول واعتماد "${item.name}" وتفعيل حساب الشريك الطبي`);
    } else {
      const next = updateCharityRequestStatus(item.id, 'approved');
      setCharityRequests(next);
      const updated = next.find((r) => r.id === item.id);
      if (selectedRequest?.id === item.id && updated) {
        setSelectedRequest(normalizeCharity(updated));
      }
      pushAudit({
        category: 'approval',
        title: `اعتماد جمعية خيرية جديدة: ${item.name}`,
        detail: `تم تفعيل دخول الجمعية عبر #/Charity وإصدار رمز الاعتماد الرسمي (${updated?.accreditationCode || 'ATH-CHR-SY'}).`,
        actor: 'مدير النظام',
        tone: 'teal',
      });
      showToast(`تم قبول واعتماد "${item.name}" وتفعيل حساب الجمعية الخيرية`);
    }
  };

  const handleConfirmReject = () => {
    if (!rejectTarget) return;
    const reason = rejectionReason.trim() || 'يرجى استكمال الوثائق والترخيص الرسمي.';
    if (rejectTarget.entityType === 'hospitals') {
      const next = updatePartnerRequestStatus(rejectTarget.id, 'rejected', reason);
      setHospitalRequests(next);
      const updated = next.find((r) => r.id === rejectTarget.id);
      if (selectedRequest?.id === rejectTarget.id && updated) {
        setSelectedRequest(normalizeHospital(updated));
      }
    } else {
      const next = updateCharityRequestStatus(rejectTarget.id, 'rejected', reason);
      setCharityRequests(next);
      const updated = next.find((r) => r.id === rejectTarget.id);
      if (selectedRequest?.id === rejectTarget.id && updated) {
        setSelectedRequest(normalizeCharity(updated));
      }
    }
    pushAudit({
      category: 'alert',
      title: `رفض طلب انضمام: ${rejectTarget.name}`,
      detail: `السبب المسجّل: ${reason}`,
      actor: 'مدير النظام',
      tone: 'alert',
    });
    showToast(`تم رفض طلب "${rejectTarget.name}"`);
    setRejectTarget(null);
    setRejectionReason('');
  };

  const handleToggleAccountStatus = (acc: GovernanceAccount) => {
    const nextStatus: GovernanceAccount['status'] =
      acc.status === 'suspended' ? 'active' : acc.status === 'review' ? 'active' : 'suspended';
    setAccounts((prev) =>
      prev.map((item) =>
        item.id === acc.id
          ? {
              ...item,
              status: nextStatus,
              flagged: nextStatus === 'active' ? false : item.flagged,
            }
          : item,
      ),
    );
    if (selectedAccount?.id === acc.id) {
      setSelectedAccount({
        ...acc,
        status: nextStatus,
        flagged: nextStatus === 'active' ? false : acc.flagged,
      });
    }
    pushAudit({
      category: nextStatus === 'suspended' ? 'alert' : 'approval',
      title:
        nextStatus === 'suspended'
          ? `تجميد صلاحيات الحساب: ${acc.name}`
          : `اعتماد وتفعيل الحساب: ${acc.name}`,
      detail: `تم تحديث حالة الحساب (${acc.code}) ضمن سجل الرقابة والإشراف.`,
      actor: 'مدير النظام',
      tone: nextStatus === 'suspended' ? 'warning' : 'teal',
    });
    showToast(
      nextStatus === 'suspended'
        ? `تم تجميد حساب "${acc.name}" مؤقتاً`
        : `تم تفعيل حساب "${acc.name}" وإزالة علامة المراجعة`,
    );
  };

  const handleToggleGovernance = (key: keyof typeof toggles, label: string) => {
    setToggles((prev) => {
      const nextValue = !prev[key];
      pushAudit({
        category: nextValue ? 'approval' : 'alert',
        title: `${nextValue ? 'تفعيل' : 'إيقاف'} سياسة الحوكمة: ${label}`,
        detail: nextValue
          ? 'تم تطبيق الضابط الأمني على جميع العمليات الواردة فوراً.'
          : 'تحذير: تم تعطيل الضابط مؤقتاً بقرار إداري مباشر.',
        actor: 'مدير النظام',
        tone: nextValue ? 'info' : 'warning',
      });
      showToast(`تم ${nextValue ? 'تفعيل' : 'إيقاف'} "${label}"`);
      return {...prev, [key]: nextValue};
    });
  };

  const handleConfirmEmergencyToggle = () => {
    const nextFreeze = !emergencyFreeze;
    setEmergencyFreeze(nextFreeze);
    setConfirmEmergencyModal(false);
    pushAudit({
      category: 'alert',
      title: nextFreeze
        ? 'تفعيل بروتوكول الفصل الطارئ وإيقاف التحويلات'
        : 'إنهاء حالة الطوارئ واستئناف العمليات الطبيعية',
      detail: nextFreeze
        ? 'تم تعليق صرف الدفعات المالية الجديدة مؤقتاً مع إبقاء المراقبة وقبول الملفات قيد التحقق.'
        : 'عادت جميع بوابات التحويل البنكي المباشر للعمل تحت معيار الصفر النقدي.',
      actor: 'مدير النظام الأعلى',
      tone: nextFreeze ? 'alert' : 'teal',
    });
    showToast(
      nextFreeze
        ? 'تم تفعيل وضع الطوارئ وتعليق التحويلات مؤقتاً'
        : 'تم استئناف العمليات الاعتيادية لمنصة أثر',
    );
  };

  const handleExportReport = () => {
    const headers = ['النوع', 'رمز الطلب', 'الاسم', 'المحافظة', 'الترخيص', 'الفئة', 'الحالة'];
    const rows = [
      ...allNormalizedHospitals.map((r) => [
        'شريك طبي',
        r.requestCode,
        r.name,
        r.city,
        r.licenseNumber,
        r.categoryLabel,
        r.status === 'approved' ? 'معتمد' : r.status === 'pending' ? 'بانتظار الموافقة' : 'مرفوض',
      ]),
      ...allNormalizedCharities.map((r) => [
        'جمعية خيرية',
        r.requestCode,
        r.name,
        r.city,
        r.licenseNumber,
        r.categoryLabel,
        r.status === 'approved' ? 'معتمد' : r.status === 'pending' ? 'بانتظار الموافقة' : 'مرفوض',
      ]),
    ];
    const csv = `\uFEFF${[headers, ...rows].map((row) => row.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n')}`;
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'athar-governance-report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    pushAudit({
      category: 'financial',
      title: 'تصدير تقرير الحوكمة والاعتمادات (CSV)',
      detail: `تم تنزيل سجل شامل يحتوي على ${rows.length} جهة طبية وخيرية مسجّلة في المنصة.`,
      actor: 'مدير النظام',
      tone: 'info',
    });
    showToast('تم تصدير تقرير الحوكمة بنجاح');
  };

  const switchGovernanceTab = (tab: GovernanceTab, scrollToTable = false) => {
    setGovernanceTab(tab);
    setFilterTab('all');
    setSearchTerm('');
    setAccountsPage(1);
    setMobileSidebarOpen(false);
    if (tab === 'hospitals') setActiveNav('hospitals');
    else if (tab === 'charities') setActiveNav('charities');
    else setActiveNav('governance');

    if (scrollToTable) {
      const el = document.getElementById('admin-partner-requests');
      if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  const scrollToSection = (sectionId: string, navKey: AdminNavSection) => {
    setActiveNav(navKey);
    setMobileSidebarOpen(false);
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  const getStatusBadge = (status: PartnerRequestStatus) => {
    switch (status) {
      case 'pending':
        return {label: 'بانتظار الموافقة', cls: 'bg-[#FFDEA1] text-[#4C3600]'};
      case 'approved':
        return {label: 'مقبول ومعتمد', cls: 'bg-[#94F2F7] text-[#002021]'};
      case 'rejected':
        return {label: 'مرفوض', cls: 'bg-[#FFDAD6] text-[#93000A]'};
    }
  };

  const activeChartData = CHART_DATA[chartRange];
  const maxBarValue = useMemo(
    () => Math.max(...activeChartData.flatMap((d) => [d.inflow, d.outflow]), 100),
    [activeChartData],
  );

  // SVG circular gauge constants (Time-to-Care velocity: 18h avg vs 24h SLA -> 75% efficiency fill)
  const gaugeRadius = 56;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeFillPct = 78;
  const gaugeStrokeOffset = gaugeCircumference * (1 - gaugeFillPct / 100);

  const renderSidebarBody = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-5">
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
                الإدارة العليا والحوكمة
              </span>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-md bg-[#003D60] text-white text-[10.5px] font-bold whitespace-nowrap">
            إشراف
          </span>
        </div>

        <div className="bg-[#F0F3FF] rounded-xl p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#003D60] text-[#FFDEA1] flex items-center justify-center shrink-0">
            <AppIcon name="verified_user" size={19} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold text-[#111C2D] truncate">إدارة منصة أثر</p>
            <p className="text-[11px] font-semibold text-[#00696D] truncate">
              صلاحية مدير النظام
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="px-2 text-[11px] font-bold text-[#72787F]">القائمة الرئيسية</p>
          <nav className="space-y-1" aria-label="تنقل لوحة الإدارة">
            {[
              {id: 'overview' as const, target: 'admin-overview', icon: 'dashboard', label: 'نظرة عامة'},
              {id: 'analytics' as const, target: 'admin-analytics', icon: 'donut_large', label: 'التحليلات والتدفق المالي'},
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.target, item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all cursor-pointer ${
                  activeNav === item.id
                    ? 'bg-[#20547A] text-white font-bold'
                    : 'text-[#41474E] hover:bg-[#F0F3FF] hover:text-[#003D60] font-medium'
                }`}
              >
                <span className="flex items-center gap-3">
                  <AppIcon
                    name={item.icon}
                    size={18}
                    className={activeNav === item.id ? 'text-[#94F2F7]' : 'text-[#00696D]'}
                  />
                  <span className="whitespace-nowrap">{item.label}</span>
                </span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => switchGovernanceTab('hospitals', true)}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all cursor-pointer ${
                activeNav === 'hospitals'
                  ? 'bg-[#20547A] text-white font-bold'
                  : 'text-[#41474E] hover:bg-[#F0F3FF] hover:text-[#003D60] font-medium'
              }`}
            >
              <span className="flex items-center gap-3">
                <AppIcon
                  name="local_hospital"
                  size={18}
                  className={activeNav === 'hospitals' ? 'text-[#94F2F7]' : 'text-[#00696D]'}
                />
                <span className="whitespace-nowrap">طلبات الشركاء الطبيين</span>
              </span>
              {hospitalStats.pending > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-[#FFDEA1] text-[#261900] text-[11px] font-bold tabular-nums">
                  {hospitalStats.pending}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => switchGovernanceTab('charities', true)}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all cursor-pointer ${
                activeNav === 'charities'
                  ? 'bg-[#20547A] text-white font-bold'
                  : 'text-[#41474E] hover:bg-[#F0F3FF] hover:text-[#003D60] font-medium'
              }`}
            >
              <span className="flex items-center gap-3">
                <AppIcon
                  name="handshake"
                  size={18}
                  className={activeNav === 'charities' ? 'text-[#94F2F7]' : 'text-[#00696D]'}
                />
                <span className="whitespace-nowrap">طلبات الجمعيات الخيرية</span>
              </span>
              {charityStats.pending > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-[#FFDEA1] text-[#261900] text-[11px] font-bold tabular-nums">
                  {charityStats.pending}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => switchGovernanceTab('accounts', true)}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all cursor-pointer ${
                activeNav === 'governance'
                  ? 'bg-[#20547A] text-white font-bold'
                  : 'text-[#41474E] hover:bg-[#F0F3FF] hover:text-[#003D60] font-medium'
              }`}
            >
              <span className="flex items-center gap-3">
                <AppIcon
                  name="groups"
                  size={18}
                  className={activeNav === 'governance' ? 'text-[#94F2F7]' : 'text-[#00696D]'}
                />
                <span className="whitespace-nowrap">المستخدمون والأدوار</span>
              </span>
              {flaggedAccountsCount > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-[#FFDAD6] text-[#93000A] text-[11px] font-bold tabular-nums">
                  {flaggedAccountsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('admin-audit', 'audit')}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all cursor-pointer ${
                activeNav === 'audit'
                  ? 'bg-[#20547A] text-white font-bold'
                  : 'text-[#41474E] hover:bg-[#F0F3FF] hover:text-[#003D60] font-medium'
              }`}
            >
              <span className="flex items-center gap-3">
                <AppIcon
                  name="receipt_long"
                  size={18}
                  className={activeNav === 'audit' ? 'text-[#94F2F7]' : 'text-[#00696D]'}
                />
                <span className="whitespace-nowrap">سجل التدقيق الحي</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('admin-settings', 'settings')}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all cursor-pointer ${
                activeNav === 'settings'
                  ? 'bg-[#20547A] text-white font-bold'
                  : 'text-[#41474E] hover:bg-[#F0F3FF] hover:text-[#003D60] font-medium'
              }`}
            >
              <span className="flex items-center gap-3">
                <AppIcon
                  name="settings"
                  size={18}
                  className={activeNav === 'settings' ? 'text-[#94F2F7]' : 'text-[#00696D]'}
                />
                <span className="whitespace-nowrap">الحوكمة والربط المؤسسي</span>
              </span>
            </button>
          </nav>
        </div>

        <div className="space-y-1.5 pt-2 border-t border-[#D8E3FB]/70">
          <p className="px-2 text-[11px] font-bold text-[#72787F]">بوابات المنصة</p>
          <button
            type="button"
            onClick={() => {
              setMobileSidebarOpen(false);
              onOpenSupport();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-[13px] text-[#41474E] hover:bg-[#F0F3FF] font-medium transition-colors cursor-pointer"
          >
            <AppIcon name="support_agent" size={17} className="text-[#003D60]" />
            <span>مركز الدعم والشفافية</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileSidebarOpen(false);
              onBackToHome();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-[13px] text-[#003D60] bg-[#F0F3FF]/80 hover:bg-[#DEE8FF] font-bold transition-colors cursor-pointer"
          >
            <AppIcon name="home" size={17} />
            <span>العودة للرئيسية</span>
          </button>
        </div>
      </div>

      <div className="pt-3 border-t border-[#D8E3FB]/70 text-center">
        <p className="text-[11px] font-semibold text-[#72787F]">منصة أثر • سوريا</p>
      </div>
    </div>
  );

  return (
    <div dir={dir} className="min-h-screen bg-[#F9F9FF] text-[#111C2D]">
      {/* Fixed Right Desktop Sidebar */}
      <aside className="hidden lg:block fixed top-0 right-0 bottom-0 w-72 bg-white shadow-[0_1px_12px_rgba(0,0,0,0.04)] border-l border-[#D8E3FB]/70 z-30 overflow-y-auto">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Drawer */}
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
      <header className="fixed top-0 left-0 right-0 lg:right-72 h-16 bg-white/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-b border-[#D8E3FB]/60 z-20 px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="فتح قائمة لوحة الإدارة"
            className="lg:hidden p-2 rounded-xl bg-[#F0F3FF] text-[#003D60] hover:bg-[#DEE8FF] cursor-pointer"
          >
            <AppIcon name="menu" size={20} />
          </button>

          <div className="flex items-center bg-[#F0F3FF] rounded-xl px-3.5 py-2 w-full max-w-md focus-within:ring-2 focus-within:ring-[#00696D]/30">
            <AppIcon name="search" size={16} className="text-[#72787F] ml-2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setAccountsPage(1);
              }}
              placeholder="ابحث عن مستشفى، جمعية، مستخدم أو رقم ترخيص..."
              className="bg-transparent w-full text-[13px] text-[#111C2D] placeholder:text-[#9CA3AF] focus:outline-none"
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
        </div>

        <div className="flex items-center gap-2 shrink-0 relative">
          <LanguageToggle compact />
          <button
            type="button"
            onClick={() => {
              setHospitalRequests(loadPartnerRequests());
              setCharityRequests(loadCharityRequests());
              showToast('تمت مزامنة طلبات الشركاء والجمعيات');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E7EEFF] hover:bg-[#DEE8FF] text-[#003D60] text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <AppIcon name="refresh" size={15} />
            <span className="hidden sm:inline">مزامنة</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((prev) => {
                  const next = !prev;
                  if (next) setSeenAlertCount(totalAlerts);
                  return next;
                });
              }}
              aria-label="التنبيهات"
              className="relative w-9 h-9 rounded-xl bg-[#F0F3FF] hover:bg-[#DEE8FF] text-[#003D60] flex items-center justify-center transition-colors cursor-pointer"
            >
              <AppIcon name="notifications" size={18} />
              {unreadAlertsCount > 0 && (
                <span className="absolute -top-1 -left-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#BA1A1A] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadAlertsCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notificationsOpen && (
                <motion.div
                  initial={{opacity: 0, y: 8, scale: 0.98}}
                  animate={{opacity: 1, y: 0, scale: 1}}
                  exit={{opacity: 0, y: 6, scale: 0.98}}
                  className="absolute left-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#D8E3FB] p-3 z-40 space-y-2"
                >
                  <div className="flex items-center justify-between px-1 pb-1 border-b border-[#E7EEFF]">
                    <span className="text-[13px] font-bold text-[#003D60]">التنبيهات الرقابية</span>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-[#72787F] hover:text-[#003D60] cursor-pointer"
                      aria-label="إغلاق التنبيهات"
                    >
                      <AppIcon name="close" size={14} />
                    </button>
                  </div>
                  <div className="space-y-1.5 max-h-60 overflow-y-auto">
                    {totalPending > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setNotificationsOpen(false);
                          switchGovernanceTab(
                            hospitalStats.pending > 0 ? 'hospitals' : 'charities',
                            true,
                          );
                        }}
                        className="w-full text-right p-2.5 rounded-xl bg-[#FFDEA1]/45 hover:bg-[#FFDEA1]/70 transition-colors cursor-pointer"
                      >
                        <p className="text-[12px] font-bold text-[#4C3600]">
                          {totalPending} طلب انضمام بانتظار القرار
                        </p>
                        <p className="text-[11px] text-[#4C3600]/80 mt-0.5 tabular-nums">
                          {hospitalStats.pending} مشافي • {charityStats.pending} جمعيات
                        </p>
                      </button>
                    )}
                    {flaggedAccountsCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setNotificationsOpen(false);
                          switchGovernanceTab('accounts', true);
                        }}
                        className="w-full text-right p-2.5 rounded-xl bg-[#FFDAD6]/50 hover:bg-[#FFDAD6]/75 transition-colors cursor-pointer"
                      >
                        <p className="text-[12px] font-bold text-[#93000A]">
                          حساب قيد المراجعة الأمنية
                        </p>
                        <p className="text-[11px] text-[#93000A]/80 mt-0.5">
                          تفاوت تسعيرة فاتورة — يتطلب تدقيقاً فورياً
                        </p>
                      </button>
                    )}
                    {auditEntries.slice(0, 2).map((entry) => (
                      <div key={entry.id} className="p-2.5 rounded-xl bg-[#F0F3FF]">
                        <p className="text-[11.5px] font-bold text-[#111C2D] truncate">
                          {entry.title}
                        </p>
                        <p className="text-[10.5px] text-[#72787F] mt-0.5">{entry.time}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#F0F3FF]">
            <div className="w-7 h-7 rounded-full bg-[#003D60] text-[#FFDEA1] flex items-center justify-center">
              <AppIcon name="person" size={14} />
            </div>
            <span className="text-[12px] font-bold text-[#003D60] whitespace-nowrap">
              المدير العام
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="lg:pr-72 pt-16 relative overflow-x-hidden">
        <div className="pointer-events-none absolute -top-24 right-12 w-96 h-96 rounded-full bg-[#94F2F7]/20 blur-3xl" />
        <div className="pointer-events-none absolute -top-20 left-1/4 w-80 h-80 rounded-full bg-[#CDE5FF]/30 blur-3xl" />

        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* Emergency Banner when active */}
          <AnimatePresence>
            {emergencyFreeze && (
              <motion.div
                initial={{opacity: 0, y: -12}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -12}}
                className="bg-[#93000A] text-white rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
              >
                <div className="flex items-center gap-2.5">
                  <AppIcon name="emergency" size={20} className="text-[#FFDAD6]" />
                  <p className="text-[13px] font-bold">
                    وضع الطوارئ مفعّل حالياً: تم إيقاف التحويلات المالية الجديدة مؤقتاً مع استمرار
                    المراقبة الرقابية.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmEmergencyModal(true)}
                  className="px-3.5 py-1.5 rounded-lg bg-white text-[#93000A] text-[12px] font-bold hover:bg-[#FFDAD6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  استئناف العمليات
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 1. Super Admin Executive Command Header */}
          <section
            id="admin-overview"
            className="relative overflow-hidden bg-white rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] border border-[#D8E3FB]/60 p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-5"
          >
            <div className="pointer-events-none absolute -left-24 -top-24 w-72 h-72 rounded-full bg-[#CDE5FF]/35 blur-3xl" />
            <div className="pointer-events-none absolute right-1/3 -bottom-20 w-64 h-64 rounded-full bg-[#94F2F7]/20 blur-3xl" />

            <div className="relative z-10 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#94F2F7] text-[#002021]">
                  <AppIcon name="verified_user" size={13} />
                  <span>بوابة الإدارة العليا</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#CDE5FF] text-[#001D32]">
                  <AppIcon name="location_on" size={13} />
                  <span>الرقابة الوطنية — سوريا</span>
                </span>
              </div>

              <h1 className="text-[24px] sm:text-[28px] font-extrabold text-[#003D60] tracking-tight leading-snug">
                بوابة الإدارة العليا والتحكم الشامل
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[#41474E]">
                <span className="inline-flex items-center gap-1.5 text-[#00696D] font-semibold">
                  <AppIcon name="check_circle" size={14} />
                  <span>معيار الصفر النقدي: مطبّق 100%</span>
                </span>
                <span className="text-[#C1C7CF] hidden sm:inline">|</span>
                <span className="inline-flex items-center gap-1.5">
                  <AppIcon name="schedule" size={14} className="text-[#72787F]" />
                  <span>آخر مزامنة: {formatNowTime()}</span>
                </span>
                <span className="text-[#C1C7CF] hidden sm:inline">|</span>
                <span className="font-bold text-[#003D60] tabular-nums">
                  {totalPending} طلبات بانتظار القرار
                </span>
              </div>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenMedicalPartner}
                className="h-10 px-4 rounded-xl bg-[#003D60] hover:bg-[#20547A] text-white text-[13px] font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <AppIcon name="local_hospital" size={16} />
                <span>بوابة الشريك الطبي</span>
              </button>
              {onOpenCharityPortal && (
                <button
                  type="button"
                  onClick={onOpenCharityPortal}
                  className="h-10 px-4 rounded-xl bg-[#00696D] hover:bg-[#004F52] text-white text-[13px] font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <AppIcon name="handshake" size={16} />
                  <span>بوابة الجمعية</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleExportReport}
                className="h-10 px-4 rounded-xl bg-[#DEE8FF] hover:bg-[#CDE5FF] text-[#111C2D] text-[13px] font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <AppIcon name="download" size={16} />
                <span>تصدير التقرير</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmEmergencyModal(true)}
                className={`h-10 px-4 rounded-xl text-[13px] font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  emergencyFreeze
                    ? 'bg-[#00696D] hover:bg-[#004F52] text-white'
                    : 'bg-[#FFDAD6] hover:bg-[#F9BDB6] text-[#93000A]'
                }`}
              >
                <AppIcon name={emergencyFreeze ? 'play_arrow' : 'pause'} size={16} />
                <span>{emergencyFreeze ? 'استئناف' : 'إيقاف مؤقت'}</span>
              </button>
            </div>
          </section>

          {/* 2. System-Wide Key Executive KPIs (5 Cards Bento) */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {/* KPI 1: Inflow */}
            <div className="bg-white rounded-xl border border-[#D8E3FB]/60 shadow-[0_1px_2px_rgba(0,0,0,0.05)] overflow-hidden flex flex-col justify-between">
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11.5px] font-semibold text-[#72787F] leading-snug">
                    إجمالي التدفقات المالية
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#CDE5FF] text-[#003D60] flex items-center justify-center shrink-0">
                    <AppIcon name="payments" size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[24px] font-extrabold text-[#003D60] tabular-nums leading-none">
                    4.82B
                  </span>
                  <span className="text-[11px] font-bold text-[#111C2D]">ل.س</span>
                </div>
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00696D]">
                  <AppIcon name="arrow_upward" size={13} />
                  <span>+18.4% مقارنة بالشهر الماضي</span>
                </p>
              </div>
              <div className="px-4 py-2.5 bg-[#F0F3FF]/70 flex items-center justify-between text-[11px] font-semibold text-[#41474E]">
                <span>المعدل اليومي</span>
                <span className="text-[#003D60] font-bold tabular-nums">160M ل.س</span>
              </div>
            </div>

            {/* KPI 2: Escrow Pool */}
            <div className="bg-white rounded-xl border border-[#D8E3FB]/60 shadow-[0_1px_2px_rgba(0,0,0,0.05)] overflow-hidden flex flex-col justify-between">
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11.5px] font-semibold text-[#72787F] leading-snug">
                    رصيد الضمان المعلّق
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#FFDEA1] text-[#4C3600] flex items-center justify-center shrink-0">
                    <AppIcon name="account_balance" size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[24px] font-extrabold text-[#4C3600] tabular-nums leading-none">
                    920M
                  </span>
                  <span className="text-[11px] font-bold text-[#111C2D]">ل.س</span>
                </div>
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#41474E]">
                  <AppIcon name="lock" size={13} className="text-[#4C3600]" />
                  <span>مجمّد لحين إتمام الجراحة</span>
                </p>
              </div>
              <div className="px-4 py-2.5 bg-[#F0F3FF]/70 flex items-center justify-between text-[11px] font-semibold text-[#41474E]">
                <span>قيد التسوية</span>
                <span className="text-[#111C2D] font-bold tabular-nums">38 عملية</span>
              </div>
            </div>

            {/* KPI 3: Clinical Cases */}
            <div className="bg-white rounded-xl border border-[#D8E3FB]/60 shadow-[0_1px_2px_rgba(0,0,0,0.05)] overflow-hidden flex flex-col justify-between">
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11.5px] font-semibold text-[#72787F] leading-snug">
                    الحالات الطبية النشطة
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#E7EEFF] text-[#003D60] flex items-center justify-center shrink-0">
                    <AppIcon name="medical_services" size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[24px] font-extrabold text-[#111C2D] tabular-nums leading-none">
                    1,842
                  </span>
                  <span className="text-[11px] font-bold text-[#41474E]">حالة</span>
                </div>
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00696D]">
                  <AppIcon name="check_circle" size={13} />
                  <span>+64 حالة معتمدة هذا الأسبوع</span>
                </p>
              </div>
              <div className="px-4 py-2.5 bg-[#F0F3FF]/70 flex items-center justify-between text-[11px] font-semibold text-[#41474E]">
                <span>حالات طارئة</span>
                <span className="text-[#93000A] font-bold tabular-nums">142 حالة</span>
              </div>
            </div>

            {/* KPI 4: Certified Entities (LIVE) */}
            <div className="bg-white rounded-xl border border-[#D8E3FB]/60 shadow-[0_1px_2px_rgba(0,0,0,0.05)] overflow-hidden flex flex-col justify-between">
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11.5px] font-semibold text-[#72787F] leading-snug">
                    الجهات المعتمدة حالياً
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#DEE8FF] text-[#003D60] flex items-center justify-center shrink-0">
                    <AppIcon name="verified" size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[24px] font-extrabold text-[#003D60] tabular-nums leading-none">
                    {totalApproved}
                  </span>
                  <span className="text-[11px] font-bold text-[#41474E]">جهة مفعّلة</span>
                </div>
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4C3600]">
                  <AppIcon name="schedule" size={13} />
                  <span className="tabular-nums">{totalPending} طلب بانتظار المراجعة</span>
                </p>
              </div>
              <div className="px-4 py-2.5 bg-[#F0F3FF]/70 flex items-center justify-between text-[11px] font-semibold text-[#41474E]">
                <span>مشافي / جمعيات</span>
                <span className="text-[#003D60] font-bold tabular-nums">
                  {hospitalStats.approved} / {charityStats.approved}
                </span>
              </div>
            </div>

            {/* KPI 5: Zero-Cash Compliance */}
            <div className="bg-white rounded-xl border border-[#D8E3FB]/60 shadow-[0_1px_2px_rgba(0,0,0,0.05)] overflow-hidden flex flex-col justify-between">
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11.5px] font-semibold text-[#72787F] leading-snug">
                    الامتثال للصفر النقدي
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-[#94F2F7] text-[#002021] flex items-center justify-center shrink-0">
                    <AppIcon name="health_and_safety" size={16} />
                  </div>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-[24px] font-extrabold text-[#00696D] tabular-nums leading-none">
                    100%
                  </span>
                  <span className="text-[11px] font-bold text-[#111C2D]">امتثال</span>
                </div>
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#41474E]">
                  <AppIcon name="check_circle" size={13} className="text-[#00696D]" />
                  <span>0.0% تداول نقدي مباشر</span>
                </p>
              </div>
              <div className="px-4 py-2.5 bg-[#F0F3FF]/70 flex items-center justify-between text-[11px] font-semibold text-[#41474E]">
                <span>التحويل البنكي</span>
                <span className="text-[#00696D] font-bold">
                  {toggles.zeroCashMandatory ? 'إلزامي' : 'معلّق'}
                </span>
              </div>
            </div>
          </section>

          {/* 3. Advanced Charts & Visual Governance Analytics */}
          <section id="admin-analytics" className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            {/* Left/Start: Fund Allocation & Inflow vs Outflow (8 Cols) */}
            <div className="xl:col-span-8 bg-white rounded-xl border border-[#D8E3FB]/60 shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-[17px] font-bold text-[#003D60]">
                    توزيع التمويل: الواردات مقابل المنصرفات
                  </h2>
                  <p className="text-[12px] text-[#72787F] mt-0.5">
                    مقارنة شهرية بملايين الليرات السورية (الأعمدة المتقطعة تمثل التوقعات التقديرية)
                  </p>
                </div>

                <div className="flex items-center gap-1 bg-[#F0F3FF] rounded-lg p-1 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setChartRange('6m')}
                    className={`px-3 py-1 rounded-md text-[11.5px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      chartRange === '6m'
                        ? 'bg-[#003D60] text-white'
                        : 'text-[#41474E] hover:text-[#003D60]'
                    }`}
                  >
                    آخر 6 أشهر
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartRange('q4')}
                    className={`px-3 py-1 rounded-md text-[11.5px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      chartRange === 'q4'
                        ? 'bg-[#003D60] text-white'
                        : 'text-[#41474E] hover:text-[#003D60]'
                    }`}
                  >
                    الربع الحالي
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-[11.5px] font-semibold text-[#41474E]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#003D60]" />
                  <span>الواردات المالية</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#00696D]" />
                  <span>المنصرفات للمشافي</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs border border-dashed border-[#003D60] bg-[#DEE8FF]/60" />
                  <span>توقعات تقديرية</span>
                </span>
              </div>

              {/* Inline SVG Grouped Bar Chart */}
              <div className="relative w-full">
                <svg
                  viewBox="0 0 640 230"
                  className="w-full h-56 overflow-visible"
                  role="img"
                  aria-label="رسم بياني للواردات مقابل المنصرفات المالية"
                >
                  {[0, 0.25, 0.5, 0.75, 1].map((step) => {
                    const y = 185 - step * 155;
                    const labelVal = Math.round(maxBarValue * step);
                    return (
                      <g key={step}>
                        <line
                          x1="48"
                          y1={y}
                          x2="626"
                          y2={y}
                          stroke="#E7EEFF"
                          strokeWidth="1"
                          strokeDasharray={step === 0 ? undefined : '4 4'}
                        />
                        <text
                          x="40"
                          y={y + 4}
                          textAnchor="end"
                          className="fill-[#72787F] text-[10px] font-semibold tabular-nums"
                        >
                          {labelVal}M
                        </text>
                      </g>
                    );
                  })}

                  {activeChartData.map((item, idx) => {
                    const groupWidth = 570 / activeChartData.length;
                    const centerX = 56 + idx * groupWidth + groupWidth / 2;
                    const barW = 24;
                    const gap = 6;
                    const inflowH = (item.inflow / maxBarValue) * 155;
                    const outflowH = (item.outflow / maxBarValue) * 155;
                    const isHovered = hoveredBarIndex === idx;

                    return (
                      <g
                        key={item.month}
                        onMouseEnter={() => setHoveredBarIndex(idx)}
                        onMouseLeave={() => setHoveredBarIndex(null)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={centerX - barW - gap - 8}
                          y={20}
                          width={barW * 2 + gap + 16}
                          height={170}
                          rx="8"
                          fill={isHovered ? '#F0F3FF' : 'transparent'}
                        />

                        {/* Inflow Bar */}
                        <rect
                          x={centerX - barW - gap / 2}
                          y={185 - inflowH}
                          width={barW}
                          height={inflowH}
                          rx="6"
                          fill={item.forecast ? 'rgba(0, 61, 96, 0.25)' : '#003D60'}
                          stroke={item.forecast ? '#003D60' : 'none'}
                          strokeWidth={item.forecast ? '1.5' : '0'}
                          strokeDasharray={item.forecast ? '4 3' : undefined}
                        />

                        {/* Outflow Bar */}
                        <rect
                          x={centerX + gap / 2}
                          y={185 - outflowH}
                          width={barW}
                          height={outflowH}
                          rx="6"
                          fill={item.forecast ? 'rgba(0, 105, 109, 0.25)' : '#00696D'}
                          stroke={item.forecast ? '#00696D' : 'none'}
                          strokeWidth={item.forecast ? '1.5' : '0'}
                          strokeDasharray={item.forecast ? '4 3' : undefined}
                        />

                        <text
                          x={centerX}
                          y={206}
                          textAnchor="middle"
                          className={`text-[11px] font-bold ${
                            isHovered ? 'fill-[#003D60]' : 'fill-[#41474E]'
                          }`}
                        >
                          {item.month}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {hoveredBarIndex !== null && activeChartData[hoveredBarIndex] && (
                  <div className="mt-1 sm:mt-0 sm:absolute sm:top-2 sm:left-4 bg-[#111C2D] text-white rounded-lg px-3 py-2 text-[11.5px] shadow-md flex items-center gap-3">
                    <span className="font-bold text-[#94F2F7]">
                      {activeChartData[hoveredBarIndex].month}
                    </span>
                    <span className="tabular-nums">
                      وارد: {activeChartData[hoveredBarIndex].inflow}M ل.س
                    </span>
                    <span className="tabular-nums">
                      منصرف: {activeChartData[hoveredBarIndex].outflow}M ل.س
                    </span>
                  </div>
                )}
              </div>

              {/* 4 Specialty Breakdown Summary Chips */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[#E7EEFF]">
                {SPECIALTY_BREAKDOWN.map((sp) => (
                  <div
                    key={sp.label}
                    className="bg-[#F0F3FF]/75 rounded-lg p-3 flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#111C2D]">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{backgroundColor: sp.color}}
                        />
                        {sp.label}
                      </span>
                      <span className="text-[11.5px] font-extrabold text-[#003D60] tabular-nums">
                        {sp.pct}%
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#72787F] tabular-nums">
                      {sp.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right/End: Time-to-Care Clinical Approval Velocity (4 Cols) */}
            <div className="xl:col-span-4 bg-white rounded-xl border border-[#D8E3FB]/60 shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div>
                <h2 className="text-[17px] font-bold text-[#003D60]">سرعة الاعتماد الطبي</h2>
                <p className="text-[12px] text-[#72787F] mt-0.5">
                  متوسط الزمن من رفع الملف حتى صرف الدفعة للمستشفى
                </p>
              </div>

              <div className="flex flex-col items-center justify-center py-1">
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                    <circle
                      cx="70"
                      cy="70"
                      r={gaugeRadius}
                      fill="none"
                      stroke="#DEE8FF"
                      strokeWidth="12"
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={gaugeRadius}
                      fill="none"
                      stroke="#00696D"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={gaugeCircumference}
                      strokeDashoffset={gaugeStrokeOffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[28px] font-extrabold text-[#003D60] tabular-nums leading-none">
                      18
                    </span>
                    <span className="text-[11.5px] font-bold text-[#00696D] mt-1">ساعة وسطياً</span>
                    <span className="text-[10px] font-semibold text-[#72787F] mt-0.5">
                      الهدف: 24 ساعة
                    </span>
                  </div>
                </div>
                <span className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#94F2F7]/70 text-[#002021] text-[11px] font-bold">
                  <AppIcon name="speed" size={13} />
                  <span>أسرع بـ 25% من المعيار المستهدف</span>
                </span>
              </div>

              <div className="space-y-3 pt-2 border-t border-[#E7EEFF]">
                {[
                  {label: 'التحقق الاجتماعي والزيارة', hours: '6 ساعات', pct: 33, color: '#00696D'},
                  {label: 'المراجعة السريرية والتسعير', hours: '8 ساعات', pct: 44, color: '#003D60'},
                  {label: 'التحويل البنكي المباشر', hours: '4 ساعات', pct: 23, color: '#20547A'},
                ].map((stage) => (
                  <div key={stage.label} className="space-y-1">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-semibold text-[#41474E]">{stage.label}</span>
                      <span className="font-bold text-[#111C2D] tabular-nums">{stage.hours}</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#DEE8FF] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{width: `${stage.pct}%`, backgroundColor: stage.color}}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 4. Multi-Role User Management & Governance Table (Includes Live Join Request Approvals) */}
          <section
            id="admin-partner-requests"
            className="bg-white rounded-xl border border-[#D8E3FB]/60 shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 sm:p-6 space-y-5"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-[19px] font-bold text-[#003D60]">
                  إدارة الجهات، الحسابات وطلبات الانضمام
                </h2>
                <p className="text-[12.5px] text-[#41474E] mt-0.5">
                  قبول أو رفض طلبات الشركاء الطبيين (#/MedicalPartner) والجمعيات (#/Charity) وإدارة
                  حسابات الرقابة والصلاحيات.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 bg-[#F0F3FF] rounded-xl p-1.5">
                {(
                  [
                    {
                      key: 'hospitals' as const,
                      label: 'الشركاء الطبيون',
                      badge: hospitalStats.pending,
                      badgeCls: 'bg-[#FFDEA1] text-[#261900]',
                    },
                    {
                      key: 'charities' as const,
                      label: 'الجمعيات الخيرية',
                      badge: charityStats.pending,
                      badgeCls: 'bg-[#FFDEA1] text-[#261900]',
                    },
                    {
                      key: 'accounts' as const,
                      label: 'حسابات الرقابة',
                      badge: flaggedAccountsCount,
                      badgeCls: 'bg-[#FFDAD6] text-[#93000A]',
                    },
                    {
                      key: 'approved' as const,
                      label: `المعتمدة (${totalApproved})`,
                      badge: 0,
                      badgeCls: '',
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => switchGovernanceTab(tab.key)}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      governanceTab === tab.key
                        ? 'bg-[#003D60] text-white'
                        : 'text-[#41474E] hover:bg-white/80'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.badge > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10.5px] font-bold tabular-nums ${tab.badgeCls}`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Sub-filter row for join requests */}
            {isRequestTab && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      {key: 'all', label: `الكل (${activeStats.total})`},
                      {key: 'pending', label: `بانتظار الموافقة (${activeStats.pending})`},
                      {key: 'approved', label: `معتمد (${activeStats.approved})`},
                      {key: 'rejected', label: `مرفوض (${activeStats.rejected})`},
                    ] as Array<{key: FilterTab; label: string}>
                  ).map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setFilterTab(f.key)}
                      className={`px-3 py-1 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        filterTab === f.key
                          ? 'bg-[#00696D] text-white'
                          : 'bg-[#F0F3FF] text-[#41474E] hover:bg-[#DEE8FF]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <span className="text-[11.5px] font-semibold text-[#72787F]">
                  {isHospitalView
                    ? 'بوابة الدخول: #/MedicalPartner'
                    : 'بوابة الدخول: #/Charity'}
                </span>
              </div>
            )}

            {/* Join Requests Live Table */}
            {isRequestTab && (
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse min-w-[820px]">
                  <thead>
                    <tr className="bg-[#F0F3FF] text-[#41474E] text-[12px] font-bold">
                      <th className="py-3 px-4 rounded-r-lg whitespace-nowrap">رقم الطلب</th>
                      <th className="py-3 px-4 whitespace-nowrap">
                        {isHospitalView ? 'اسم المنشأة / المحافظة' : 'اسم الجمعية / المحافظة'}
                      </th>
                      <th className="py-3 px-4 whitespace-nowrap">
                        {isHospitalView ? 'الترخيص / الفئة' : 'الترخيص / التصنيف'}
                      </th>
                      <th className="py-3 px-4 whitespace-nowrap">بيانات الدخول والتواصل</th>
                      <th className="py-3 px-4 whitespace-nowrap">الحالة</th>
                      <th className="py-3 px-4 rounded-l-lg text-center whitespace-nowrap">
                        قرار الإدارة
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7EEFF] text-[13px]">
                    {filteredRequests.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-[#72787F]">
                          لا توجد طلبات مطابقة للتصفية الحالية.
                        </td>
                      </tr>
                    ) : (
                      filteredRequests.map((item) => {
                        const badge = getStatusBadge(item.status);
                        return (
                          <tr key={item.id} className="hover:bg-[#F9F9FF] transition-colors">
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <p className="font-bold text-[#003D60] tabular-nums">
                                {item.requestCode}
                              </p>
                              <p className="text-[11px] text-[#72787F] mt-0.5 tabular-nums">
                                {item.submittedAt}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <p className="font-bold text-[#111C2D]">{item.name}</p>
                              <p className="text-[11.5px] text-[#72787F] mt-0.5">
                                {item.city} — سوريا
                              </p>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <p className="font-semibold text-[#111C2D] tabular-nums">
                                {item.licenseNumber}
                              </p>
                              <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-[#DEE8FF] text-[#003D60] text-[11px] font-semibold">
                                {item.categoryLabel}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <p className="text-[12px] text-[#111C2D] tabular-nums" dir="ltr">
                                {item.email}
                              </p>
                              <p className="text-[11.5px] text-[#72787F] mt-0.5 tabular-nums">
                                {item.phone}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2.5 py-1 rounded-md text-[11.5px] font-bold whitespace-nowrap ${badge.cls}`}
                              >
                                {badge.label}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-center whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                {item.status === 'pending' && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleApprove(item)}
                                      className="px-3 py-1.5 rounded-lg bg-[#00696D] hover:bg-[#004F52] text-white text-[12px] font-bold transition-colors cursor-pointer"
                                    >
                                      قبول
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setRejectTarget(item);
                                        setRejectionReason('');
                                      }}
                                      className="px-3 py-1.5 rounded-lg bg-[#FFDAD6] hover:bg-[#F9BDB6] text-[#93000A] text-[12px] font-bold transition-colors cursor-pointer"
                                    >
                                      رفض
                                    </button>
                                  </>
                                )}
                                {item.status === 'rejected' && (
                                  <button
                                    type="button"
                                    onClick={() => handleApprove(item)}
                                    className="px-3 py-1.5 rounded-lg bg-[#94F2F7] hover:bg-[#70E5EC] text-[#002021] text-[12px] font-bold transition-colors cursor-pointer"
                                  >
                                    قبول لاحقاً
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setSelectedRequest(item)}
                                  className="px-2.5 py-1.5 rounded-lg bg-[#E7EEFF] hover:bg-[#DEE8FF] text-[#003D60] text-[12px] font-semibold transition-colors cursor-pointer"
                                >
                                  التفاصيل
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Multi-Role Governance Accounts Table */}
            {governanceTab === 'accounts' && (
              <div className="space-y-3">
                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse min-w-[820px]">
                    <thead>
                      <tr className="bg-[#F0F3FF] text-[#41474E] text-[12px] font-bold">
                        <th className="py-3 px-4 rounded-r-lg whitespace-nowrap">المستخدم / الدور</th>
                        <th className="py-3 px-4 whitespace-nowrap">الجهة والمحافظة</th>
                        <th className="py-3 px-4 whitespace-nowrap">البريد الإلكتروني</th>
                        <th className="py-3 px-4 whitespace-nowrap">آخر نشاط</th>
                        <th className="py-3 px-4 whitespace-nowrap">الحالة</th>
                        <th className="py-3 px-4 rounded-l-lg text-center whitespace-nowrap">
                          الإجراء
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E7EEFF] text-[13px]">
                      {paginatedAccounts.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-10 text-center text-[#72787F]">
                            لا توجد حسابات مطابقة للبحث الحالي.
                          </td>
                        </tr>
                      ) : (
                        paginatedAccounts.map((acc) => {
                          const isFlagged = acc.flagged || acc.status === 'review';
                          return (
                            <tr
                              key={acc.id}
                              className={
                                isFlagged
                                  ? 'bg-[#FFDAD6]/20 hover:bg-[#FFDAD6]/30 transition-colors'
                                  : 'hover:bg-[#F9F9FF] transition-colors'
                              }
                            >
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-[#111C2D]">{acc.name}</span>
                                  {isFlagged && (
                                    <span className="px-1.5 py-0.5 rounded bg-[#FFDAD6] text-[#93000A] text-[10px] font-bold">
                                      مراجعة عاجلة
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11.5px] text-[#72787F] mt-0.5">
                                  {acc.role} •{' '}
                                  <span className="tabular-nums font-semibold">{acc.code}</span>
                                </p>
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <p className="font-semibold text-[#111C2D]">{acc.entity}</p>
                                <p className="text-[11.5px] text-[#72787F] mt-0.5">
                                  {acc.city} — سوريا
                                </p>
                              </td>
                              <td
                                className="py-3.5 px-4 text-[12px] text-[#41474E] whitespace-nowrap tabular-nums"
                                dir="ltr"
                              >
                                {acc.email}
                              </td>
                              <td className="py-3.5 px-4 text-[12px] text-[#72787F] whitespace-nowrap">
                                {acc.lastActive}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                {acc.status === 'active' && (
                                  <span className="px-2.5 py-1 rounded-md bg-[#94F2F7] text-[#002021] text-[11.5px] font-bold">
                                    نشط
                                  </span>
                                )}
                                {acc.status === 'review' && (
                                  <span className="px-2.5 py-1 rounded-md bg-[#FFDAD6] text-[#93000A] text-[11.5px] font-bold">
                                    قيد التحقق
                                  </span>
                                )}
                                {acc.status === 'suspended' && (
                                  <span className="px-2.5 py-1 rounded-md bg-[#E7EEFF] text-[#41474E] text-[11.5px] font-bold">
                                    مجمّد
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-4 text-center whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleAccountStatus(acc)}
                                    className={`px-2.5 py-1.5 rounded-lg text-[11.5px] font-bold transition-colors cursor-pointer ${
                                      acc.status === 'active'
                                        ? 'bg-[#FFDAD6] hover:bg-[#F9BDB6] text-[#93000A]'
                                        : 'bg-[#00696D] hover:bg-[#004F52] text-white'
                                    }`}
                                  >
                                    {acc.status === 'active'
                                      ? 'تجميد'
                                      : acc.status === 'review'
                                        ? 'اعتماد'
                                        : 'تفعيل'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setSelectedAccount(acc)}
                                    className="px-2.5 py-1.5 rounded-lg bg-[#E7EEFF] hover:bg-[#DEE8FF] text-[#003D60] text-[11.5px] font-semibold transition-colors cursor-pointer"
                                  >
                                    معاينة
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between pt-2 text-[12px] text-[#41474E]">
                  <span className="tabular-nums">
                    عرض {paginatedAccounts.length} من أصل {filteredAccounts.length} حساب
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={accountsPage <= 1}
                      onClick={() => setAccountsPage((p) => Math.max(1, p - 1))}
                      className="px-3 py-1 rounded-lg bg-[#F0F3FF] text-[#003D60] font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      السابق
                    </button>
                    <span className="px-2.5 font-bold text-[#003D60] tabular-nums">
                      {accountsPage} / {totalAccountPages}
                    </span>
                    <button
                      type="button"
                      disabled={accountsPage >= totalAccountPages}
                      onClick={() => setAccountsPage((p) => Math.min(totalAccountPages, p + 1))}
                      className="px-3 py-1 rounded-lg bg-[#F0F3FF] text-[#003D60] font-bold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      التالي
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Unified Approved Entities Grid */}
            {governanceTab === 'approved' && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {allApprovedEntities.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#F0F3FF] rounded-xl p-4 space-y-2 border border-[#D8E3FB]/80"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-bold text-[14.5px] text-[#003D60] truncate">
                          {item.name}
                        </p>
                        <p className="text-[11.5px] text-[#41474E]">
                          {item.entityType === 'hospitals' ? 'شريك طبي' : 'جمعية خيرية'} •{' '}
                          {item.city}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-[#94F2F7] text-[#002021] text-[10.5px] font-bold shrink-0">
                        معتمد
                      </span>
                    </div>
                    <div className="text-[11.5px] space-y-0.5 pt-1.5 border-t border-[#D8E3FB]">
                      <p className="text-[#003D60] font-bold tabular-nums">
                        {item.accreditationCode ||
                          (item.entityType === 'hospitals' ? 'ATH-HSP-SY' : 'ATH-CHR-SY')}
                      </p>
                      <p className="text-[#41474E] tabular-nums" dir="ltr">
                        {item.email}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 5 & 6. Live Security & Financial Audit Trail (7 Cols) + Sovereign Governance Panel (5 Cols) */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            {/* Section 5: Live Security & Financial Audit Trail */}
            <div
              id="admin-audit"
              className="xl:col-span-7 bg-white rounded-xl border border-[#D8E3FB]/60 shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-[17px] font-bold text-[#003D60]">
                    سجل التدقيق المالي والأمني الحي
                  </h2>
                  <p className="text-[12px] text-[#72787F] mt-0.5">
                    توثيق فوري لقرارات الاعتماد، التحويلات البنكية، وتعديلات الحوكمة
                  </p>
                </div>

                <div className="flex items-center gap-1 bg-[#F0F3FF] rounded-lg p-1 self-start sm:self-auto">
                  {(
                    [
                      {key: 'all', label: 'الكل'},
                      {key: 'financial', label: 'مالي'},
                      {key: 'approval', label: 'اعتماد'},
                      {key: 'alert', label: 'تنبيه'},
                    ] as Array<{key: AuditFilter; label: string}>
                  ).map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setAuditFilter(f.key)}
                      className={`px-2.5 py-1 rounded-md text-[11.5px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        auditFilter === f.key
                          ? 'bg-[#003D60] text-white'
                          : 'text-[#41474E] hover:text-[#003D60]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pl-1">
                {filteredAuditEntries.map((entry) => {
                  const cardCls =
                    entry.tone === 'alert'
                      ? 'bg-[#FFDAD6]/30 border-[#FFDAD6]'
                      : entry.tone === 'warning'
                        ? 'bg-[#FFDEA1]/25 border-[#FFDEA1]/70'
                        : 'bg-[#F0F3FF] border-[#D8E3FB]/70';
                  const iconWrapCls =
                    entry.tone === 'alert'
                      ? 'bg-[#FFDAD6] text-[#93000A]'
                      : entry.tone === 'warning'
                        ? 'bg-[#FFDEA1] text-[#4C3600]'
                        : entry.tone === 'teal'
                          ? 'bg-[#94F2F7] text-[#002021]'
                          : 'bg-[#CDE5FF] text-[#003D60]';
                  const iconName =
                    entry.tone === 'alert'
                      ? 'emergency'
                      : entry.tone === 'warning'
                        ? 'schedule'
                        : entry.tone === 'teal'
                          ? 'check_circle'
                          : 'info';

                  return (
                    <div
                      key={entry.id}
                      className={`rounded-xl border p-3.5 flex items-start gap-3 ${cardCls}`}
                    >
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${iconWrapCls}`}
                      >
                        <AppIcon name={iconName} size={17} />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-[13px] font-bold text-[#111C2D]">{entry.title}</p>
                          <span className="text-[11px] font-semibold text-[#72787F] whitespace-nowrap tabular-nums">
                            {entry.time}
                          </span>
                        </div>
                        <p className="text-[12px] text-[#41474E] leading-relaxed">{entry.detail}</p>
                        <p className="text-[11px] font-semibold text-[#00696D]">
                          المنفّذ: {entry.actor}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Section 6: Sovereign Governance & Ministerial Integration Panel */}
            <div
              id="admin-settings"
              className="xl:col-span-5 bg-white rounded-xl border border-[#D8E3FB]/60 shadow-[0_1px_2px_rgba(0,0,0,0.05)] p-5 sm:p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div>
                  <h2 className="text-[17px] font-bold text-[#003D60]">
                    الحوكمة والربط المؤسسي
                  </h2>
                  <p className="text-[12px] text-[#72787F] mt-0.5">
                    حالة التكامل مع الجهات الرقابية وضوابط الأمان الفعّالة
                  </p>
                </div>

                {/* 2x2 Integration Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {INTEGRATIONS.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#F0F3FF] rounded-xl p-3 space-y-2 border border-[#D8E3FB]/70"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-8 h-8 rounded-lg bg-white text-[#003D60] flex items-center justify-center shrink-0">
                          <AppIcon name={item.icon} size={16} />
                        </div>
                        <span className="px-2 py-0.5 rounded bg-[#94F2F7] text-[#002021] text-[10.5px] font-bold">
                          {item.status}
                        </span>
                      </div>
                      <div>
                        <p className="text-[12.5px] font-bold text-[#111C2D]">{item.name}</p>
                        <p className="text-[11px] text-[#72787F] mt-0.5">{item.subtitle}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* 3 Governance Toggle Switches */}
                <div className="space-y-2.5 pt-2 border-t border-[#E7EEFF]">
                  {(
                    [
                      {
                        key: 'zeroCashMandatory' as const,
                        label: 'التحويل المباشر الإلزامي (0% نقدي)',
                        desc: 'حصر جميع الدفعات عبر الحسابات البنكية للمشافي المعتمدة.',
                      },
                      {
                        key: 'dualClinicalAudit' as const,
                        label: 'التدقيق الطبي المزدوج قبل النشر',
                        desc: 'يتطلب توقيع مراجع طبي ومشرف اجتماعي قبل إتاحة التبرع.',
                      },
                      {
                        key: 'adminTwoFactor' as const,
                        label: 'المصادقة الثنائية لإدارة الحسابات',
                        desc: 'إلزامية التحقق عند تعديل صلاحيات أو اعتماد جهات جديدة.',
                      },
                    ] as const
                  ).map((item) => {
                    const checked = toggles[item.key];
                    return (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-3 py-1"
                      >
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-bold text-[#111C2D]">{item.label}</p>
                          <p className="text-[11px] text-[#72787F]">{item.desc}</p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={checked}
                          onClick={() => handleToggleGovernance(item.key, item.label)}
                          className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
                            checked ? 'bg-[#00696D]' : 'bg-[#C1C7CF]'
                          }`}
                        >
                          <span
                            className={`block w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
                              checked ? '-translate-x-6' : '-translate-x-1'
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Emergency Disconnect Protocol Bar */}
              <div className="bg-[#003D60] text-white rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-[13px] font-bold">
                    <AppIcon name="lock" size={15} className="text-[#94F2F7]" />
                    <span>بروتوكول الفصل الطارئ</span>
                  </div>
                  <p className="text-[11px] text-[#CDE5FF]">
                    {emergencyFreeze
                      ? 'البروتوكول مفعّل حالياً — التحويلات معلّقة.'
                      : 'تعليق جميع التحويلات الجديدة فوراً عند رصد مخاطر.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmEmergencyModal(true)}
                  className={`px-3.5 py-2 rounded-lg text-[12px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    emergencyFreeze
                      ? 'bg-[#94F2F7] text-[#002021] hover:bg-white'
                      : 'bg-white text-[#003D60] hover:bg-[#FFDAD6] hover:text-[#93000A]'
                  }`}
                >
                  {emergencyFreeze ? 'إلغاء الفصل' : 'تفعيل الفصل'}
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Request Details Modal */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 bg-[#111C2D]/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative space-y-4">
            <button
              type="button"
              onClick={() => setSelectedRequest(null)}
              aria-label="إغلاق"
              className="absolute top-4 left-4 w-8 h-8 rounded-full bg-[#F0F3FF] hover:bg-[#DEE8FF] flex items-center justify-center text-[#41474E] cursor-pointer"
            >
              <AppIcon name="close" size={16} />
            </button>
            <div className="pl-8 space-y-1">
              <span className="text-[11.5px] font-bold text-[#00696D] tabular-nums">
                {selectedRequest.requestCode}
              </span>
              <h3 className="text-[18px] font-extrabold text-[#003D60]">
                {selectedRequest.name}
              </h3>
            </div>
            <div className="bg-[#F0F3FF] rounded-xl p-4 space-y-2 text-[12.5px]">
              <div className="flex justify-between gap-2">
                <span className="text-[#41474E]">المحافظة:</span>
                <span className="font-bold text-[#111C2D]">{selectedRequest.city}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#41474E]">
                  {selectedRequest.entityType === 'hospitals' ? 'الفئة:' : 'التصنيف:'}
                </span>
                <span className="font-bold text-[#003D60]">{selectedRequest.categoryLabel}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#41474E]">رقم الترخيص:</span>
                <span className="font-bold text-[#111C2D] tabular-nums">
                  {selectedRequest.licenseNumber}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#41474E]">البريد الإلكتروني:</span>
                <span className="text-[#111C2D] tabular-nums" dir="ltr">
                  {selectedRequest.email}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#41474E]">الهاتف:</span>
                <span className="text-[#111C2D] tabular-nums">{selectedRequest.phone}</span>
              </div>
              {selectedRequest.accreditationCode && (
                <div className="flex justify-between gap-2">
                  <span className="text-[#41474E]">رمز الاعتماد:</span>
                  <span className="font-bold text-[#00696D] tabular-nums">
                    {selectedRequest.accreditationCode}
                  </span>
                </div>
              )}
              {selectedRequest.rejectionReason && (
                <div className="pt-2 border-t border-[#D8E3FB] text-[#93000A]">
                  <span className="font-bold">سبب الرفض: </span>
                  <span>{selectedRequest.rejectionReason}</span>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              {selectedRequest.status !== 'approved' && (
                <button
                  type="button"
                  onClick={() => handleApprove(selectedRequest)}
                  className="flex-1 h-11 rounded-xl bg-[#00696D] hover:bg-[#004F52] text-white font-bold text-[13.5px] cursor-pointer"
                >
                  قبول واعتماد
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="flex-1 h-11 rounded-xl bg-[#E7EEFF] hover:bg-[#DEE8FF] text-[#003D60] font-bold text-[13.5px] cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Account Review Modal */}
      {selectedAccount && (
        <div
          className="fixed inset-0 z-50 bg-[#111C2D]/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative space-y-4">
            <button
              type="button"
              onClick={() => setSelectedAccount(null)}
              aria-label="إغلاق"
              className="absolute top-4 left-4 w-8 h-8 rounded-full bg-[#F0F3FF] hover:bg-[#DEE8FF] flex items-center justify-center text-[#41474E] cursor-pointer"
            >
              <AppIcon name="close" size={16} />
            </button>
            <div className="pl-8 space-y-1">
              <span className="text-[11.5px] font-bold text-[#00696D] tabular-nums">
                {selectedAccount.code}
              </span>
              <h3 className="text-[18px] font-extrabold text-[#003D60]">
                {selectedAccount.name}
              </h3>
            </div>
            <div className="bg-[#F0F3FF] rounded-xl p-4 space-y-2 text-[12.5px]">
              <div className="flex justify-between gap-2">
                <span className="text-[#41474E]">الدور:</span>
                <span className="font-bold text-[#111C2D]">{selectedAccount.role}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#41474E]">الجهة:</span>
                <span className="font-bold text-[#003D60]">{selectedAccount.entity}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#41474E]">المحافظة:</span>
                <span className="font-bold text-[#111C2D]">{selectedAccount.city}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#41474E]">آخر نشاط:</span>
                <span className="text-[#41474E]">{selectedAccount.lastActive}</span>
              </div>
              {selectedAccount.flagReason && (
                <div className="pt-2 border-t border-[#FFDAD6] text-[#93000A]">
                  <span className="font-bold">سبب المراجعة: </span>
                  <span>{selectedAccount.flagReason}</span>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleToggleAccountStatus(selectedAccount)}
                className={`flex-1 h-11 rounded-xl font-bold text-[13.5px] cursor-pointer ${
                  selectedAccount.status === 'active'
                    ? 'bg-[#BA1A1A] hover:bg-[#93000A] text-white'
                    : 'bg-[#00696D] hover:bg-[#004F52] text-white'
                }`}
              >
                {selectedAccount.status === 'active' ? 'تجميد الحساب' : 'اعتماد وتفعيل'}
              </button>
              <button
                type="button"
                onClick={() => setSelectedAccount(null)}
                className="px-5 h-11 rounded-xl bg-[#E7EEFF] hover:bg-[#DEE8FF] text-[#003D60] font-bold text-[13.5px] cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#111C2D]/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative space-y-4">
            <h3 className="text-[18px] font-extrabold text-[#93000A]">
              رفض طلب انضمام {rejectTarget.name}
            </h3>
            <p className="text-[12.5px] text-[#41474E]">
              يمكنك كتابة سبب الرفض ليظهر للجهة المتقدمة عند محاولة الدخول أو المتابعة.
            </p>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="مثال: رقم الترخيص غير مطابق أو يرجى إرفاق بيانات رسمية محدثة..."
              className="w-full rounded-xl bg-[#F0F3FF] p-3 text-[13px] text-[#111C2D] focus:outline-none focus:ring-2 focus:ring-[#BA1A1A]/40"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleConfirmReject}
                className="flex-1 h-11 rounded-xl bg-[#BA1A1A] hover:bg-[#93000A] text-white font-bold text-[13.5px] cursor-pointer"
              >
                تأكيد الرفض
              </button>
              <button
                type="button"
                onClick={() => {
                  setRejectTarget(null);
                  setRejectionReason('');
                }}
                className="px-5 h-11 rounded-xl bg-[#E7EEFF] hover:bg-[#DEE8FF] text-[#003D60] font-bold text-[13.5px] cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Emergency Disconnect Confirmation Modal */}
      {confirmEmergencyModal && (
        <div
          className="fixed inset-0 z-50 bg-[#111C2D]/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  emergencyFreeze
                    ? 'bg-[#94F2F7] text-[#002021]'
                    : 'bg-[#FFDAD6] text-[#93000A]'
                }`}
              >
                <AppIcon name={emergencyFreeze ? 'play_arrow' : 'emergency'} size={20} />
              </div>
              <h3 className="text-[18px] font-extrabold text-[#003D60]">
                {emergencyFreeze
                  ? 'استئناف العمليات الطبيعية؟'
                  : 'تأكيد تفعيل بروتوكول الفصل الطارئ'}
              </h3>
            </div>
            <p className="text-[13px] text-[#41474E] leading-relaxed">
              {emergencyFreeze
                ? 'سيؤدي هذا الإجراء إلى إعادة تفعيل مسار التحويل البنكي المباشر لجميع الحالات المعتمدة.'
                : 'سيتم إيقاف صرف الدفعات والتحويلات المالية الجديدة مؤقتاً مع إبقاء لوحة الرقابة ومراجعة الملفات متاحة.'}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleConfirmEmergencyToggle}
                className={`flex-1 h-11 rounded-xl font-bold text-[13.5px] cursor-pointer ${
                  emergencyFreeze
                    ? 'bg-[#00696D] hover:bg-[#004F52] text-white'
                    : 'bg-[#BA1A1A] hover:bg-[#93000A] text-white'
                }`}
              >
                {emergencyFreeze ? 'نعم، استئناف' : 'تأكيد الإيقاف المؤقت'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmEmergencyModal(false)}
                className="px-5 h-11 rounded-xl bg-[#E7EEFF] hover:bg-[#DEE8FF] text-[#003D60] font-bold text-[13.5px] cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{opacity: 0, y: 20, scale: 0.96}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 16, scale: 0.96}}
            className="fixed bottom-6 left-6 z-50 bg-[#263143] text-[#ECF1FF] px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2.5 text-[12.5px] font-semibold max-w-sm"
          >
            <AppIcon name="check_circle" size={18} className="text-[#94F2F7]" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
