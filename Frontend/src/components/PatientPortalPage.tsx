import {AnimatePresence, motion} from 'motion/react';
import {ChangeEvent, DragEvent, FormEvent, useEffect, useMemo, useRef, useState} from 'react';
import {ATHAR_LOGO_URL} from '../data/atharData';
import {LanguageToggle, useLanguage} from '../i18n/LanguageContext';
import {AppIcon} from './AppIcon';
import type {AuthenticatedUser} from './LoginPage';

export interface PatientRequestItem {
  id: string;
  code: string;
  specialty: string;
  hospital: string;
  urgency: string;
  amount: number;
  date: string;
  status: 'معتمد ومغطى' | 'قيد المراجعة' | 'مكتمل ومغلق';
  summary: string;
  attachmentsCount: number;
}

interface UploadedDoc {
  id: string;
  name: string;
  sizeLabel: string;
  verified: boolean;
}

interface ChatMessage {
  id: string;
  sender: 'specialist' | 'patient';
  text: string;
  time: string;
}

export const INITIAL_PATIENT_REQUESTS: PatientRequestItem[] = [
  {
    id: 'preq-1',
    code: 'ATH-8491',
    specialty: 'جراحة الأذن والسمع',
    hospital: 'مشفى المواساة الجامعي - دمشق',
    urgency: 'عاجل جداً',
    amount: 85000000,
    date: '2026/12/14',
    status: 'معتمد ومغطى',
    summary:
      'تم اعتماد تغطية عملية زراعة القوقعة الإلكترونية بالكامل بعد تدقيق التقارير السمعية والبحث الاجتماعي.',
    attachmentsCount: 3,
  },
  {
    id: 'preq-2',
    code: 'ATH-7924',
    specialty: 'فحوص وتصوير طبي',
    hospital: 'مشفى حلب الجامعي - حلب',
    urgency: 'متوسط',
    amount: 4200000,
    date: '2026/09/03',
    status: 'مكتمل ومغلق',
    summary:
      'تغطية تصوير الرنين المغناطيسي وتخطيط العصب السمعي قبل تحويل الملف للجنة الجراحية.',
    attachmentsCount: 2,
  },
  {
    id: 'preq-3',
    code: 'ATH-7310',
    specialty: 'علاج دوائي وتأهيل',
    hospital: 'المشفى الوطني التخصصي - حمص',
    urgency: 'دوري',
    amount: 6800000,
    date: '2026/05/19',
    status: 'مكتمل ومغلق',
    summary:
      'تأمين جلسات التأهيل النطقي الأولية والمستلزمات الطبية اللازمة خلال مرحلة التحضير.',
    attachmentsCount: 4,
  },
];

const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'specialist',
    text: 'مرحباً بك، تم استلام تأكيد مشفى المواساة الجامعي بدمشق لحجز موعد الفحص والتخدير. هل لديك أي استفسار قبل الموعد؟',
    time: '09:15 ص',
  },
  {
    id: 'msg-2',
    sender: 'patient',
    text: 'شكراً لكم على المتابعة المستمرة، هل يجب إحضار نسخة ورقية من التحاليل المخبرية مع القسيمة الرقمية؟',
    time: '09:22 ص',
  },
  {
    id: 'msg-3',
    sender: 'specialist',
    text: 'نعم يُفضّل إحضار الهوية الوطنية وملف التحاليل الأصلي، أما القسيمة الذكية فيكفي إبراز رمز QR عند مكتب القبول.',
    time: '09:28 ص',
  },
];

const SYRIAN_HOSPITAL_SUGGESTIONS = [
  'مشفى المواساة الجامعي - دمشق',
  'مشفى حلب الجامعي - حلب',
  'مشفى تشرين الجامعي - اللاذقية',
  'مركز جراحة القلب الجامعي - دمشق',
  'المشفى الوطني التخصصي - حمص',
  'مشفى حماة الوطني - حماة',
  'مشفى البيروني التخصصي - ريف دمشق',
  'مشفى درعا الوطني - درعا',
];

type PatientNavSection =
  | 'overview'
  | 'journey'
  | 'voucher'
  | 'wizard'
  | 'messages'
  | 'history';

interface PatientPortalPageProps {
  currentUser: AuthenticatedUser;
  onOpenAccountModal: () => void;
  onUpdateUser?: (user: AuthenticatedUser) => void;
  onOpenSupport: () => void;
  onBackToHome: () => void;
  onLogout: () => void;
}

export function PatientPortalPage({
  currentUser,
  onOpenAccountModal,
  onUpdateUser,
  onOpenSupport,
  onBackToHome,
  onLogout,
}: PatientPortalPageProps) {
  const {dir} = useLanguage();
  const [activeNav, setActiveNav] = useState<PatientNavSection>('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(true);

  const [requests, setRequests] = useState<PatientRequestItem[]>(INITIAL_PATIENT_REQUESTS);
  const [selectedRequestModal, setSelectedRequestModal] = useState<PatientRequestItem | null>(null);
  const [appointmentModalOpen, setAppointmentModalOpen] = useState(false);
  const [voucherNotice, setVoucherNotice] = useState('');

  // Embedded Request Wizard State
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [reqSpecialty, setReqSpecialty] = useState('');
  const [reqHospital, setReqHospital] = useState('');
  const [reqCustomHospital, setReqCustomHospital] = useState('');
  const [reqUrgency, setReqUrgency] = useState('');
  const [reqAmount, setReqAmount] = useState('');
  const [reqSummary, setReqSummary] = useState('');
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDoc[]>([]);
  const [wizardErrors, setWizardErrors] = useState<{
    specialty?: string;
    hospital?: string;
    urgency?: string;
    amount?: string;
    summary?: string;
    docs?: string;
  }>({});
  const [wizardFeedback, setWizardFeedback] = useState<{
    tone: 'success' | 'info' | 'error';
    text: string;
  } | null>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const wizardFeedbackRef = useRef<HTMLDivElement>(null);

  // Social Worker Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [chatDraft, setChatDraft] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatAttachmentRef = useRef<HTMLInputElement>(null);

  // Profile picture state & upload ref
  const avatarStorageKey = `athar_avatar_${currentUser.identifier}`;
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [localAvatarUrl, setLocalAvatarUrl] = useState<string>(() => {
    if (currentUser.avatarUrl) return currentUser.avatarUrl;
    try {
      return localStorage.getItem(avatarStorageKey) || '';
    } catch {
      return '';
    }
  });
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [avatarError, setAvatarError] = useState('');

  useEffect(() => {
    if (currentUser.avatarUrl) {
      setLocalAvatarUrl(currentUser.avatarUrl);
    }
  }, [currentUser.avatarUrl]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({behavior: 'smooth', block: 'nearest'});
  }, [chatMessages.length]);

  const effectiveAvatarUrl = currentUser.avatarUrl ?? localAvatarUrl;

  const userInitials = useMemo(() => {
    const parts = currentUser.name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'م';
    if (parts.length === 1) return parts[0].slice(0, 2);
    return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`;
  }, [currentUser.name]);

  const saveAvatar = (nextUrl: string) => {
    setLocalAvatarUrl(nextUrl);
    setAvatarError('');
    try {
      if (nextUrl) {
        localStorage.setItem(avatarStorageKey, nextUrl);
      } else {
        localStorage.removeItem(avatarStorageKey);
      }
    } catch {
      // Ignore storage quota errors
    }
    onUpdateUser?.({...currentUser, avatarUrl: nextUrl || undefined});
  };

  const handleAvatarFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setAvatarError('يرجى اختيار ملف صورة صالح (PNG أو JPG أو WebP).');
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setAvatarError('حجم الصورة كبير جداً. يرجى اختيار صورة أقل من 6 ميغابايت.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) return;

      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          saveAvatar(rawDataUrl);
          setAvatarModalOpen(false);
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const compressed = canvas.toDataURL('image/jpeg', 0.86);
        saveAvatar(compressed);
        setAvatarModalOpen(false);
      };
      img.onerror = () => {
        saveAvatar(rawDataUrl);
        setAvatarModalOpen(false);
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const filteredRequests = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return requests;
    return requests.filter((r) =>
      `${r.code} ${r.specialty} ${r.hospital} ${r.status} ${r.summary}`.toLowerCase().includes(q),
    );
  }, [requests, searchTerm]);

  const scrollToSection = (sectionId: string, navKey: PatientNavSection) => {
    setActiveNav(navKey);
    setMobileSidebarOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  };

  const appendFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const maxBytes = 10 * 1024 * 1024;
    const added: UploadedDoc[] = [];
    const rejectedNames: string[] = [];

    Array.from(files).forEach((file, idx) => {
      const isAllowedType =
        file.type === 'application/pdf' ||
        file.type.startsWith('image/') ||
        /\.(pdf|jpe?g|png|webp)$/i.test(file.name);
      if (!isAllowedType || file.size > maxBytes) {
        rejectedNames.push(file.name);
        return;
      }
      added.push({
        id: `doc-${Date.now()}-${idx}`,
        name: file.name,
        sizeLabel: formatFileSize(file.size),
        verified: true,
      });
    });

    if (added.length > 0) {
      setUploadedDocs((prev) => [...prev, ...added]);
      setWizardErrors((prev) => ({...prev, docs: undefined}));
      setWizardStep(2);
    }

    if (rejectedNames.length > 0) {
      setWizardFeedback({
        tone: 'error',
        text: `تعذر إرفاق (${rejectedNames.join('، ')}). يرجى اختيار ملفات PDF أو صور بحجم لا يتجاوز 10 ميغابايت.`,
      });
      return;
    }

    if (added.length > 0) {
      setWizardFeedback({
        tone: 'info',
        text: `تم إرفاق ${added.length} ${added.length === 1 ? 'ملف' : 'ملفات'} بنجاح وجاهز للمراجعة الطبية.`,
      });
    }
  };

  const handleDropFiles = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    appendFiles(e.dataTransfer.files);
  };

  const handleDownloadMedicalSummary = () => {
    const lines = [
      'ملخص الملف الطبي والطلبات العلاجية — منصة أثر (سوريا)',
      '======================================================',
      `اسم المستفيد: ${currentUser.name}`,
      `رقم الهوية / الملف: ${currentUser.identifier}`,
      `المحافظة: ${currentUser.city || 'دمشق'}`,
      `رقم التواصل: ${currentUser.phone || 'غير محدد'}`,
      `عدد الطلبات المسجلة: ${requests.length}`,
      '',
      'قائمة الطلبات:',
      ...requests.map(
        (r) =>
          `- [${r.date}] ${r.code} | ${r.specialty} | ${r.hospital} | ${r.amount.toLocaleString('en-US')} ل.س | ${r.status}`,
      ),
    ].join('\n');

    const blob = new Blob([lines], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `athar-patient-summary-${currentUser.identifier}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadVoucher = () => {
    const content = [
      'القسيمة الجراحية الذكية المعتمدة — منصة أثر الطبية',
      '==================================================',
      'رمز التحقق السريع: ATH-VCH-8491-SY',
      `اسم المريض: ${currentUser.name}`,
      `رقم الهوية: ${currentUser.identifier}`,
      'الطلب المرتبط: #ATH-8491 — زراعة قوقعة أذن إلكترونية',
      'الجهة الطبية: مشفى المواساة الجامعي - دمشق',
      'قيمة التغطية المعتمدة: 85,000,000 ل.س (تغطية 100%)',
      'الموعد القادم: الخميس 09:30 صباحاً (قسم القبول والجراحة)',
      'صلاحية القسيمة: 14 يوماً من تاريخ الإصدار',
      'ملاحظة: لا يتحمل المريض أي رسوم نقدية لدى مكتب القبول.',
    ].join('\n');

    const blob = new Blob([content], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ATH-VCH-8491-SY.txt';
    link.click();
    URL.revokeObjectURL(url);

    setVoucherNotice('تم تنزيل القسيمة الجراحية الذكية بنجاح. يمكنك إبراز الرمز عند مكتب القبول.');
    setTimeout(() => setVoucherNotice(''), 4500);
  };

  const handleDownloadRequestReceipt = (req: PatientRequestItem) => {
    const content = [
      `ملخص الطلب الطبي — ${req.code}`,
      '==============================',
      `المستفيد: ${currentUser.name}`,
      `التخصص: ${req.specialty}`,
      `المستشفى: ${req.hospital}`,
      `الأولوية: ${req.urgency}`,
      `المبلغ المقدر/المعتمد: ${req.amount.toLocaleString('en-US')} ل.س`,
      `التاريخ: ${req.date}`,
      `الحالة: ${req.status}`,
      `الملخص: ${req.summary}`,
    ].join('\n');

    const blob = new Blob([content], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${req.code}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmitWizard = (e: FormEvent) => {
    e.preventDefault();
    const resolvedHospital =
      reqHospital === '__other__' ? reqCustomHospital.trim() : reqHospital.trim();
    const numericAmount = Number(reqAmount);

    const nextErrors: {
      specialty?: string;
      hospital?: string;
      urgency?: string;
      amount?: string;
      summary?: string;
      docs?: string;
    } = {};

    if (!reqSpecialty.trim()) {
      nextErrors.specialty = 'يرجى اختيار التخصص الطبي المطلوب.';
    }
    if (!resolvedHospital || resolvedHospital.length < 3) {
      nextErrors.hospital =
        reqHospital === '__other__'
          ? 'يرجى كتابة اسم المستشفى أو جهة العلاج.'
          : 'يرجى اختيار المستشفى أو جهة العلاج.';
    }
    if (!reqUrgency.trim()) {
      nextErrors.urgency = 'يرجى تحديد درجة الاستعجال السريري.';
    }
    if (!reqAmount.trim() || Number.isNaN(numericAmount) || numericAmount < 10000) {
      nextErrors.amount = 'يرجى إدخال تقدير مالي صحيح (10,000 ل.س على الأقل).';
    }
    if (reqSummary.trim().length < 10) {
      nextErrors.summary = 'يرجى كتابة ملخص واضح للحالة المرضية (10 أحرف على الأقل).';
    }
    if (uploadedDocs.length === 0) {
      nextErrors.docs = 'يجب إرفاق تقرير طبي واحد على الأقل قبل إرسال الطلب للمراجعة.';
    }

    setWizardErrors(nextErrors);

    const errorMessages = Object.values(nextErrors).filter(Boolean) as string[];
    if (errorMessages.length > 0) {
      const hasOnlyDocsOrAfter =
        !nextErrors.specialty &&
        !nextErrors.hospital &&
        !nextErrors.urgency &&
        !nextErrors.amount &&
        !nextErrors.summary &&
        Boolean(nextErrors.docs);
      setWizardStep(hasOnlyDocsOrAfter ? 2 : 1);
      setWizardFeedback({
        tone: 'error',
        text: `لا يمكن إرسال الطلب قبل استكمال التالي: ${errorMessages.join(' • ')}`,
      });
      setTimeout(() => {
        wizardFeedbackRef.current?.scrollIntoView({behavior: 'smooth', block: 'center'});
      }, 40);
      return;
    }

    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '/');
    const codeNum = Math.floor(8500 + Math.random() * 1400);
    const newItem: PatientRequestItem = {
      id: `preq-${Date.now()}`,
      code: `ATH-${codeNum}`,
      specialty: reqSpecialty,
      hospital: resolvedHospital,
      urgency: reqUrgency,
      amount: numericAmount,
      date: today,
      status: 'قيد المراجعة',
      summary: reqSummary.trim(),
      attachmentsCount: uploadedDocs.length,
    };

    setRequests((prev) => [newItem, ...prev]);
    setWizardStep(3);
    setReqSpecialty('');
    setReqHospital('');
    setReqCustomHospital('');
    setReqUrgency('');
    setReqAmount('');
    setReqSummary('');
    setUploadedDocs([]);
    setWizardErrors({});
    setWizardFeedback({
      tone: 'success',
      text: `تم التحقق من جميع البيانات والمرفقات وإرسال طلبك بنجاح برقم متابعة ${newItem.code} وإضافته مباشرة إلى سجل الطلبات.`,
    });

    setChatMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: 'specialist',
        text: `تم استلام طلبك الجديد رقم ${newItem.code} (${newItem.specialty}) مع ${newItem.attachmentsCount} مرفق طبي بنجاح، وسيتم عرضه على اللجنة الطبية خلال 24 ساعة عمل.`,
        time: 'الآن',
      },
    ]);
  };

  const handleSaveDraft = () => {
    setWizardFeedback({
      tone: 'info',
      text: 'تم حفظ المسودة محلياً في ملفك لتتمكن من إكمالها وإرسالها لاحقاً.',
    });
  };

  const handleSendMessage = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = chatDraft.trim();
    if (!trimmed) return;
    const nowTime = new Date().toLocaleTimeString('ar-SY', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setChatMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        sender: 'patient',
        text: trimmed,
        time: nowTime,
      },
    ]);
    setChatDraft('');

    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `msg-rep-${Date.now()}`,
          sender: 'specialist',
          text: 'تم استلام رسالتك وإرفاقها ضمن ملاحظات ملفك الطبي. سنعود إليك بالتأكيد الرسمي خلال وقت قصير.',
          time: 'الآن',
        },
      ]);
    }, 850);
  };

  const sidebarItems: Array<{
    key: PatientNavSection;
    targetId: string;
    label: string;
    icon: string;
  }> = [
    {key: 'overview', targetId: 'patient-welcome', label: 'لوحة متابعة الطلب', icon: 'dashboard'},
    {key: 'journey', targetId: 'patient-journey', label: 'المسار العلاجي', icon: 'healing'},
    {key: 'voucher', targetId: 'patient-voucher', label: 'القسيمة الجراحية الذكية', icon: 'qr_code'},
    {key: 'wizard', targetId: 'patient-wizard', label: 'تقديم طلب مساعدة جديد', icon: 'add_circle'},
    {key: 'messages', targetId: 'patient-messages', label: 'الباحث الاجتماعي', icon: 'support_agent'},
    {key: 'history', targetId: 'patient-history', label: 'سجل الطلبات السابقة', icon: 'folder_open'},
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
              className="h-10 w-auto object-contain shrink-0"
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
          <span className="px-2.5 py-1 rounded-full bg-[#94F2F7] text-[#002021] text-[11px] font-bold">
            بوابة المريض
          </span>
        </div>

        {/* Profile Mini-Card */}
        <div className="bg-[#F0F3FF] rounded-xl p-3.5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-[#003D60] text-white flex items-center justify-center shrink-0 overflow-hidden font-bold text-sm">
            {effectiveAvatarUrl ? (
              <img
                src={effectiveAvatarUrl}
                alt={currentUser.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <AppIcon name="person" size={20} />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-title-md text-[14px] font-bold text-[#003D60] truncate">
              {currentUser.name}
            </p>
            <p className="font-label-sm text-[11.5px] text-[#00696D] font-semibold flex items-center gap-1 mt-0.5">
              <AppIcon name="verified" size={13} />
              <span>مستفيد موثق • {currentUser.city || 'سوريا'}</span>
            </p>
          </div>
        </div>

        {/* Main Navigation */}
        <div className="space-y-1.5">
          <p className="px-2 text-[11px] font-bold text-[#72787F] tracking-wide">
            القائمة الرئيسية
          </p>
          <nav className="space-y-1" aria-label="تنقل بوابة المريض">
            {sidebarItems.map((item) => {
              const isActive = activeNav === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => scrollToSection(item.targetId, item.key)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#20547A] text-[#99C8F4] font-bold shadow-sm'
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

        {/* Secondary Account & Support */}
        <div className="space-y-1.5 pt-2 border-t border-[#D8E3FB]/70">
          <p className="px-2 text-[11px] font-bold text-[#72787F]">الحساب والدعم</p>
          <button
            type="button"
            onClick={() => {
              setMobileSidebarOpen(false);
              onOpenAccountModal();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] text-[#41474E] hover:bg-[#F0F3FF] hover:text-[#003D60] font-medium transition-colors cursor-pointer"
          >
            <AppIcon name="settings" size={18} className="text-[#003D60]" />
            <span>إدارة بيانات الحساب</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileSidebarOpen(false);
              onOpenSupport();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] text-[#41474E] hover:bg-[#F0F3FF] hover:text-[#003D60] font-medium transition-colors cursor-pointer"
          >
            <AppIcon name="phone_in_talk" size={18} className="text-[#00696D]" />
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

      {/* Bottom Logout */}
      <div className="pt-4 border-t border-[#D8E3FB]/70">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#E7EEFF] hover:bg-[#FFDAD6] text-[#BA1A1A] font-bold text-[13.5px] transition-colors cursor-pointer"
        >
          <AppIcon name="logout" size={17} />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  const timelineSteps = [
    {
      step: 1,
      title: 'استلام الطلب والتدقيق المبدئي',
      date: '2026/12/02',
      desc: 'تم تسجيل ملفك الطبي في المنظومة الوطنية ومطابقة البيانات الشخصية والوثائق الأولية.',
      state: 'done' as const,
    },
    {
      step: 2,
      title: 'التحقق الطبي واعتماد اللجنة الاستشارية',
      date: '2026/12/05',
      desc: 'صادق استشاريو الأذن والأنف والحنجرة على أولوية التدخل الجراحي في مشفى المواساة الجامعي بدمشق.',
      state: 'done' as const,
    },
    {
      step: 3,
      title: 'اكتمال التغطية المالية والبحث الاجتماعي',
      date: '2026/12/14',
      desc: 'تمت تغطية كامل تكلفة العملية بنسبة 100% وتحويل الاعتماد المالي لحساب المشفى الشريك.',
      state: 'done' as const,
    },
    {
      step: 4,
      title: 'إصدار القسيمة الجراحية وتأكيد الموعد',
      date: 'المرحلة الحالية',
      desc: 'القسيمة الذكية نشطة ومربوطة بمكتب القبول. الموعد القادم للفحص والتخدير يوم الخميس 09:30 صباحاً.',
      state: 'active' as const,
    },
    {
      step: 5,
      title: 'إجراء العملية الجراحية والمتابعة السريرية',
      date: 'قيد الجدولة',
      desc: 'تنفيذ التدخل الجراحي بإشراف الفريق الطبي المختص ومتابعة الإقامة والرعاية اللاحقة.',
      state: 'pending' as const,
    },
    {
      step: 6,
      title: 'إغلاق الملف وإصدار تقرير التعافي',
      date: 'خطوة مستقبلية',
      desc: 'رفع التقرير الطبي الختامي وإغلاق القسيمة وتوثيق نتائج المتابعة والتأهيل.',
      state: 'pending' as const,
    },
  ];

  return (
    <div dir={dir} className="min-h-screen bg-[#F9F9FF] text-[#111C2D]">
      {/* Fixed Desktop Right Sidebar */}
      <aside className="hidden lg:block fixed top-0 right-0 bottom-0 w-72 bg-white border-l border-[#D8E3FB]/80 shadow-[0_1px_12px_rgba(0,61,96,0.04)] z-30">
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
              transition={{duration: 0.3, ease: [0.16, 1, 0.3, 1]}}
              className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl z-10 overflow-y-auto"
            >
              {renderSidebarBody()}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Top Sticky Portal Header */}
      <header className="fixed top-0 left-0 right-0 lg:right-72 h-16 bg-white/85 backdrop-blur-xl border-b border-[#D8E3FB]/70 z-20 px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="فتح قائمة بوابة المريض"
            className="lg:hidden p-2 rounded-xl bg-[#F0F3FF] text-[#003D60] hover:bg-[#DEE8FF] cursor-pointer"
          >
            <AppIcon name="menu" size={20} />
          </button>

          <div className="flex items-center bg-[#F0F3FF] rounded-xl px-3.5 py-2 w-full max-w-md focus-within:ring-2 focus-within:ring-[#00696D]/30">
            <AppIcon name="search" size={17} className="text-[#72787F] ml-2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ابحث برقم الطلب، التخصص، أو المستشفى..."
              className="bg-transparent w-full text-[13px] text-[#111C2D] placeholder:text-[#72787F] focus:outline-none"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="text-[#72787F] hover:text-[#003D60] cursor-pointer"
                aria-label="مسح البحث"
              >
                <AppIcon name="close" size={15} />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <LanguageToggle compact />
          <div className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#94F2F7] text-[#002021] text-[12px] font-bold">
            <span className="w-2 h-2 rounded-full bg-[#00696D] animate-pulse" />
            <span>ملف طبي موثق • تشفير كامل</span>
          </div>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((prev) => !prev);
                setUnreadNotifications(false);
              }}
              aria-label="الإشعارات الطبية"
              className="relative w-10 h-10 rounded-xl bg-[#F0F3FF] hover:bg-[#DEE8FF] text-[#003D60] flex items-center justify-center transition-colors cursor-pointer"
            >
              <AppIcon name="notifications" size={19} />
              {unreadNotifications && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#BA1A1A] ring-2 ring-white" />
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute left-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#D8E3FB] p-4 space-y-3 z-40">
                <div className="flex items-center justify-between border-b border-[#F0F3FF] pb-2">
                  <span className="font-bold text-[13.5px] text-[#003D60]">تحديثات طلبك العلاجي</span>
                  <button
                    type="button"
                    onClick={() => setNotificationsOpen(false)}
                    className="text-[#72787F] hover:text-[#003D60] cursor-pointer"
                  >
                    <AppIcon name="close" size={15} />
                  </button>
                </div>
                <div className="space-y-2.5 text-[12px]">
                  <div className="p-2.5 rounded-xl bg-[#F0F3FF] space-y-0.5">
                    <p className="font-bold text-[#00696D]">صدور القسيمة الجراحية الذكية</p>
                    <p className="text-[#41474E]">
                      الرمز ATH-VCH-8491-SY فعّال الآن في مشفى المواساة الجامعي بدمشق.
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#F0F3FF] space-y-0.5">
                    <p className="font-bold text-[#003D60]">رسالة جديدة من الباحثة الاجتماعية</p>
                    <p className="text-[#41474E]">
                      أ. لمى الخطيب أكدت إمكانية الاكتفاء بالرمز الرقمي لدى مكتب القبول.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenAccountModal}
            title="إعدادات الحساب الشخصي"
            className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-full bg-[#F0F3FF] hover:bg-[#DEE8FF] transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-[#003D60] text-white flex items-center justify-center overflow-hidden">
              {effectiveAvatarUrl ? (
                <img
                  src={effectiveAvatarUrl}
                  alt={currentUser.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <AppIcon name="person" size={16} />
              )}
            </div>
            <span className="hidden sm:inline text-[12.5px] font-bold text-[#003D60] max-w-[110px] truncate">
              {currentUser.name}
            </span>
          </button>
        </div>
      </header>

      {/* Main Portal Body */}
      <main className="lg:pr-72 pt-16">
        <div className="max-w-[1080px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* Section 1: Patient Profile Header Card */}
          <motion.section
            id="patient-welcome"
            initial={{opacity: 0, y: 14}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
            className="relative bg-white rounded-2xl shadow-md p-6 overflow-hidden border border-[#D8E3FB]/60"
          >
            <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#94F2F7]/30 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-[#FFDEA1]/25 blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              {/* Patient Identity & Bio */}
              <div className="flex items-start gap-4">
                <div className="relative shrink-0">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setAvatarError('');
                      setAvatarModalOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setAvatarError('');
                        setAvatarModalOpen(true);
                      }
                    }}
                    aria-label="تغيير صورة البروفايل"
                    title="اضغط لتغيير صورة البروفايل"
                    className="relative w-20 h-20 rounded-2xl bg-[#003D60] text-white flex items-center justify-center shadow-md overflow-hidden ring-2 ring-[#CDE5FF] group cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#00696D]"
                  >
                    {effectiveAvatarUrl ? (
                      <img
                        src={effectiveAvatarUrl}
                        alt={`صورة بروفايل ${currentUser.name}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-headline-sm text-[22px] font-extrabold text-[#FFDEA1] select-none">
                        {userInitials}
                      </span>
                    )}
                    <div className="absolute inset-0 bg-[#001D32]/55 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white gap-0.5">
                      <AppIcon name="photo_camera" size={16} />
                      <span className="text-[10px] font-bold">تغيير</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarError('');
                      setAvatarModalOpen(true);
                    }}
                    aria-label="تعديل صورة الملف الشخصي"
                    className="absolute -bottom-1 -left-1 w-6 h-6 rounded-full bg-[#00696D] hover:bg-[#004F52] text-white flex items-center justify-center ring-2 ring-white shadow-sm transition-colors cursor-pointer"
                  >
                    <AppIcon name="photo_camera" size={12} />
                  </button>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFileChange}
                    className="hidden"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-headline-md text-[22px] sm:text-[24px] font-bold text-[#111C2D]">
                      أهلاً بك، {currentUser.name}
                    </h1>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#00696D]/10 text-[#00696D] text-[11px] font-bold">
                      <span className="w-2 h-2 rounded-full bg-[#00696D]" />
                      <span>ملف مستفيد موثق ومعتمد</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12.5px] text-[#41474E]">
                    <span className="inline-flex items-center gap-1.5">
                      <AppIcon name="verified_user" size={14} className="text-[#72787F]" />
                      <span>رقم الملف:</span>
                      <strong className="font-numeral-md text-[13.5px] text-[#003D60]">
                        ATH-P-8491
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <AppIcon name="person" size={14} className="text-[#72787F]" />
                      <span>الرقم الوطني:</span>
                      <strong className="font-numeral-md text-[13.5px] text-[#111C2D]">
                        {currentUser.identifier}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <AppIcon name="location_on" size={14} className="text-[#72787F]" />
                      <span>{currentUser.city || 'دمشق'} — سوريا</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick CTAs */}
              <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollToSection('patient-wizard', 'wizard')}
                  className="px-5 h-11 rounded-xl bg-[#FFDEA1] hover:bg-[#F2BF50] text-[#261900] font-bold text-[15px] shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <AppIcon name="add_circle" size={18} />
                  <span>تقديم طلب مساعدة جديد</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadMedicalSummary}
                  className="px-4 h-9 rounded-xl bg-[#DEE8FF] hover:bg-[#CDE5FF] text-[#003D60] font-semibold text-[13px] shadow-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <AppIcon name="download" size={15} />
                  <span>تحميل ملخص الملف الطبي</span>
                </button>
              </div>
            </div>
          </motion.section>

          {/* Section 2: 4 Quick Status KPI Metrics */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {/* Metric 1: Active Request Status */}
            <motion.div
              initial={{opacity: 0, y: 14}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.45, delay: 0.05}}
              className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3FB]/60 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[#41474E]">حالة الطلب الحالي</span>
                <div className="w-9 h-9 rounded-xl bg-[#94F2F7] text-[#002021] flex items-center justify-center shrink-0">
                  <AppIcon name="fact_check" size={18} />
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#00696D]/15 text-[#00696D] text-[12.5px] font-bold">
                  <span className="w-2 h-2 rounded-full bg-[#00696D]" />
                  <span>معتمد ومكتمل التمويل</span>
                </span>
                <p className="text-[12px] text-[#41474E]">تم إصدار القسيمة الجراحية الذكية</p>
              </div>
            </motion.div>

            {/* Metric 2: Coverage Percentage */}
            <motion.div
              initial={{opacity: 0, y: 14}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.45, delay: 0.1}}
              className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3FB]/60 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[#41474E]">نسبة التغطية المالية</span>
                <div className="w-9 h-9 rounded-xl bg-[#FFDEA1] text-[#261900] flex items-center justify-center shrink-0">
                  <AppIcon name="payments" size={18} />
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-numeral-lg text-[28px] font-bold text-[#003D60] leading-none">
                    100%
                  </span>
                  <span className="text-[12px] font-semibold text-[#41474E]">مغطى</span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-[#00696D]">
                  <span>سداد مباشر للمشفى</span>
                  <span>0% رسوم عليك</span>
                </div>
              </div>
            </motion.div>

            {/* Metric 3: Treating Hospital */}
            <motion.div
              initial={{opacity: 0, y: 14}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.45, delay: 0.15}}
              className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3FB]/60 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[#41474E]">الجهة الطبية المعالجة</span>
                <div className="w-9 h-9 rounded-xl bg-[#DEE8FF] text-[#003D60] flex items-center justify-center shrink-0">
                  <AppIcon name="local_hospital" size={18} />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[16px] font-bold text-[#111C2D] leading-snug">
                  مشفى المواساة الجامعي
                </p>
                <p className="text-[12px] text-[#72787F]">دمشق • قسيمة جاهزة للتنفيذ</p>
              </div>
            </motion.div>

            {/* Metric 4: Next Appointment */}
            <motion.div
              initial={{opacity: 0, y: 14}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.45, delay: 0.2}}
              className="bg-white rounded-2xl p-4 shadow-sm border border-[#D8E3FB]/60 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-[#41474E]">الخطوة القادمة</span>
                <div className="w-9 h-9 rounded-xl bg-[#CDE5FF] text-[#001D32] flex items-center justify-center shrink-0">
                  <AppIcon name="calendar_month" size={18} />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[16px] font-bold text-[#111C2D] leading-snug">
                  موعد الفحص والتخدير
                </p>
                <p className="text-[12px] text-[#72787F]">الخميس القادم • 09:30 صباحاً</p>
              </div>
            </motion.div>
          </section>

          {/* Section 3: Active Case Treatment Journey (8 cols) & Smart Voucher QR Card (4 cols) */}
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            {/* Treatment Stepper (8 cols) */}
            <div
              id="patient-journey"
              className="xl:col-span-8 bg-white rounded-2xl shadow-md p-6 flex flex-col justify-between gap-5 border border-[#D8E3FB]/60"
            >
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#F0F3FF]">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded bg-[#FFDEA1] text-[#261900] text-[11px] font-bold">
                        جراحة الأذن والسمع
                      </span>
                      <span className="text-[11.5px] font-bold text-[#00696D]">
                        المسار السريري المعتمد
                      </span>
                    </div>
                    <h2 className="font-headline-sm text-[19px] sm:text-[20px] font-bold text-[#003D60]">
                      رحلة علاج الطلب الحالي — <span className="font-numeral-md">#ATH-8491</span>
                    </h2>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7EEFF] text-[#003D60] text-[12px] font-bold shrink-0 self-start">
                    <AppIcon name="schedule" size={14} />
                    <span>المرحلة 4 من 6 • نشطة</span>
                  </span>
                </div>

                {/* Vertical 6-step timeline */}
                <div className="space-y-1">
                  {timelineSteps.map((s, idx) => {
                    const isLast = idx === timelineSteps.length - 1;
                    return (
                      <div
                        key={s.step}
                        className={`flex items-stretch gap-4 ${
                          s.state === 'pending' ? (s.step === 5 ? 'opacity-75' : 'opacity-55') : ''
                        }`}
                      >
                        <div className="flex flex-col items-center shrink-0">
                          <span
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-numeral-md font-bold text-[15px] shadow-xs ${
                              s.state === 'done'
                                ? 'bg-[#00696D] text-white'
                                : s.state === 'active'
                                  ? 'bg-[#003D60] text-white ring-4 ring-[#CDE5FF]'
                                  : 'bg-[#DEE8FF] text-[#41474E]'
                            }`}
                          >
                            {s.state === 'done' ? (
                              <AppIcon name="check" size={17} />
                            ) : s.state === 'active' ? (
                              <AppIcon name="qr_code" size={17} />
                            ) : (
                              s.step
                            )}
                          </span>
                          {!isLast && (
                            <span
                              className={`w-0.5 flex-1 min-h-[28px] my-1 ${
                                s.state === 'done'
                                  ? idx === 2
                                    ? 'bg-[#003D60]'
                                    : 'bg-[#00696D]'
                                  : 'bg-[#DEE8FF]'
                              }`}
                            />
                          )}
                        </div>

                        <div
                          className={`flex-1 pb-4 ${
                            s.state === 'active'
                              ? 'bg-[#F0F3FF] rounded-xl px-4 py-3 mb-2 border border-[#CDE5FF]'
                              : 'pt-1.5'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3
                                className={`text-[15.5px] font-bold ${
                                  s.state === 'active' ? 'text-[#003D60]' : 'text-[#111C2D]'
                                }`}
                              >
                                {s.title}
                              </h3>
                              {s.state === 'active' && (
                                <span className="px-2.5 py-0.5 rounded-full bg-[#003D60] text-white text-[10.5px] font-bold">
                                  المرحلة الحالية
                                </span>
                              )}
                            </div>
                            <span
                              className={`text-[11px] font-semibold ${
                                s.state === 'done' && s.step === 3
                                  ? 'text-[#00696D] font-bold'
                                  : s.state === 'active'
                                    ? 'text-[#003D60] font-bold'
                                    : 'text-[#72787F]'
                              }`}
                            >
                              {s.date}
                            </span>
                          </div>
                          <p
                            className={`text-[12.5px] mt-1 leading-relaxed ${
                              s.state === 'pending' ? 'text-[#72787F]' : 'text-[#41474E]'
                            }`}
                          >
                            {s.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bottom appointment strip */}
              <div className="bg-[#F0F3FF] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[12.5px] text-[#111C2D] font-medium">
                  <AppIcon name="calendar_month" size={17} className="text-[#00696D]" />
                  <span>
                    الموعد القادم: <strong>الخميس 09:30 صباحاً</strong> في مشفى المواساة الجامعي -
                    دمشق
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setAppointmentModalOpen(true)}
                  className="px-4 py-1.5 rounded-lg bg-white hover:bg-[#DEE8FF] text-[#003D60] text-[12.5px] font-bold shadow-xs transition-colors cursor-pointer shrink-0"
                >
                  عرض تعليمات الموعد
                </button>
              </div>
            </div>

            {/* Smart Voucher / QR Preview Card (4 cols) */}
            <div
              id="patient-voucher"
              className="xl:col-span-4 rounded-2xl p-6 text-white shadow-xl flex flex-col justify-between gap-6 relative overflow-hidden"
              style={{background: 'linear-gradient(180deg, #003D60 0%, #20547A 100%)'}}
            >
              {/* Watermark */}
              <div className="absolute -bottom-8 -right-6 opacity-10 pointer-events-none">
                <AppIcon name="verified_user" size={150} className="text-white" />
              </div>

              <div className="space-y-4 relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-white/10 text-[#FFDEA1] flex items-center justify-center shrink-0">
                      <AppIcon name="qr_code" size={17} />
                    </span>
                    <span className="text-[13px] font-bold text-[#FFDEA1]">
                      القسيمة الجراحية الذكية
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#94F2F7] text-[#002021] text-[10.5px] font-extrabold shrink-0">
                    نشطة ومعتمدة
                  </span>
                </div>

                {/* White Digital Token Container */}
                <div className="bg-white rounded-xl p-4 shadow-md flex flex-col items-center gap-3 text-center">
                  <div className="w-36 h-36 bg-[#F0F3FF] rounded-xl p-2 flex items-center justify-center">
                    <svg
                      viewBox="0 0 100 100"
                      className="w-full h-full"
                      aria-label="رمز QR للقسيمة الجراحية الذكية"
                    >
                      {/* Top-left finder */}
                      <rect x="4" y="4" width="28" height="28" rx="3" fill="#003D60" />
                      <rect x="9" y="9" width="18" height="18" rx="1.5" fill="#FFFFFF" />
                      <rect x="13" y="13" width="10" height="10" rx="1" fill="#003D60" />
                      {/* Top-right finder */}
                      <rect x="68" y="4" width="28" height="28" rx="3" fill="#003D60" />
                      <rect x="73" y="9" width="18" height="18" rx="1.5" fill="#FFFFFF" />
                      <rect x="77" y="13" width="10" height="10" rx="1" fill="#003D60" />
                      {/* Bottom-left finder */}
                      <rect x="4" y="68" width="28" height="28" rx="3" fill="#003D60" />
                      <rect x="9" y="73" width="18" height="18" rx="1.5" fill="#FFFFFF" />
                      <rect x="13" y="77" width="10" height="10" rx="1" fill="#003D60" />
                      {/* Pattern dots */}
                      <rect x="42" y="8" width="16" height="8" rx="1" fill="#003D60" />
                      <rect x="42" y="24" width="8" height="12" rx="1" fill="#003D60" />
                      <rect x="54" y="26" width="8" height="8" rx="1" fill="#00696D" />
                      <rect x="8" y="42" width="10" height="12" rx="1" fill="#003D60" />
                      <rect x="24" y="46" width="10" height="8" rx="1" fill="#00696D" />
                      <rect x="42" y="42" width="14" height="14" rx="2" fill="#003D60" />
                      <rect x="68" y="42" width="22" height="7" rx="1" fill="#003D60" />
                      <rect x="74" y="56" width="12" height="14" rx="1" fill="#003D60" />
                      <rect x="42" y="70" width="18" height="8" rx="1" fill="#003D60" />
                      <rect x="46" y="84" width="12" height="10" rx="1" fill="#00696D" />
                      <rect x="68" y="78" width="18" height="12" rx="1" fill="#003D60" />
                      <rect x="88" y="76" width="6" height="16" rx="1" fill="#00696D" />
                    </svg>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold text-[#72787F]">
                      رمز التحقق السريع لدى المشفى
                    </p>
                    <p className="font-numeral-md text-[17px] font-bold tracking-widest text-[#003D60] mt-0.5">
                      ATH-VCH-8491-SY
                    </p>
                  </div>

                  <div className="w-full bg-[#F0F3FF] rounded-lg p-2.5 text-[11px] font-semibold text-[#41474E] leading-relaxed">
                    يُبرز هذا الرمز عند مكتب القبول في المشفى الشريك لتأكيد التغطية الكاملة دون دفع
                    أي مبلغ نقدي.
                  </div>
                </div>

                {/* Voucher metadata */}
                <div className="space-y-2 text-[12.5px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#99C8F4]">الجهة الطبية</span>
                    <span className="font-bold text-white">مشفى المواساة الجامعي</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#99C8F4]">قيمة التغطية</span>
                    <span className="font-numeral-md font-bold text-white">85,000,000 ل.س</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#99C8F4]">صلاحية القسيمة</span>
                    <span className="font-bold text-[#FFDEA1]">صالحة لمدة 14 يوماً</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 relative z-10">
                <button
                  type="button"
                  onClick={handleDownloadVoucher}
                  className="w-full h-12 rounded-xl bg-[#FFDEA1] hover:bg-[#F2BF50] text-[#261900] font-bold text-[14.5px] shadow-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <AppIcon name="print" size={18} />
                  <span>تحميل وطباعة القسيمة الطبية</span>
                </button>
                {voucherNotice && (
                  <p className="text-[11.5px] text-[#94F2F7] text-center font-semibold">
                    {voucherNotice}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Section 4: Embedded Interactive Request Wizard */}
          <section
            id="patient-wizard"
            className="bg-white rounded-2xl shadow-md p-6 border border-[#D8E3FB]/60 space-y-5"
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#94F2F7] text-[#002021] text-[11px] font-bold">
                  طلب جديد
                </span>
                <h2 className="font-headline-sm text-[20px] font-bold text-[#003D60]">
                  تقديم طلب مساعدة علاجية جديدة
                </h2>
                <p className="text-[13.5px] text-[#41474E]">
                  أكمل البيانات الطبية والمستندات المطلوبة لإحالتها مباشرة إلى اللجنة الاستشارية
                  والبحث الاجتماعي.
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#00696D] shrink-0">
                <AppIcon name="lock" size={15} />
                <span>تشفير وحفظ آمن للبيانات</span>
              </div>
            </div>

            {/* 3-Step Indicator Bar */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {[
                {num: 1 as const, title: 'البيانات الطبية والطلب', sub: 'التخصص والمستشفى والتكلفة'},
                {num: 2 as const, title: 'المستندات والتقارير', sub: 'رفع الفحوص والتقارير'},
                {num: 3 as const, title: 'المراجعة والإرسال', sub: 'تأكيد وإحالة للجنة'},
              ].map((s) => {
                const isActive = wizardStep === s.num;
                const isDone = wizardStep > s.num;
                return (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => setWizardStep(s.num)}
                    className={`flex items-center gap-3 p-3 rounded-xl text-right transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#003D60] text-white shadow-sm'
                        : 'bg-[#F0F3FF] text-[#111C2D] hover:bg-[#DEE8FF]'
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-numeral-md font-bold text-[15px] shrink-0 ${
                        isActive
                          ? 'bg-white text-[#003D60]'
                          : isDone
                            ? 'bg-[#00696D] text-white'
                            : 'bg-[#DEE8FF] text-[#111C2D]'
                      }`}
                    >
                      {isDone ? <AppIcon name="check" size={15} /> : s.num}
                    </span>
                    <div>
                      <p className="text-[14px] font-bold leading-tight">{s.title}</p>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          isActive ? 'text-[#99C8F4]' : 'text-[#72787F]'
                        }`}
                      >
                        {s.sub}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {wizardFeedback && (
              <div
                ref={wizardFeedbackRef}
                role={wizardFeedback.tone === 'error' ? 'alert' : 'status'}
                className={`rounded-xl px-4 py-3 text-[13px] font-bold flex items-start gap-2 ${
                  wizardFeedback.tone === 'success'
                    ? 'bg-[#94F2F7]/40 text-[#002021]'
                    : wizardFeedback.tone === 'error'
                      ? 'bg-[#FFDAD6] text-[#93000A] border border-[#BA1A1A]/30'
                      : 'bg-[#DEE8FF] text-[#003D60]'
                }`}
              >
                <AppIcon
                  name={
                    wizardFeedback.tone === 'success'
                      ? 'check_circle'
                      : wizardFeedback.tone === 'error'
                        ? 'emergency'
                        : 'info'
                  }
                  size={17}
                  className="shrink-0 mt-0.5"
                />
                <span>{wizardFeedback.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmitWizard} noValidate className="space-y-4">
              {/* 4-column medical details row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
                <div className="space-y-1.5">
                  <label
                    htmlFor="wiz-specialty"
                    className="text-[13px] font-semibold text-[#111C2D] block"
                  >
                    التخصص الطبي المطلوب <span className="text-[#BA1A1A]">*</span>
                  </label>
                  <select
                    id="wiz-specialty"
                    value={reqSpecialty}
                    onChange={(e) => {
                      setReqSpecialty(e.target.value);
                      if (e.target.value) setWizardErrors((prev) => ({...prev, specialty: undefined}));
                    }}
                    className={`w-full h-12 rounded-xl bg-[#F0F3FF] px-3.5 text-[13.5px] text-[#111C2D] focus:outline-none focus:ring-2 cursor-pointer ${
                      wizardErrors.specialty
                        ? 'ring-2 ring-[#BA1A1A]/60 focus:ring-[#BA1A1A]'
                        : 'focus:ring-[#00696D]/30'
                    }`}
                  >
                    <option value="">-- اختر التخصص الطبي --</option>
                    <option value="جراحة وزراعة القلب">جراحة وزراعة القلب</option>
                    <option value="علاج الأورام والكيماوي">علاج الأورام والكيماوي</option>
                    <option value="غسيل ورعاية الفشل الكلوي">غسيل ورعاية الفشل الكلوي</option>
                    <option value="جراحة العيون والشبكية">جراحة العيون والشبكية</option>
                    <option value="جراحات الأطفال الدقيقة">جراحات الأطفال الدقيقة</option>
                    <option value="جراحة الأذن والسمع">جراحة الأذن والسمع</option>
                    <option value="جراحة العظام والتأهيل">جراحة العظام والتأهيل</option>
                  </select>
                  {wizardErrors.specialty && (
                    <p className="text-[11.5px] font-semibold text-[#BA1A1A]">
                      {wizardErrors.specialty}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="wiz-hospital"
                    className="text-[13px] font-semibold text-[#111C2D] block"
                  >
                    المستشفى المقترح / جهة العلاج <span className="text-[#BA1A1A]">*</span>
                  </label>
                  <select
                    id="wiz-hospital"
                    value={reqHospital}
                    onChange={(e) => {
                      const val = e.target.value;
                      setReqHospital(val);
                      if (val !== '__other__') {
                        setReqCustomHospital('');
                      }
                      if (val && val !== '__other__') {
                        setWizardErrors((prev) => ({...prev, hospital: undefined}));
                      }
                    }}
                    className={`w-full h-12 rounded-xl bg-[#F0F3FF] px-3.5 text-[13.5px] text-[#111C2D] focus:outline-none focus:ring-2 cursor-pointer ${
                      wizardErrors.hospital
                        ? 'ring-2 ring-[#BA1A1A]/60 focus:ring-[#BA1A1A]'
                        : 'focus:ring-[#00696D]/30'
                    }`}
                  >
                    <option value="">-- اختر المستشفى / جهة العلاج --</option>
                    {SYRIAN_HOSPITAL_SUGGESTIONS.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                    <option value="__other__">مشفى آخر (كتابة الاسم يدوياً)</option>
                  </select>
                  {reqHospital === '__other__' && (
                    <input
                      type="text"
                      value={reqCustomHospital}
                      onChange={(e) => {
                        setReqCustomHospital(e.target.value);
                        if (e.target.value.trim().length >= 3) {
                          setWizardErrors((prev) => ({...prev, hospital: undefined}));
                        }
                      }}
                      placeholder="اكتب اسم المستشفى والمدينة"
                      className="w-full h-10 mt-1.5 rounded-xl bg-[#F0F3FF] px-3.5 text-[13px] text-[#111C2D] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#00696D]/30"
                    />
                  )}
                  {wizardErrors.hospital && (
                    <p className="text-[11.5px] font-semibold text-[#BA1A1A]">
                      {wizardErrors.hospital}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="wiz-urgency"
                    className="text-[13px] font-semibold text-[#111C2D] block"
                  >
                    درجة الاستعجال السريري <span className="text-[#BA1A1A]">*</span>
                  </label>
                  <select
                    id="wiz-urgency"
                    value={reqUrgency}
                    onChange={(e) => {
                      setReqUrgency(e.target.value);
                      if (e.target.value) setWizardErrors((prev) => ({...prev, urgency: undefined}));
                    }}
                    className={`w-full h-12 rounded-xl bg-[#F0F3FF] px-3.5 text-[13.5px] text-[#111C2D] focus:outline-none focus:ring-2 cursor-pointer ${
                      wizardErrors.urgency
                        ? 'ring-2 ring-[#BA1A1A]/60 focus:ring-[#BA1A1A]'
                        : 'focus:ring-[#00696D]/30'
                    }`}
                  >
                    <option value="">-- اختر درجة الاستعجال --</option>
                    <option value="حرج جداً (تدخل فوري)">حرج جداً (تدخل فوري)</option>
                    <option value="عاجل (خلال أسبوع)">عاجل (خلال أسبوع)</option>
                    <option value="متوسط (خلال شهر)">متوسط (خلال شهر)</option>
                    <option value="دوري / متابعة">دوري / متابعة</option>
                  </select>
                  {wizardErrors.urgency && (
                    <p className="text-[11.5px] font-semibold text-[#BA1A1A]">
                      {wizardErrors.urgency}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="wiz-amount"
                    className="text-[13px] font-semibold text-[#111C2D] block"
                  >
                    التقدير المالي المتوقع (ل.س) <span className="text-[#BA1A1A]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="wiz-amount"
                      type="text"
                      inputMode="numeric"
                      lang="en-US"
                      dir="ltr"
                      pattern="[0-9]*"
                      value={reqAmount}
                      onChange={(e) => {
                        const normalized = e.target.value
                          .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
                          .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
                          .replace(/\D/g, '');
                        setReqAmount(normalized);
                        if (Number(normalized) >= 10000) {
                          setWizardErrors((prev) => ({...prev, amount: undefined}));
                        }
                      }}
                      placeholder="15000000"
                      className={`w-full h-12 rounded-xl bg-[#F0F3FF] pr-3.5 pl-12 text-right font-numeral-md text-[14.5px] font-semibold text-[#111C2D] focus:outline-none focus:ring-2 ${
                        wizardErrors.amount
                          ? 'ring-2 ring-[#BA1A1A]/60 focus:ring-[#BA1A1A]'
                          : 'focus:ring-[#00696D]/30'
                      }`}
                    />
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[12px] font-bold text-[#72787F]">
                      ل.س
                    </span>
                  </div>
                  {wizardErrors.amount && (
                    <p className="text-[11.5px] font-semibold text-[#BA1A1A]">
                      {wizardErrors.amount}
                    </p>
                  )}
                </div>
              </div>

              {/* Summary Textarea */}
              <div className="space-y-1.5">
                <label
                  htmlFor="wiz-summary"
                  className="text-[13px] font-semibold text-[#111C2D] block"
                >
                  ملخص الحالة المرضية والأثر المتوقع من التدخل الطبي{' '}
                  <span className="text-[#BA1A1A]">*</span>
                </label>
                <textarea
                  id="wiz-summary"
                  rows={3}
                  value={reqSummary}
                  onChange={(e) => {
                    setReqSummary(e.target.value);
                    if (e.target.value.trim().length >= 10) {
                      setWizardErrors((prev) => ({...prev, summary: undefined}));
                    }
                  }}
                  placeholder="اشرح التشخيص الطبي المبدئي، اسم الطبيب المعالج إن وجد، والظروف الاجتماعية باختصار..."
                  className={`w-full rounded-xl bg-[#F0F3FF] p-3.5 text-[13.5px] text-[#111C2D] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 resize-y ${
                    wizardErrors.summary
                      ? 'ring-2 ring-[#BA1A1A]/60 focus:ring-[#BA1A1A]'
                      : 'focus:ring-[#00696D]/30'
                  }`}
                />
                {wizardErrors.summary && (
                  <p className="text-[11.5px] font-semibold text-[#BA1A1A]">
                    {wizardErrors.summary}
                  </p>
                )}
              </div>

              {/* Upload Documents Zone */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-[#111C2D]">
                    المستندات والتقارير الطبية المرفقة{' '}
                    <span className="text-[#BA1A1A]">*</span>
                  </span>
                  <span className="text-[11px] font-semibold text-[#72787F]">
                    PDF, JPG, PNG — حتى 10 ميغابايت لكل ملف (مطلوب ملف واحد على الأقل)
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  {/* Drop Area */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingFile(true);
                    }}
                    onDragLeave={() => setIsDraggingFile(false)}
                    onDrop={handleDropFiles}
                    className={`lg:col-span-7 rounded-2xl p-6 text-center flex flex-col items-center justify-center gap-2 border-2 border-dashed transition-colors ${
                      isDraggingFile
                        ? 'bg-[#DEE8FF] border-[#00696D]'
                        : wizardErrors.docs
                          ? 'bg-[#FFDAD6]/30 border-[#BA1A1A]'
                          : 'bg-[#F0F3FF] border-[#C1C7CF]'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-xl bg-white text-[#00696D] flex items-center justify-center shadow-xs">
                      <AppIcon name="upload_file" size={24} />
                    </div>
                    <p className="text-[15px] font-bold text-[#111C2D]">
                      اسحب وأفلت التقارير الطبية هنا
                    </p>
                    <p className="text-[12px] text-[#72787F] max-w-sm">
                      مثل تقرير الطبيب المختص، صور الأشعة، التحاليل المخبرية، أو البطاقة العائلية.
                    </p>
                    <button
                      type="button"
                      onClick={() => docInputRef.current?.click()}
                      className="mt-1 px-4 py-1.5 rounded-lg bg-white hover:bg-[#DEE8FF] text-[#003D60] text-[13px] font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      اختيار ملفات
                    </button>
                    <input
                      ref={docInputRef}
                      type="file"
                      multiple
                      accept=".pdf,image/*"
                      onChange={(e) => {
                        appendFiles(e.target.files);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                  </div>

                  {/* Uploaded Files Preview List */}
                  <div
                    className={`lg:col-span-5 rounded-2xl p-4 flex flex-col justify-between gap-3 ${
                      wizardErrors.docs ? 'bg-[#FFDAD6]/30 ring-1 ring-[#BA1A1A]/40' : 'bg-[#F0F3FF]'
                    }`}
                  >
                    <div className="space-y-2.5 max-h-40 overflow-y-auto">
                      {uploadedDocs.length === 0 ? (
                        <p
                          className={`text-[12.5px] font-semibold text-center py-6 ${
                            wizardErrors.docs ? 'text-[#BA1A1A]' : 'text-[#72787F]'
                          }`}
                        >
                          لم يتم إرفاق أي مستندات بعد (مطلوب تقرير طبي واحد على الأقل).
                        </p>
                      ) : (
                        uploadedDocs.map((doc) => (
                          <div
                            key={doc.id}
                            className="bg-white rounded-xl p-2.5 flex items-center justify-between gap-2 shadow-xs"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-10 h-10 rounded-xl bg-[#FFDAD6] text-[#BA1A1A] flex items-center justify-center shrink-0">
                                <AppIcon name="description" size={18} />
                              </div>
                              <div className="min-w-0">
                                <p className="text-[12.5px] font-bold text-[#111C2D] truncate">
                                  {doc.name}
                                </p>
                                <p className="text-[11px] font-numeral-md text-[#72787F]">
                                  {doc.sizeLabel}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setUploadedDocs((prev) => prev.filter((d) => d.id !== doc.id))
                              }
                              aria-label="حذف الملف"
                              className="p-1.5 rounded-lg text-[#72787F] hover:text-[#BA1A1A] hover:bg-[#FFDAD6]/40 cursor-pointer shrink-0"
                            >
                              <AppIcon name="delete" size={15} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-2 border-t border-[#D8E3FB]">
                      <span
                        className={`inline-flex items-center gap-1 font-bold ${
                          uploadedDocs.length > 0 ? 'text-[#00696D]' : 'text-[#72787F]'
                        }`}
                      >
                        <AppIcon
                          name={uploadedDocs.length > 0 ? 'check_circle' : 'info'}
                          size={13}
                        />
                        <span>
                          {uploadedDocs.length === 0
                            ? 'بانتظار إرفاق التقارير'
                            : `${uploadedDocs.length} ${uploadedDocs.length === 1 ? 'ملف جاهز' : 'ملفات جاهزة'} للمراجعة`}
                        </span>
                      </span>
                      <span className="font-bold text-[#003D60]">100% آمن</span>
                    </div>
                  </div>
                </div>
                {wizardErrors.docs && (
                  <p className="text-[12px] font-semibold text-[#BA1A1A]">{wizardErrors.docs}</p>
                )}
              </div>

              {/* Submission Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#F0F3FF]">
                <p className="text-[11.5px] font-semibold text-[#41474E] flex items-center gap-1.5">
                  <AppIcon name="verified_user" size={15} className="text-[#00696D]" />
                  <span>تتم مراجعة جميع الطلبات بسرية تامة عبر الأطباء والجمعيات الشريكة.</span>
                </p>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="px-4 h-10 rounded-xl bg-[#E7EEFF] hover:bg-[#DEE8FF] text-[#41474E] font-semibold text-[13px] transition-colors cursor-pointer"
                  >
                    حفظ كمسودة
                  </button>
                  <button
                    type="submit"
                    className="px-6 h-11 rounded-xl bg-[#003D60] hover:bg-[#20547A] text-white font-bold text-[14.5px] shadow-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    إرسال الطلب للمراجعة الطبية
                  </button>
                </div>
              </div>
            </form>
          </section>

          {/* Section 5: Direct Social Worker Communication & Historical Requests Table */}
          <section className="grid grid-cols-1 gap-6 items-stretch">
            {/* Social Worker Messaging Widget */}
            <div
              id="patient-messages"
              className="bg-white rounded-2xl shadow-md p-5 flex flex-col justify-between gap-3 border border-[#D8E3FB]/60"
            >
              {/* Chat Header */}
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#F0F3FF]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative shrink-0">
                    <div className="w-12 h-12 rounded-full bg-[#94F2F7] text-[#002021] font-extrabold text-[18px] flex items-center justify-center">
                      ل
                    </div>
                    <span className="absolute bottom-0 left-0 w-3.5 h-3.5 rounded-full bg-[#00696D] ring-2 ring-white" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[16px] font-bold text-[#111C2D] truncate">
                      أ. لمى الخطيب
                    </h3>
                    <p className="text-[11px] font-semibold text-[#00696D]">
                      باحثة اجتماعية متخصصة • متصلة الآن
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={onOpenSupport}
                    title="بيانات التواصل الطارئ"
                    className="w-8 h-8 rounded-full hover:bg-[#F0F3FF] text-[#72787F] hover:text-[#003D60] flex items-center justify-center cursor-pointer"
                  >
                    <AppIcon name="call" size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setAppointmentModalOpen(true)}
                    title="معلومات الموعد"
                    className="w-8 h-8 rounded-full hover:bg-[#F0F3FF] text-[#72787F] hover:text-[#003D60] flex items-center justify-center cursor-pointer"
                  >
                    <AppIcon name="info" size={15} />
                  </button>
                </div>
              </div>

              {/* Message Stream */}
              <div className="bg-[#F0F3FF] rounded-xl p-3 space-y-3 h-72 overflow-y-auto">
                <div className="flex justify-center">
                  <span className="px-3 py-1 rounded-full bg-[#DEE8FF] text-[#72787F] text-[10.5px] font-medium">
                    جميع المحادثات مشفرة ومرتبطة بملفك الطبي فقط
                  </span>
                </div>

                {chatMessages.map((msg) =>
                  msg.sender === 'specialist' ? (
                    <div key={msg.id} className="flex items-start gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#94F2F7] text-[#002021] text-[11px] font-bold flex items-center justify-center shrink-0">
                        ل
                      </div>
                      <div className="bg-white rounded-2xl rounded-tr-none p-2.5 shadow-xs max-w-[85%] space-y-1">
                        <p className="text-[12px] text-[#111C2D] leading-relaxed">{msg.text}</p>
                        <span className="block text-[10px] text-[#72787F] text-left">
                          {msg.time}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div key={msg.id} className="flex items-start justify-end gap-2">
                      <div className="bg-[#003D60] text-white rounded-2xl rounded-tl-none p-2.5 shadow-xs max-w-[85%] space-y-1">
                        <p className="text-[12px] leading-relaxed">{msg.text}</p>
                        <span className="block text-[10px] text-[#99C8F4] text-left">
                          {msg.time}
                        </span>
                      </div>
                      <div className="w-7 h-7 rounded-full bg-[#003D60] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                        أ
                      </div>
                    </div>
                  ),
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input Form */}
              <form onSubmit={handleSendMessage} className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => chatAttachmentRef.current?.click()}
                  aria-label="إرفاق ملف في المحادثة"
                  className="w-10 h-11 rounded-xl bg-[#E7EEFF] hover:bg-[#DEE8FF] text-[#41474E] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <AppIcon name="attach_file" size={16} />
                </button>
                <input
                  ref={chatAttachmentRef}
                  type="file"
                  accept=".pdf,image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (!file) return;
                    setChatMessages((prev) => [
                      ...prev,
                      {
                        id: `msg-file-${Date.now()}`,
                        sender: 'patient',
                        text: `تم إرفاق مستند: ${file.name}`,
                        time: 'الآن',
                      },
                    ]);
                  }}
                  className="hidden"
                />
                <input
                  type="text"
                  value={chatDraft}
                  onChange={(e) => setChatDraft(e.target.value)}
                  placeholder="اكتب رسالتك للباحثة الاجتماعية..."
                  className="flex-1 h-11 rounded-xl bg-[#F0F3FF] px-3 text-[12.5px] text-[#111C2D] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#00696D]/30"
                />
                <button
                  type="submit"
                  aria-label="إرسال الرسالة"
                  className="w-11 h-11 rounded-xl bg-[#003D60] hover:bg-[#20547A] text-white shadow-xs flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <AppIcon name="send" size={16} />
                </button>
              </form>
            </div>

            {/* Historical / Other Requests Table */}
            <div
              id="patient-history"
              className="bg-white rounded-2xl shadow-md p-6 flex flex-col justify-between gap-4 border border-[#D8E3FB]/60"
            >
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#F0F3FF]">
                  <div className="min-w-0">
                    <h3 className="text-[18px] font-bold text-[#003D60]">
                      سجل الطلبات والملفات الطبية السابقة
                    </h3>
                    <p className="text-[12.5px] text-[#41474E] mt-0.5">
                      أرشيف كامل لحالة طلباتك وتواريخ الإنجاز والتقارير المعتمدة
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadMedicalSummary}
                    className="px-4 py-2 rounded-lg bg-[#E7EEFF] hover:bg-[#CDE5FF] text-[#003D60] text-[12.5px] font-bold transition-colors cursor-pointer shrink-0 self-start sm:self-center whitespace-nowrap"
                  >
                    تصدير السجل
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-right border-collapse min-w-[700px]">
                    <thead>
                      <tr className="bg-[#F0F3FF] text-[#111C2D] text-[12.5px] font-bold">
                        <th className="py-3 px-4 rounded-r-xl whitespace-nowrap">رقم الطلب</th>
                        <th className="py-3 px-4 whitespace-nowrap">التخصص / المشفى</th>
                        <th className="py-3 px-4 whitespace-nowrap">المبلغ</th>
                        <th className="py-3 px-4 whitespace-nowrap">التاريخ</th>
                        <th className="py-3 px-4 whitespace-nowrap">الحالة</th>
                        <th className="py-3 px-4 rounded-l-xl text-center whitespace-nowrap">إجراء</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DEE8FF] text-[13px]">
                      {filteredRequests.map((req) => (
                        <tr key={req.id} className="hover:bg-[#F9F9FF] transition-colors">
                          <td className="py-3.5 px-4 font-numeral-md font-bold text-[#003D60] whitespace-nowrap">
                            {req.code}
                          </td>
                          <td className="py-3.5 px-4 min-w-[210px]">
                            <p className="font-bold text-[#111C2D] whitespace-nowrap">{req.specialty}</p>
                            <p className="text-[11.5px] text-[#72787F] mt-0.5 whitespace-nowrap">
                              {req.hospital}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 font-numeral-md font-bold text-[#111C2D] whitespace-nowrap">
                            {req.amount.toLocaleString('en-US')} ل.س
                          </td>
                          <td className="py-3.5 px-4 font-numeral-md text-[#41474E] whitespace-nowrap">
                            {req.date}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex px-3 py-1 rounded-full text-[11.5px] font-bold whitespace-nowrap ${
                                req.status === 'معتمد ومغطى'
                                  ? 'bg-[#94F2F7] text-[#002021]'
                                  : req.status === 'قيد المراجعة'
                                    ? 'bg-[#FFDEA1] text-[#261900]'
                                    : 'bg-[#DEE8FF] text-[#41474E]'
                              }`}
                            >
                              {req.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedRequestModal(req)}
                                title="عرض التفاصيل"
                                className="p-1.5 rounded-lg hover:bg-[#DEE8FF] text-[#003D60] cursor-pointer"
                              >
                                <AppIcon name="visibility" size={16} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDownloadRequestReceipt(req)}
                                title="تحميل الملخص"
                                className="p-1.5 rounded-lg hover:bg-[#DEE8FF] text-[#003D60] cursor-pointer"
                              >
                                <AppIcon name="download" size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="pt-3 border-t border-[#F0F3FF] flex flex-wrap items-center justify-between gap-2 text-[12px] font-semibold">
                <span className="text-[#72787F] whitespace-nowrap">
                  عرض {filteredRequests.length} من أصل {requests.length} طلبات
                </span>
                <span className="text-[#00696D] whitespace-nowrap">جميع الملفات محدثة وموثقة</span>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Profile Picture Editor Modal */}
      {avatarModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#111C2D]/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl relative space-y-4 text-center">
            <button
              type="button"
              onClick={() => setAvatarModalOpen(false)}
              aria-label="إغلاق"
              className="absolute top-4 left-4 w-8 h-8 rounded-full bg-[#F0F3FF] hover:bg-[#DEE8FF] flex items-center justify-center text-[#41474E] cursor-pointer"
            >
              <AppIcon name="close" size={17} />
            </button>

            <div>
              <h3 className="font-headline-sm text-[18px] font-extrabold text-[#003D60]">
                صورة البروفايل الشخصي
              </h3>
              <p className="text-[12.5px] text-[#41474E] mt-1">
                اختر صورة شخصية من جهازك لعرضها في بوابة المريض
              </p>
            </div>

            <div className="flex justify-center">
              <div className="w-24 h-24 rounded-2xl bg-[#003D60] text-white flex items-center justify-center overflow-hidden ring-4 ring-[#F0F3FF] shadow-md">
                {effectiveAvatarUrl ? (
                  <img
                    src={effectiveAvatarUrl}
                    alt={`صورة بروفايل ${currentUser.name}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-headline-md text-[28px] font-extrabold text-[#FFDEA1] select-none">
                    {userInitials}
                  </span>
                )}
              </div>
            </div>

            {avatarError && (
              <p className="text-[12px] font-bold text-[#BA1A1A] bg-[#FFDAD6]/60 rounded-xl px-3 py-2">
                {avatarError}
              </p>
            )}

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="w-full h-11 rounded-xl bg-[#003D60] hover:bg-[#20547A] text-white font-bold text-[13.5px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <AppIcon name="upload_file" size={17} />
                <span>{effectiveAvatarUrl ? 'تغيير الصورة من الجهاز' : 'اختيار صورة من الجهاز'}</span>
              </button>

              {effectiveAvatarUrl && (
                <button
                  type="button"
                  onClick={() => {
                    saveAvatar('');
                    setAvatarModalOpen(false);
                  }}
                  className="w-full h-10 rounded-xl bg-[#F0F3FF] hover:bg-[#FFDAD6] text-[#BA1A1A] font-bold text-[13px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <AppIcon name="delete" size={15} />
                  <span>إزالة الصورة والعودة للأحرف الأولى</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Appointment Instructions Modal */}
      {appointmentModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#111C2D]/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative space-y-4">
            <button
              type="button"
              onClick={() => setAppointmentModalOpen(false)}
              aria-label="إغلاق"
              className="absolute top-4 left-4 w-8 h-8 rounded-full bg-[#F0F3FF] hover:bg-[#DEE8FF] flex items-center justify-center text-[#41474E] cursor-pointer"
            >
              <AppIcon name="close" size={17} />
            </button>
            <div className="flex items-center gap-3 pl-8">
              <div className="w-11 h-11 rounded-xl bg-[#94F2F7] text-[#002021] flex items-center justify-center shrink-0">
                <AppIcon name="calendar_month" size={22} />
              </div>
              <div>
                <p className="text-[11px] font-bold text-[#00696D]">مشفى المواساة الجامعي - دمشق</p>
                <h3 className="text-[17px] font-extrabold text-[#003D60]">
                  تعليمات موعد الفحص والتخدير
                </h3>
              </div>
            </div>
            <div className="bg-[#F0F3FF] rounded-xl p-4 space-y-2 text-[12.5px] text-[#111C2D]">
              <p className="flex items-start gap-2">
                <AppIcon name="check_circle" size={15} className="text-[#00696D] mt-0.5" />
                <span>الحضور قبل الموعد بـ 30 دقيقة إلى مكتب القبول في الطابق الأول.</span>
              </p>
              <p className="flex items-start gap-2">
                <AppIcon name="check_circle" size={15} className="text-[#00696D] mt-0.5" />
                <span>إبراز رمز القسيمة الذكية (ATH-VCH-8491-SY) والهوية الوطنية.</span>
              </p>
              <p className="flex items-start gap-2">
                <AppIcon name="check_circle" size={15} className="text-[#00696D] mt-0.5" />
                <span>إحضار ملف التحاليل المخبرية وصور الأشعة الأصلية للمعاينة.</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAppointmentModalOpen(false)}
              className="w-full h-11 rounded-xl bg-[#003D60] hover:bg-[#20547A] text-white font-bold text-[14px] cursor-pointer"
            >
              فهمت، شكراً لكم
            </button>
          </div>
        </div>
      )}

      {/* Request Details Modal */}
      {selectedRequestModal && (
        <div
          className="fixed inset-0 z-50 bg-[#111C2D]/50 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl relative space-y-4">
            <button
              type="button"
              onClick={() => setSelectedRequestModal(null)}
              aria-label="إغلاق"
              className="absolute top-4 left-4 w-8 h-8 rounded-full bg-[#F0F3FF] hover:bg-[#DEE8FF] flex items-center justify-center text-[#41474E] cursor-pointer"
            >
              <AppIcon name="close" size={17} />
            </button>
            <div className="pl-8 space-y-1">
              <span className="text-[11px] font-bold text-[#00696D]">
                ملخص الطلب الطبي • {selectedRequestModal.code}
              </span>
              <h3 className="text-[18px] font-extrabold text-[#003D60]">
                {selectedRequestModal.specialty}
              </h3>
            </div>
            <div className="bg-[#F0F3FF] rounded-xl p-4 space-y-2 text-[12.5px]">
              <div className="flex justify-between">
                <span className="text-[#41474E]">الجهة الطبية:</span>
                <span className="font-bold text-[#003D60]">{selectedRequestModal.hospital}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#41474E]">الأولوية:</span>
                <span className="font-semibold text-[#111C2D]">{selectedRequestModal.urgency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#41474E]">المبلغ:</span>
                <span className="font-numeral-md font-bold text-[#00696D]">
                  {selectedRequestModal.amount.toLocaleString('en-US')} ل.س
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#41474E]">المرفقات:</span>
                <span className="font-semibold text-[#111C2D]">
                  {selectedRequestModal.attachmentsCount} ملفات موثقة
                </span>
              </div>
            </div>
            <p className="text-[13px] text-[#41474E] leading-relaxed">
              {selectedRequestModal.summary}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleDownloadRequestReceipt(selectedRequestModal)}
                className="flex-1 h-11 rounded-xl bg-[#E7EEFF] hover:bg-[#CDE5FF] text-[#003D60] font-bold text-[13.5px] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <AppIcon name="download" size={16} />
                <span>تنزيل الملخص</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedRequestModal(null)}
                className="px-5 h-11 rounded-xl bg-[#003D60] hover:bg-[#20547A] text-white font-bold text-[13.5px] cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
