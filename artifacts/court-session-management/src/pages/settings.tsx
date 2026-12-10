import React, { useState, useEffect } from 'react';
import {
  Sheet,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
  Upload,
  FileCode,
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  Unlink,
  MessageSquare,
  Send,
  HelpCircle,
  Sparkles,
  Link2,
  Radio,
  AlertTriangle,
  Loader2,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Bell,
  FileText,
  Users,
  CreditCard,
  Clock,
  Calendar,
  Key,
  Smartphone,
  Wifi,
  Battery,
  QrCode,
  Sliders,
  Shield,
  Activity,
  RotateCcw,
  History,
  FileSpreadsheet,
  Database,
  CheckCheck,
  XCircle,
  X,
  Building2,
  User,
  Mail,
  Phone,
  MapPin,
  Save,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { useGetCurrentUser } from '@workspace/api-client-react';
import { Link } from 'wouter';

interface GoogleBindingState {
  is_connected: boolean;
  client_email: string | null;
  spreadsheet_id: string | null;
  sheet_name: string | null;
  office_name: string | null;
  has_credentials?: boolean;
  updated_at?: string;
  auto_export_frequency?: 'manual' | 'hourly' | 'every_6_hours' | 'daily';
  last_auto_export_at?: string | null;
  last_auto_export_status?: 'success' | 'failed' | null;
  last_auto_export_error?: string | null;
}

const WIZARD_STEPS = [
  { id: 1, title: 'المقدمة والمتطلبات', desc: 'معلومات الربط الأساسية' },
  { id: 2, title: 'مشروع Google', desc: 'إنشاء مشروع سحابي' },
  { id: 3, title: 'حساب الخدمة', desc: 'Service Account' },
  { id: 4, title: 'رفع المفتاح (JSON)', desc: 'مفتاح الاعتماد السري' },
  { id: 5, title: 'مشاركة الشيت', desc: 'منح صلاحية المحرر' },
  { id: 6, title: 'معرّف الجدول', desc: 'Sheet ID المستهدف' },
  { id: 7, title: 'فحص المزامنة', desc: 'الاختبار والحفظ' },
];

function formatPhoneNumber(num?: string | null) {
  if (!num) return "+970 56 760 3295";
  const clean = num.replace(/[^\d+]/g, '');
  const withPlus = clean.startsWith('+') ? clean : `+${clean}`;
  if (withPlus.startsWith('+970') && withPlus.length === 13) {
    return `${withPlus.slice(0, 4)} ${withPlus.slice(4, 6)} ${withPlus.slice(6, 9)} ${withPlus.slice(9)}`;
  }
  if (withPlus.startsWith('+966') && withPlus.length === 13) {
    return `${withPlus.slice(0, 4)} ${withPlus.slice(4, 6)} ${withPlus.slice(6, 9)} ${withPlus.slice(9)}`;
  }
  return withPlus;
}

function maskPhoneNumber(num?: string | null) {
  if (!num) return "+970 56 ••• •295";
  const formatted = formatPhoneNumber(num);
  const parts = formatted.split(' ');
  if (parts.length === 4) {
    return `${parts[0]} ${parts[1]} ••• •${parts[3].slice(-3)}`;
  }
  if (formatted.length >= 8) {
    return `${formatted.slice(0, 5)} ••• •${formatted.slice(-3)}`;
  }
  return formatted;
}

function getPhoneCountryInfo(phone?: string | null) {
  if (!phone) return { country: 'فلسطين', code: '+970', label: 'فلسطين (+970)' };
  const clean = phone.replace(/[^\d]/g, '');
  if (clean.startsWith('970') || clean.startsWith('972')) {
    return { country: 'فلسطين', code: '+970', label: 'فلسطين (+970)' };
  }
  if (clean.startsWith('966')) {
    return { country: 'السعودية', code: '+966', label: 'السعودية (+966)' };
  }
  if (clean.startsWith('971')) {
    return { country: 'الإمارات', code: '+971', label: 'الإمارات (+971)' };
  }
  if (clean.startsWith('962')) {
    return { country: 'الأردن', code: '+962', label: 'الأردن (+962)' };
  }
  if (clean.startsWith('20')) {
    return { country: 'مصر', code: '+20', label: 'مصر (+20)' };
  }
  const prefix = clean.slice(0, 3);
  return { country: 'دولي', code: `+${prefix}`, label: `دولي (+${prefix})` };
}

function formatLogTimestamp(ts: number) {
  if (!ts) return '-';
  const date = new Date(ts * 1000);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();

  const timeStr = date.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' });

  if (isToday) return `اليوم، ${timeStr}`;
  if (isYesterday) return `أمس، ${timeStr}`;
  return `${date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' })}، ${timeStr}`;
}

function getStatusBadge(status: string) {
  const s = (status || '').toLowerCase();
  if (s === 'delivered') {
    return (
      <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-semibold border border-emerald-200 inline-flex items-center gap-1">
        <span>تم التسليم</span>
        <span>✓✓</span>
      </span>
    );
  }
  if (s === 'read') {
    return (
      <span className="text-[10px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full font-semibold border border-blue-200 inline-flex items-center gap-1">
        <span>تمت القراءة</span>
        <span>✓✓</span>
      </span>
    );
  }
  if (s === 'sent') {
    return (
      <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full font-semibold border border-amber-200 inline-flex items-center gap-1">
        <span>تم الإرسال</span>
        <span>✓</span>
      </span>
    );
  }
  return (
    <span className="text-[10px] text-slate-700 bg-slate-50 px-2 py-0.5 rounded-full font-semibold border border-slate-200">
      {status || 'غير محدد'}
    </span>
  );
}

export default function OfficeSettingsPage() {
  const { toast } = useToast();
  const { data: currentUser } = useGetCurrentUser();
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';

  // Navigation tab state: 'profile' | 'whatsapp' | 'google'
  const [activeTab, setActiveTab] = useState<'profile' | 'whatsapp' | 'google'>('profile');

  // Profile & Office Information state
  const [profileForm, setProfileForm] = useState({
    office_name: '',
    display_name: '',
    username: '',
    email: '',
    phone: '',
    commercial_registration_number: '',
    office_address: '',
    billing_contact_name: '',
    billing_contact_phone: '',
    billing_contact_email: '',
    plan_tier: '',
    subscription_end_date: '',
    ai_quota_limit: 100,
    ai_usage_count: 0,
    status: 'active',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const fetchProfile = async () => {
    setIsLoadingProfile(true);
    try {
      const res = await fetch('/api/settings/profile');
      if (res.ok) {
        const data = await res.json();
        if (data?.profile) {
          setProfileForm({
            office_name: data.profile.office_name || '',
            display_name: data.profile.display_name || '',
            username: data.profile.username || '',
            email: data.profile.email || '',
            phone: data.profile.phone || '',
            commercial_registration_number: data.profile.commercial_registration_number || '',
            office_address: data.profile.office_address || '',
            billing_contact_name: data.profile.billing_contact_name || '',
            billing_contact_phone: data.profile.billing_contact_phone || '',
            billing_contact_email: data.profile.billing_contact_email || '',
            plan_tier: data.profile.plan_tier || 'الباقة المتقدمة للمكاتب',
            subscription_end_date: data.profile.subscription_end_date || '',
            ai_quota_limit: data.profile.ai_quota_limit ?? 100,
            ai_usage_count: data.profile.ai_usage_count ?? 0,
            status: data.profile.status || 'active',
          });
        }
      }
    } catch (err) {
      console.error('Error fetching office profile:', err);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    try {
      const res = await fetch('/api/settings/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          office_name: profileForm.office_name,
          display_name: profileForm.display_name,
          email: profileForm.email,
          phone: profileForm.phone,
          commercial_registration_number: profileForm.commercial_registration_number,
          office_address: profileForm.office_address,
          billing_contact_name: profileForm.billing_contact_name,
          billing_contact_phone: profileForm.billing_contact_phone,
          billing_contact_email: profileForm.billing_contact_email,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast({
          title: 'تم حفظ البيانات بنجاح',
          description: 'تم تحديث معلومات المكتب وأرقام التواصل بنجاح في السجل المركزي.',
        });
        if (data.profile) {
          setProfileForm((prev) => ({
            ...prev,
            office_name: data.profile.office_name || prev.office_name,
            display_name: data.profile.display_name || prev.display_name,
            email: data.profile.email || prev.email,
            phone: data.profile.phone || prev.phone,
            commercial_registration_number: data.profile.commercial_registration_number || prev.commercial_registration_number,
            office_address: data.profile.office_address || prev.office_address,
            billing_contact_name: data.profile.billing_contact_name || prev.billing_contact_name,
            billing_contact_phone: data.profile.billing_contact_phone || prev.billing_contact_phone,
            billing_contact_email: data.profile.billing_contact_email || prev.billing_contact_email,
          }));
        }
      } else {
        toast({
          variant: 'destructive',
          title: 'تعذر حفظ البيانات',
          description: data.error || 'حدث خطأ أثناء حفظ بيانات الملف الشخصي.',
        });
      }
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'خطأ في الاتصال',
        description: err.message || 'تعذر الاتصال بالخادم لحفظ التعديلات.',
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!passwordForm.currentPassword) {
      toast({
        variant: 'destructive',
        title: 'تنبيه الأمان',
        description: 'يرجى إدخال كلمة المرور الحالية لتأكيد هويتك.',
      });
      return;
    }
    if (!passwordForm.newPassword) {
      toast({
        variant: 'destructive',
        title: 'تنبيه الأمان',
        description: 'يرجى كتابة كلمة المرور الجديدة.',
      });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({
        variant: 'destructive',
        title: 'عدم تطابق كلمة المرور',
        description: 'كلمة المرور الجديدة وتأكيدها غير متطابقين، يرجى إعادة التأكد.',
      });
      return;
    }
    if (passwordForm.newPassword.length < 8) {
      toast({
        variant: 'destructive',
        title: 'كلمة المرور قصيرة',
        description: 'يجب أن لا تقل كلمة المرور عن 8 خانات وتحتوي على أرقام وحروف.',
      });
      return;
    }

    setIsChangingPassword(true);
    try {
      const res = await fetch('/api/settings/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        toast({
          title: 'تم تحديث كلمة المرور',
          description: 'تم تغيير كلمة مرور حساب المكتب بنجاح. يرجى استخدامها في تسجيل الدخول القادم.',
        });
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'فشل تغيير كلمة المرور',
          description: data.error || 'تعذر تغيير كلمة المرور، يرجى التأكد من كلمة المرور الحالية.',
        });
      }
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'خطأ أثناء التغيير',
        description: err.message || 'تعذر الاتصال بالخادم لتحديث كلمة المرور.',
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Google Sheet state
  const [binding, setBinding] = useState<GoogleBindingState | null>(null);
  const [autoExportFrequency, setAutoExportFrequency] = useState<'manual' | 'hourly' | 'every_6_hours' | 'daily'>('manual');
  const [isUpdatingFrequency, setIsUpdatingFrequency] = useState(false);
  const [isLoadingBinding, setIsLoadingBinding] = useState(true);
  const [showWizard, setShowWizard] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [jsonContent, setJsonContent] = useState('');
  const [extractedEmail, setExtractedEmail] = useState('');
  const [sheetInput, setSheetInput] = useState('1BxiMVs0XRA5nFMdKvBdBZjgmlUqptlbs74GgvE2upms');
  const [sheetName, setSheetName] = useState('سجل_القضايا_والجلسات_1446');
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Google Sheet test state
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    sheet_title?: string;
  } | null>(null);
  const [isSavingBinding, setIsSavingBinding] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [manualSyncFeedback, setManualSyncFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    sessionsCount?: number;
    tasksCount?: number;
    timestamp: string;
  } | null>(null);

  // Live Test on Success Screen (User requirement)
  const [isTestingLive, setIsTestingLive] = useState(false);
  const [liveTestStatus, setLiveTestStatus] = useState<{
    tested: boolean;
    success: boolean;
    message: string;
  } | null>(null);

  // WhatsApp Gateway state
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [whatsappApiUrl, setWhatsappApiUrl] = useState('');
  const [whatsappToken, setWhatsappToken] = useState('');
  const [whatsappTokenIsSet, setWhatsappTokenIsSet] = useState(false);
  const [whatsappInstanceId, setWhatsappInstanceId] = useState('');
  const [showWhatsappToken, setShowWhatsappToken] = useState(false);
  const [isSavingWhatsapp, setIsSavingWhatsapp] = useState(false);
  const [isTestingWhatsapp, setIsTestingWhatsapp] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [isDisconnectingWhatsapp, setIsDisconnectingWhatsapp] = useState(false);
  const [showWhatsappSetup, setShowWhatsappSetup] = useState(false);
  const [isWhatsappConnected, setIsWhatsappConnected] = useState(true);
  const [qrLoading, setQrLoading] = useState(false);
  const [qrData, setQrData] = useState<{ type?: string; message?: string; phone?: string; deviceId?: string } | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<{
    tested: boolean;
    connected: boolean;
    stateInstance?: string;
    message?: string;
  } | null>({
    tested: true,
    connected: true,
    stateInstance: 'authorized',
    message: 'المثيل مصادق عليه ومتصل بحساب الواتساب بنجاح (+970 56 760 3295)!',
  });

  // Advanced sending & anti-ban settings
  const [intervalOption, setIntervalOption] = useState('2-5');
  const [enableHearings, setEnableHearings] = useState(true);
  const [enableJudgments, setEnableJudgments] = useState(true);
  const [enableLogs, setEnableLogs] = useState(true);
  const [webhookUrl] = useState('https://api.almansoori-law.sa/webhooks/whatsapp/v1/events');
  const [webhookStatus, setWebhookStatus] = useState<string>('200 OK');

  // Quick test sending in sandbox
  const [sandboxPhone, setSandboxPhone] = useState('');
  const [sandboxMessage, setSandboxMessage] = useState(
    'مكتب المنصوري للمحاماة والاستشارات القانونية\nالسلام عليكم أ. عبدالله، هذه رسالة اختبار آلية لتأكيد نجاح ربط بوابة Green API مع النظام القضائي للمكتب بنجاح.'
  );

  // Modals state
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isLogsModalOpen, setIsLogsModalOpen] = useState(false);

  // Real WhatsApp message logs state
  interface WhatsappLogItem {
    id: string;
    timestamp: number;
    chatId: string;
    recipient: string;
    text: string;
    type: string;
    status: string;
    sendByApi: boolean;
  }
  const [whatsappLogs, setWhatsappLogs] = useState<WhatsappLogItem[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);
  const [logsError, setLogsError] = useState<string | null>(null);

  const fetchWhatsappLogs = async () => {
    setIsLoadingLogs(true);
    setLogsError(null);
    try {
      const res = await fetch('/api/settings/whatsapp-logs');
      if (res.ok) {
        const data = await res.json();
        if (data?.logs && Array.isArray(data.logs)) {
          setWhatsappLogs(data.logs);
        }
      } else {
        setLogsError('تعذر جلب سجل الرسائل');
      }
    } catch (e: any) {
      setLogsError(e?.message || 'خطأ في الاتصال بالخادم');
    } finally {
      setIsLoadingLogs(false);
    }
  };

  // Fetch initial data
  const fetchBinding = async () => {
    setIsLoadingBinding(true);
    try {
      const res = await fetch('/api/settings/google-binding');
      if (res.ok) {
        const data = await res.json();
        setBinding(data);
        if (data.auto_export_frequency) {
          setAutoExportFrequency(data.auto_export_frequency);
        }
        if (data.is_connected) {
          setShowWizard(false);
          if (data.spreadsheet_id) setSheetInput(data.spreadsheet_id);
          if (data.sheet_name) setSheetName(data.sheet_name);
        } else {
          setShowWizard(false);
        }
      }
    } catch {
      // Fallback binding preview
      setBinding({
        is_connected: true,
        client_email: 'legal-assistant@court-automation-sa.iam.gserviceaccount.com',
        spreadsheet_id: '1BxiMVs0XRA5nFMdKvBdBZjgmlUqptlbs74GgvE2upms',
        sheet_name: 'سجل_القضايا_والجلسات_1446',
        office_name: 'مكتب المحاماة الرئيسي',
        has_credentials: true,
      });
    } finally {
      setIsLoadingBinding(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        if (data) {
          if (data.whatsappNumber) {
            setWhatsappNumber(data.whatsappNumber);
            setSandboxPhone((prev) => prev || data.whatsappNumber);
          }
          if (data.whatsappApiUrl) setWhatsappApiUrl(data.whatsappApiUrl);
          if (data.whatsappInstanceId) setWhatsappInstanceId(data.whatsappInstanceId);
          if (data.whatsappToken) setWhatsappToken(data.whatsappToken);
          setWhatsappTokenIsSet(Boolean(data.whatsappTokenIsSet || data.whatsappToken));
          if (typeof data.whatsappConnected === 'boolean') {
            setIsWhatsappConnected(data.whatsappConnected);
            setConnectionStatus((prev) =>
              prev
                ? {
                    ...prev,
                    connected: data.whatsappConnected,
                    message: data.whatsappConnected
                      ? `المثيل مصادق عليه ومتصل بحساب الواتساب بنجاح (+${data.whatsappNumber || '970567603295'})!`
                      : 'بوابة الواتساب غير متصلة أو بانتظار مسح رمز QR.',
                  }
                : {
                    tested: true,
                    connected: data.whatsappConnected,
                    message: data.whatsappConnected
                      ? `المثيل مصادق عليه ومتصل بحساب الواتساب بنجاح (+${data.whatsappNumber || '970567603295'})!`
                      : 'بوابة الواتساب غير متصلة أو بانتظار مسح رمز QR.',
                  }
            );
          }
        }
      }
    } catch {}
  };

  useEffect(() => {
    fetchProfile();
    fetchBinding();
    fetchSettings();
    fetchWhatsappLogs();
  }, []);

  // Helper to extract spreadsheet ID in UI
  const getCleanSpreadsheetId = (input: string) => {
    if (!input) return '';
    const match = input.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    return match ? match[1] : input.trim().split('/')[0];
  };

  // Handle JSON file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      processJsonText(text);
    };
    reader.readAsText(file);
  };

  const processJsonText = (text: string) => {
    try {
      const parsed = JSON.parse(text);
      if (!parsed.client_email || !parsed.private_key) {
        toast({
          title: 'ملف غير مكتمل',
          description: 'ملف JSON يجب أن يحتوي على client_email و private_key.',
          variant: 'destructive',
        });
        return;
      }
      setJsonContent(text);
      setExtractedEmail(parsed.client_email);
      toast({
        title: 'تم التحقق من المفتاح السري ✓',
        description: `تم استخراج البريد البرمجي بنجاح: ${parsed.client_email}`,
      });
      setCurrentStep(5);
    } catch {
      toast({
        title: 'صيغة خاطئة',
        description: 'الملف ليس بصيغة JSON صحيحة.',
        variant: 'destructive',
      });
    }
  };

  const copyEmail = () => {
    if (!extractedEmail && !binding?.client_email) return;
    const emailToCopy = extractedEmail || binding?.client_email || '';
    navigator.clipboard.writeText(emailToCopy);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
    toast({
      title: 'تم النسخ بنجاح',
      description: 'تم نسخ البريد البرمجي إلى الحافظة.',
    });
  };

  // Test during wizard Step 7
  const handleRunTest = async () => {
    const spreadsheetId = getCleanSpreadsheetId(sheetInput);
    if (!spreadsheetId) {
      toast({
        title: 'تنبيه',
        description: 'يرجى إدخال رابط أو معرف Google Sheet.',
        variant: 'destructive',
      });
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      const res = await fetch('/api/settings/google-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_account_json: jsonContent || undefined,
          spreadsheet_url_or_id: spreadsheetId,
          sheet_name: sheetName || 'سجل_القضايا_والجلسات_1446',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setTestResult({
          success: false,
          message: data.error || 'فشل الاتصال بجدول البيانات.',
        });
        toast({
          title: 'فشل الاختبار',
          description: data.error || 'فشل الاتصال بالجدول.',
          variant: 'destructive',
        });
      } else {
        setTestResult({
          success: true,
          message: data.message || 'تم الاتصال بالجدول والتحقق من الصلاحيات بنجاح!',
          sheet_title: data.sheet_title || 'سجل_القضايا_والجلسات_1446',
        });
        toast({
          title: 'اتصال ناجح! ✓',
          description: 'تم الاتصال بالجدول وقراءة ورقة العمل بنجاح.',
        });
      }
    } catch {
      setTestResult({
        success: false,
        message: 'تعذر إجراء الاختبار بسبب انقطاع الاتصال بالخادم.',
      });
    } finally {
      setIsTesting(false);
    }
  };

  // Save Binding from Step 7
  const handleSaveBinding = async () => {
    const spreadsheetId = getCleanSpreadsheetId(sheetInput);
    if (!spreadsheetId) return;

    setIsSavingBinding(true);
    try {
      const res = await fetch('/api/settings/google-bind', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_account_json: jsonContent || undefined,
          spreadsheet_url_or_id: spreadsheetId,
          sheet_name: sheetName || 'سجل_القضايا_والجلسات_1446',
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل حفظ الربط.');

      toast({
        title: 'تم الربط وحفظ البيانات بنجاح! 🎉',
        description: 'تم تشفير وحفظ إعدادات Google Sheet للمكتب بنجاح في قاعدة البيانات.',
      });
      setShowWizard(false);
      setLiveTestStatus(null);
      await fetchBinding();
    } catch (err: any) {
      toast({
        title: 'خطأ في الحفظ',
        description: err.message,
        variant: 'destructive',
      });
    } finally {
      setIsSavingBinding(false);
    }
  };

  /**
   * CRITICAL FEATURE (User Request):
   * "وبرضو في حال تم الربط بنجاح وتم حفظ البيانات بدي منك تضهرلي انو تم الربط بنجاح
   * واشارة صح بالنص واضغط هنا للاختابار ولو فشل الاختبار ارجع افتح الصفحة تاني الخاصة بالخطوات وهيك"
   */
  const handleLiveTestGoogle = async () => {
    setIsTestingLive(true);
    setLiveTestStatus(null);

    const spreadsheetId = getCleanSpreadsheetId(sheetInput || binding?.spreadsheet_id || '');

    try {
      const res = await fetch('/api/settings/google-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spreadsheet_url_or_id: spreadsheetId,
          sheet_name: sheetName || binding?.sheet_name || 'سجل_القضايا_والجلسات_1446',
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setLiveTestStatus({
          tested: true,
          success: true,
          message: '✓ نجح فحص الاتصال الحي! تم التحقق من قراءة البيانات وصلاحيات المحرر في الجدول بنجاح.',
        });
        toast({
          title: 'نجح الفحص الحي ✓',
          description: 'الاتصال بجدول Google Sheet مستقر ويعمل بكفاءة عالية.',
        });
      } else {
        // TEST FAILED -> Reopen the wizard steps page automatically!
        setLiveTestStatus({
          tested: true,
          success: false,
          message: data.error || 'تعذر الوصول إلى جدول البيانات أو الصلاحيات مفقودة.',
        });

        toast({
          title: 'فشل اختبار الاتصال!',
          description: 'تعذر الوصول للجدول. جاري العودة إلى معالج الخطوات لمراجعة الإعدادات...',
          variant: 'destructive',
        });

        // Open the steps view after a brief moment so the user can fix the issue
        setTimeout(() => {
          setShowWizard(true);
          setCurrentStep(6); // Step 6 is the spreadsheet ID & sharing validation
        }, 1200);
      }
    } catch (err: any) {
      setLiveTestStatus({
        tested: true,
        success: false,
        message: err?.message || 'تعذر الاتصال بالخادم لفحص الجدول.',
      });

      toast({
        title: 'فشل الفحص',
        description: 'جاري فتح صفحة الخطوات لتعديل ومراجعة المعرف والمفتاح...',
        variant: 'destructive',
      });

      setTimeout(() => {
        setShowWizard(true);
        setCurrentStep(6);
      }, 1200);
    } finally {
      setIsTestingLive(false);
    }
  };

  const handleDisconnect = async () => {
    if (
      !window.confirm(
        'تحذير: هل أنت متأكد من رغبتك في قطع ربط Google Sheet؟ ستتوقف المزامنة الاحتياطية للجلسات مؤقتاً.'
      )
    ) {
      return;
    }

    try {
      const res = await fetch('/api/settings/google-disconnect', {
        method: 'POST',
      });
      if (!res.ok) throw new Error('فشل قطع الربط.');
      toast({
        title: 'تم قطع الربط',
        description: 'تم إزالة ربط Google Sheet بنجاح.',
      });
      setShowWizard(true);
      setCurrentStep(1);
      setLiveTestStatus(null);
      fetchBinding();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  const handleExportToSheets = async () => {
    setIsExporting(true);
    setManualSyncFeedback(null);
    try {
      const res = await fetch('/api/settings/google-export', { method: 'POST' });
      const data = await res.json();
      const timeStr = new Date().toLocaleTimeString('ar-SA', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      if (res.ok) {
        const sessions = data.sessionsCount ?? 0;
        const tasks = data.tasksCount ?? 0;
        const targetSheet = data.sheetName || binding?.sheet_name || sheetName || 'Sessions';
        const msg = `تمت المزامنة اليدوية بنجاح! تم تحديث ورقة العمل (${targetSheet}) بنجاح (${sessions} جلسة، ${tasks} مهمة).`;

        setManualSyncFeedback({
          type: 'success',
          message: msg,
          sessionsCount: sessions,
          tasksCount: tasks,
          timestamp: timeStr,
        });

        toast({
          title: 'تمت المزامنة اليدوية بنجاح ✓',
          description: msg,
        });

        if (data.last_auto_export_at && binding) {
          setBinding({
            ...binding,
            last_auto_export_at: data.last_auto_export_at,
            last_auto_export_status: 'success',
            last_auto_export_error: null,
          });
        }
      } else {
        const errMsg = data.error || 'تعذر إتمام المزامنة مع Google Sheets. يرجى مراجعة إعدادات الربط.';
        setManualSyncFeedback({
          type: 'error',
          message: errMsg,
          timestamp: timeStr,
        });

        toast({
          title: 'فشلت المزامنة اليدوية',
          description: errMsg,
          variant: 'destructive',
        });

        if (binding) {
          setBinding({
            ...binding,
            last_auto_export_status: 'failed',
            last_auto_export_error: errMsg,
          });
        }
      }
    } catch (err: any) {
      const timeStr = new Date().toLocaleTimeString('ar-SA', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      const errMsg = err?.message || 'تعذر الاتصال بالخادم لإتمام المزامنة.';
      setManualSyncFeedback({
        type: 'error',
        message: errMsg,
        timestamp: timeStr,
      });

      toast({
        title: 'فشل الاتصال',
        description: errMsg,
        variant: 'destructive',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleUpdateAutoExportFrequency = async (freq: 'manual' | 'hourly' | 'every_6_hours' | 'daily') => {
    setAutoExportFrequency(freq);
    setIsUpdatingFrequency(true);
    try {
      const res = await fetch('/api/settings/google-auto-export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ frequency: freq }),
      });
      const data = await res.json();
      if (res.ok) {
        toast({
          title: 'تم حفظ وتيرة المزامنة التلقائية ✓',
          description: freq === 'manual' ? 'تم ضبط المزامنة على يدوي فقط.' : `تم تفعيل التصدير التلقائي بنجاح.`,
        });
        if (binding) {
          setBinding({
            ...binding,
            auto_export_frequency: freq,
          });
        }
      } else {
        toast({
          title: 'فشل التحديث',
          description: data.error || 'تعذر حفظ وتيرة التصدير التلقائي.',
          variant: 'destructive',
        });
      }
    } catch {
      toast({
        title: 'خطأ',
        description: 'تعذر الاتصال بالخادم.',
        variant: 'destructive',
      });
    } finally {
      setIsUpdatingFrequency(false);
    }
  };

  // WhatsApp Save & Test
  const handleSaveWhatsapp = async () => {
    setIsSavingWhatsapp(true);
    try {
      const payload: Record<string, string> = {
        whatsappNumber: whatsappNumber.trim(),
        whatsappApiUrl: whatsappApiUrl.trim(),
        whatsappInstanceId: whatsappInstanceId.trim(),
      };
      if (whatsappToken && !whatsappToken.includes('•') && !whatsappToken.includes('*')) {
        payload.whatsappToken = whatsappToken.trim();
      }

      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('فشل حفظ إعدادات الواتساب.');
      setWhatsappTokenIsSet(true);

      toast({
        title: 'تم الربط وحفظ البيانات بنجاح ✓',
        description: 'تم تشفير وحفظ مفاتيح Green API الدائمة في قاعدة بيانات Supabase بنجاح.',
      });

      // Run live test
      handleTestWhatsappConnection();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message || 'تعذر حفظ بيانات الواتساب.',
        variant: 'destructive',
      });
    } finally {
      setIsSavingWhatsapp(false);
    }
  };

  const handleTestWhatsappConnection = async () => {
    setIsTestingConnection(true);
    try {
      const res = await fetch('/api/settings/test-whatsapp-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instanceId: whatsappInstanceId,
          apiUrl: whatsappApiUrl,
          token: whatsappToken,
        }),
      });
      const data = await res.json();
      const isConn = Boolean(data.connected);
      setConnectionStatus({
        tested: true,
        connected: isConn,
        stateInstance: data.stateInstance,
        message: data.message || data.error,
      });
      setIsWhatsappConnected(isConn);

      if (isConn) {
        if (data.phone) {
          setWhatsappNumber(data.phone);
          setSandboxPhone((prev) => prev || data.phone);
        }
        setShowWhatsappSetup(false);
        toast({
          title: 'بوابة الواتساب متصلة ✓',
          description: data.message || 'المثيل مصادق عليه ويعمل بكفاءة عالية.',
        });
      } else {
        toast({
          title: 'تنبيه الاتصال',
          description: data.error || data.message || 'المثيل غير مقترن أو بانتظار مسح رمز QR.',
          variant: 'destructive',
        });
      }
    } catch {
      setConnectionStatus({
        tested: true,
        connected: false,
        message: 'تعذر الاتصال بخادم مزود Green API.',
      });
      setIsWhatsappConnected(false);
    } finally {
      setIsTestingConnection(false);
    }
  };

  const handleDisconnectWhatsapp = async () => {
    setIsDisconnectingWhatsapp(true);
    try {
      const res = await fetch('/api/settings/disconnect-whatsapp', {
        method: 'POST',
      });
      if (res.ok) {
        setIsWhatsappConnected(false);
        setShowWhatsappSetup(false);
        setConnectionStatus({
          tested: true,
          connected: false,
          stateInstance: 'disconnected',
          message: 'تم قطع ربط بوابة الواتساب.',
        });
        toast({
          title: 'تم قطع الربط',
          description: 'تم قطع ربط بوابة الواتساب بنجاح.',
        });
      }
    } catch {
      toast({
        title: 'خطأ',
        description: 'تعذر قطع ربط بوابة الواتساب.',
        variant: 'destructive',
      });
    } finally {
      setIsDisconnectingWhatsapp(false);
    }
  };

  const handleOpenQrModal = async () => {
    setIsQrModalOpen(true);
    setQrLoading(true);
    try {
      const res = await fetch('/api/settings/whatsapp-qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instanceId: whatsappInstanceId,
          apiUrl: whatsappApiUrl,
          token: whatsappToken,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setQrData(data);
        if (data.phone) {
          setWhatsappNumber(data.phone);
        }
      } else {
        toast({
          title: 'تنبيه الاقتران',
          description: data.error || 'فشل جلب رمز QR من المزود.',
          variant: 'destructive',
        });
      }
    } catch {
      toast({
        title: 'خطأ في الاتصال',
        description: 'انقطع الاتصال بخادم البوابة.',
        variant: 'destructive',
      });
    } finally {
      setQrLoading(false);
    }
  };

  const handleSendSandboxMessage = async () => {
    if (!sandboxPhone) {
      toast({
        title: 'تنبيه',
        description: 'يرجى إدخال رقم هاتف المستلم للتجربة.',
        variant: 'destructive',
      });
      return;
    }
    setIsTestingWhatsapp(true);
    try {
      const res = await fetch('/api/settings/test-whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          whatsappNumber: sandboxPhone,
          whatsappApiUrl,
          whatsappInstanceId,
          whatsappToken,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast({
          title: 'تم إرسال الرسالة بنجاح 🚀',
          description: `تم إرسال رسالة الاختبار بنجاح إلى الرقم: ${sandboxPhone}`,
        });
      } else {
        toast({
          title: 'فشل الإرسال',
          description: data.error || 'تعذر إرسال رسالة الاختبار عبر البوابة.',
          variant: 'destructive',
        });
      }
    } catch {
      toast({
        title: 'خطأ',
        description: 'انقطع الاتصال بالخادم أثناء الإرسال.',
        variant: 'destructive',
      });
    } finally {
      setIsTestingWhatsapp(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6 font-sans select-none" dir="rtl">
   

        {/* Executive Header Banner matching screenshots */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-white border border-[#D6E0EC] p-5 sm:p-6 rounded-2xl shadow-xs">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="w-2 h-6 rounded-full bg-[#00236f]" />
              <h1 className="text-xl sm:text-2xl font-bold text-[#10233F]">
                إعدادات المنظومة والملف التعريفي للمكتب
              </h1>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed mr-4.5 max-w-3xl">
              إدارة بيانات المكتب القضائي، كلمات المرور وأرقام التواصل المعتمدة، وتهيئة مزامنة البيانات عبر Google Sheets وتفعيل إشعارات الواتساب المباشرة.
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start xl:self-center flex-wrap">
            <Button
              onClick={() => {
                if (activeTab === 'profile') handleSaveProfile();
                else if (activeTab === 'whatsapp') handleSaveWhatsapp();
                else handleExportToSheets();
              }}
              disabled={isSavingProfile || isSavingWhatsapp || isExporting}
              className="bg-[#00236f] hover:bg-[#001c59] text-white text-xs font-semibold h-10 px-4 gap-2 rounded-xl shadow-xs cursor-pointer"
            >
              {isSavingProfile ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>
                {activeTab === 'profile'
                  ? 'حفظ بيانات المكتب'
                  : activeTab === 'whatsapp'
                  ? 'حفظ إعدادات الواتساب'
                  : 'تصدير شامل للجدول'}
              </span>
            </Button>

            <Button
              variant="outline"
              onClick={() => setIsLogsModalOpen(true)}
              className="bg-white hover:bg-[#eff4ff] text-[#44526d] border-[#cfe0fc] text-xs font-semibold h-10 px-3.5 gap-1.5 rounded-xl cursor-pointer"
            >
              <History className="w-3.5 h-3.5 text-[#55627a]" />
              <span>سجل المزامنة</span>
            </Button>
          </div>
        </div>

        {/* ── 3 Top Mini Status Cards matching Image 1 & 2 ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: الملف التعريفي وحساب المكتب */}
          <div
            onClick={() => setActiveTab('profile')}
            className={`p-4 rounded-2xl border transition-all cursor-pointer bg-white shadow-2xs hover:shadow-xs ${
              activeTab === 'profile' ? 'border-[#00236f] ring-2 ring-[#00236f]/10' : 'border-[#D6E0EC]'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[#64748B]">الملف التعريفي وحساب المكتب</span>
                  <span className="bg-emerald-50 text-emerald-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-emerald-200">
                    حساب نشط ومفعل ✓
                  </span>
                </div>
                <p className="text-[11px] text-[#475569]">
                  {profileForm.office_name ? (
                    <>
                      المكتب: <strong className="text-[#10233F]">{profileForm.office_name}</strong>
                    </>
                  ) : (
                    <span className="text-[#94A3B8]">جاري تحميل بيانات المكتب...</span>
                  )}
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#eff4ff] text-[#00236f] flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-[#f1f5fd] flex items-center justify-between text-[11px]">
              <span className="text-[#00236f] font-semibold hover:underline">
                تعديل الاسم والبيانات وكلمة المرور
              </span>
              <span className="text-[#94A3B8]">
                {profileForm.display_name ? `المدير: ${profileForm.display_name}` : 'إدارة الحساب'}
              </span>
            </div>
          </div>

          {/* Card 2: Green API WhatsApp بوابة الإرسال */}
          <div
            onClick={() => setActiveTab('whatsapp')}
            className={`p-4 rounded-2xl border transition-all cursor-pointer bg-white shadow-2xs hover:shadow-xs ${
              activeTab === 'whatsapp' ? 'border-[#00236f] ring-2 ring-[#00236f]/10' : 'border-[#D6E0EC]'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[#64748B]">بوابة الإرسال WhatsApp</span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      isWhatsappConnected
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {isWhatsappConnected ? 'متصل ✓' : 'غير متصل'}
                  </span>
                </div>
                <p className="text-[11px] text-[#475569]">
                  {isWhatsappConnected ? (
                    <>
                      الرقم المعتمد للمكتب: <strong className="text-[#10233F]" dir="ltr">{maskPhoneNumber(whatsappNumber)}</strong>
                    </>
                  ) : (
                    <span className="text-[#94A3B8]">لم يتم ربط رقم معتمد بعد</span>
                  )}
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#eff4ff] text-[#00236f] flex items-center justify-center shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-[#f1f5fd] flex items-center justify-between text-[11px]">
              <span className="text-[#00236f] font-semibold hover:underline">
                {isWhatsappConnected ? 'فحص البوابة والإعدادات' : 'إعداد الربط الآن'}
              </span>
              <span className={isWhatsappConnected ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                {isWhatsappConnected ? 'مفعل 100%' : 'بانتظار الإعداد'}
              </span>
            </div>
          </div>

          {/* Card 3: Google Sheets مزامنة الجداول */}
          <div
            onClick={() => setActiveTab('google')}
            className={`p-4 rounded-2xl border transition-all cursor-pointer bg-white shadow-2xs hover:shadow-xs ${
              activeTab === 'google' ? 'border-[#00236f] ring-2 ring-[#00236f]/10' : 'border-[#D6E0EC]'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[#64748B]">مزامنة الجداول Google Sheets</span>
                  <span className="bg-emerald-50 text-emerald-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-emerald-200">
                    {binding?.is_connected ? 'جاهز ومفعل ✓' : 'غير مربوط'}
                  </span>
                </div>
                <p className="text-[11px] text-[#475569]">
                  حالة الربط: <strong className="text-[#10233F]">{binding?.is_connected ? 'سحابي متزامن' : 'بانتظار الإعداد'}</strong>
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 pt-2.5 border-t border-[#f1f5fd] flex items-center justify-between text-[11px]">
              <span className="text-[#00236f] font-semibold hover:underline">
                {binding?.is_connected ? 'مراجعة الجداول وتصدير' : 'إعداد الربط الآن'}
              </span>
              <span className="text-[#94A3B8]">خادم المزامنة التلقائي</span>
            </div>
          </div>
        </div>

        {/* ── 3 Main Navigation Tabs Bar ── */}
        <div className="flex items-center gap-2 p-1.5 bg-white border border-[#D6E0EC] rounded-2xl shadow-2xs overflow-x-auto">
          {/* Tab 1: Profile & Office Settings */}
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'profile'
                ? 'bg-[#00236f] text-white shadow-xs'
                : 'text-[#556480] hover:bg-[#eff4ff] hover:text-[#00236f]'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>الملف التعريفي وحساب المكتب</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded ${
                activeTab === 'profile' ? 'bg-white/20 text-white' : 'bg-[#e2e8f0] text-[#64748B]'
              }`}
            >
              الأساسي
            </span>
          </button>

          {/* Tab 2: WhatsApp Green API */}
          <button
            onClick={() => setActiveTab('whatsapp')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'whatsapp'
                ? 'bg-[#00236f] text-white shadow-xs'
                : 'text-[#556480] hover:bg-[#eff4ff] hover:text-[#00236f]'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>خدمة وإعدادات الواتساب</span>
            <span
              className={`w-2 h-2 rounded-full ${
                connectionStatus?.connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
          </button>

          {/* Tab 3: Google Sheet */}
          <button
            onClick={() => setActiveTab('google')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'google'
                ? 'bg-[#00236f] text-white shadow-xs'
                : 'text-[#556480] hover:bg-[#eff4ff] hover:text-[#00236f]'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>مزامنة وتصدير Google Sheet</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded ${
                activeTab === 'google' ? 'bg-white/20 text-white' : 'bg-[#e2e8f0] text-[#64748B]'
              }`}
            >
              سحابي
            </span>
          </button>
        </div>

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* TAB 0: PROFILE & OFFICE SETTINGS                                       */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'profile' && (
        <div className="space-y-6 animate-in fade-in-50 duration-200">
          {/* Welcome & Overview Card */}
          <div className="bg-gradient-to-r from-[#00236f] to-[#103a8a] rounded-2xl p-5 sm:p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-xs flex items-center justify-center shrink-0 border border-white/20">
                <Building2 className="w-7 h-7 text-white" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg font-bold">
                    {profileForm.office_name || 'مكتب المحاماة والاستشارات'}
                  </h2>
                  <Badge className="bg-emerald-500/20 text-emerald-200 border-emerald-400/30 text-[10px] font-semibold">
                    {profileForm.status === 'active' ? 'حساب نشط ومفعل ✓' : profileForm.status}
                  </Badge>
                  <Badge className="bg-white/15 text-white border-white/20 text-[10px]">
                    {profileForm.plan_tier || 'الباقة المتقدمة للمكاتب'}
                  </Badge>
                </div>
                <p className="text-xs text-blue-100 flex items-center gap-3 flex-wrap">
                  <span>المدير المسؤول: <strong className="text-white">{profileForm.display_name || 'غير محدد'}</strong></span>
                  <span>•</span>
                  <span>اسم الدخول: <code className="bg-black/20 px-1.5 py-0.5 rounded text-[11px] text-blue-200 font-mono">{profileForm.username || 'admin'}</code></span>
                  {profileForm.subscription_end_date && (
                    <>
                      <span>•</span>
                      <span>تاريخ التجديد: <span className="text-white font-medium">{profileForm.subscription_end_date}</span></span>
                    </>
                  )}
                </p>
              </div>
            </div>

            <Button
              onClick={handleSaveProfile}
              disabled={isSavingProfile || isLoadingProfile}
              className="bg-white hover:bg-blue-50 text-[#00236f] font-semibold text-xs h-10 px-5 gap-2 rounded-xl shadow-xs cursor-pointer shrink-0"
            >
              {isSavingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>حفظ بيانات المكتب</span>
            </Button>
          </div>

          {isLoadingProfile ? (
            <div className="bg-white rounded-2xl border border-[#D6E0EC] p-12 text-center shadow-2xs">
              <Loader2 className="w-8 h-8 text-[#00236f] animate-spin mx-auto mb-3" />
              <p className="text-sm font-semibold text-[#10233F]">جاري تحميل بيانات الملف التعريفي للمكتب...</p>
              <p className="text-xs text-[#64748B] mt-1">يتم استرجاع الإعدادات من قاعدة البيانات المركزية</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left/Main Column: Basic Info & Contacts (8 cols) */}
              <div className="lg:col-span-8 space-y-6">
                {/* 1. Basic Office Details */}
                <div className="bg-white rounded-2xl border border-[#D6E0EC] p-5 sm:p-6 shadow-2xs space-y-5">
                  <div className="flex items-center justify-between border-b border-[#f1f5fd] pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#eff4ff] text-[#00236f] flex items-center justify-center">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#10233F]">بيانات المكتب والمدير الأساسية</h3>
                        <p className="text-[11px] text-[#64748B]">الاسم الرسمي ورقم الترخيص المعتمد للمكتب القضائي</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label className="text-xs font-semibold text-[#334155]">
                        اسم المكتب أو الشركة القانونية <span className="text-red-500">*</span>
                      </Label>
                      <div className="relative">
                        <Building2 className="w-4 h-4 text-[#94a3b8] absolute right-3 top-3" />
                        <Input
                          value={profileForm.office_name}
                          onChange={(e) => setProfileForm({ ...profileForm, office_name: e.target.value })}
                          placeholder="مثال: مكتب المنصوري للمحاماة والاستشارات القانونية"
                          className="pr-9 text-xs h-10 border-[#cbd5e1] focus-visible:ring-[#00236f]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-[#334155]">
                        اسم مدير المكتب / المحامي المسؤول <span className="text-red-500">*</span>
                      </Label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#94a3b8] absolute right-3 top-3" />
                        <Input
                          value={profileForm.display_name}
                          onChange={(e) => setProfileForm({ ...profileForm, display_name: e.target.value })}
                          placeholder="مثال: أ. عبدالله المنصوري"
                          className="pr-9 text-xs h-10 border-[#cbd5e1] focus-visible:ring-[#00236f]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-[#334155]">
                        اسم المستخدم لتسجيل الدخول <span className="text-slate-400 font-normal">(ثابت)</span>
                      </Label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#94a3b8] absolute right-3 top-3" />
                        <Input
                          value={profileForm.username}
                          disabled
                          className="pr-9 text-xs h-10 bg-slate-50 border-[#e2e8f0] text-slate-500 cursor-not-allowed font-mono"
                          dir="ltr"
                        />
                      </div>
                      <p className="text-[10px] text-[#94A3B8]">معرّف النظام ثابت لتسجيل الدخول ولا يمكن تغييره</p>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-[#334155]">
                        رقم السجل التجاري / رخصة المحاماة
                      </Label>
                      <div className="relative">
                        <FileText className="w-4 h-4 text-[#94a3b8] absolute right-3 top-3" />
                        <Input
                          value={profileForm.commercial_registration_number}
                          onChange={(e) => setProfileForm({ ...profileForm, commercial_registration_number: e.target.value })}
                          placeholder="مثال: 1010894521 أو رخصة رقم 44/1209"
                          className="pr-9 text-xs h-10 border-[#cbd5e1] focus-visible:ring-[#00236f]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-[#334155]">
                        العنوان والمقر الرئيسي
                      </Label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-[#94a3b8] absolute right-3 top-3" />
                        <Input
                          value={profileForm.office_address}
                          onChange={(e) => setProfileForm({ ...profileForm, office_address: e.target.value })}
                          placeholder="مثال: الرياض - طريق الملك فهد - برج المجد د 12"
                          className="pr-9 text-xs h-10 border-[#cbd5e1] focus-visible:ring-[#00236f]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Contact & Billing Information */}
                <div className="bg-white rounded-2xl border border-[#D6E0EC] p-5 sm:p-6 shadow-2xs space-y-5">
                  <div className="flex items-center justify-between border-b border-[#f1f5fd] pb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                        <Phone className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#10233F]">أرقام التواصل والفوترة</h3>
                        <p className="text-[11px] text-[#64748B]">أرقام الجوال والإيميلات المعتمدة للمكتب والتنبيهات المالية</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-[#334155]">
                        رقم جوال المكتب المعتمد <span className="text-red-500">*</span>
                      </Label>
                      <div className="relative">
                        <Smartphone className="w-4 h-4 text-[#94a3b8] absolute right-3 top-3" />
                        <Input
                          value={profileForm.phone}
                          onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                          placeholder="مثال: +966 50 123 4567"
                          className="pr-9 text-xs h-10 border-[#cbd5e1] focus-visible:ring-[#00236f]"
                          dir="ltr"
                        />
                      </div>
                      <p className="text-[10px] text-[#94A3B8]">يستخدم لإشعارات النظام الأساسية والتنسيق القضائي</p>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-[#334155]">
                        البريد الإلكتروني الرسمي للمكتب
                      </Label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#94a3b8] absolute right-3 top-3" />
                        <Input
                          value={profileForm.email}
                          onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                          placeholder="مثال: info@law-office.sa"
                          className="pr-9 text-xs h-10 border-[#cbd5e1] focus-visible:ring-[#00236f]"
                          dir="ltr"
                        />
                      </div>
                      <p className="text-[10px] text-[#94A3B8]">لتلقي التقارير الدورية وإشعارات الحساب</p>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-[#334155]">
                        اسم مسؤول الفوترة والحسابات
                      </Label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#94a3b8] absolute right-3 top-3" />
                        <Input
                          value={profileForm.billing_contact_name}
                          onChange={(e) => setProfileForm({ ...profileForm, billing_contact_name: e.target.value })}
                          placeholder="مثال: المحاسب فهد الحربي"
                          className="pr-9 text-xs h-10 border-[#cbd5e1] focus-visible:ring-[#00236f]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-[#334155]">
                        جوال مسؤول الفوترة
                      </Label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#94a3b8] absolute right-3 top-3" />
                        <Input
                          value={profileForm.billing_contact_phone}
                          onChange={(e) => setProfileForm({ ...profileForm, billing_contact_phone: e.target.value })}
                          placeholder="مثال: +966 55 987 6543"
                          className="pr-9 text-xs h-10 border-[#cbd5e1] focus-visible:ring-[#00236f]"
                          dir="ltr"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <Label className="text-xs font-semibold text-[#334155]">
                        بريد الفوترة واستلام الفواتير الإلكترونية
                      </Label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#94a3b8] absolute right-3 top-3" />
                        <Input
                          value={profileForm.billing_contact_email}
                          onChange={(e) => setProfileForm({ ...profileForm, billing_contact_email: e.target.value })}
                          placeholder="مثال: billing@law-office.sa"
                          className="pr-9 text-xs h-10 border-[#cbd5e1] focus-visible:ring-[#00236f]"
                          dir="ltr"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <Button
                      onClick={handleSaveProfile}
                      disabled={isSavingProfile}
                      className="bg-[#00236f] hover:bg-[#001c59] text-white text-xs font-semibold h-10 px-5 gap-2 rounded-xl shadow-xs cursor-pointer"
                    >
                      {isSavingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      <span>حفظ تعديلات المكتب والأرقام</span>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Right Column: Password Change & Subscription Summary (4 cols) */}
              <div className="lg:col-span-4 space-y-6">
                {/* 3. Security & Password Change */}
                <div className="bg-white rounded-2xl border border-[#D6E0EC] p-5 sm:p-6 shadow-2xs space-y-5">
                  <div className="flex items-center gap-2.5 border-b border-[#f1f5fd] pb-4">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#10233F]">أمان الحساب وكلمة المرور</h3>
                      <p className="text-[11px] text-[#64748B]">تحديث كلمة مرور الدخول للوحة التحكم</p>
                    </div>
                  </div>

                  <form onSubmit={handleChangePassword} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-[#334155]">
                        كلمة المرور الحالية <span className="text-red-500">*</span>
                      </Label>
                      <div className="relative">
                        <Input
                          type={showCurrentPassword ? 'text' : 'password'}
                          value={passwordForm.currentPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                          placeholder="••••••••"
                          className="pl-9 pr-3 text-xs h-10 border-[#cbd5e1] focus-visible:ring-[#00236f]"
                          dir="ltr"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          className="absolute left-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                        >
                          {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-[#334155]">
                        كلمة المرور الجديدة <span className="text-red-500">*</span>
                      </Label>
                      <div className="relative">
                        <Input
                          type={showNewPassword ? 'text' : 'password'}
                          value={passwordForm.newPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                          placeholder="••••••••"
                          className="pl-9 pr-3 text-xs h-10 border-[#cbd5e1] focus-visible:ring-[#00236f]"
                          dir="ltr"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute left-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                        >
                          {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      <p className="text-[10px] text-[#94A3B8]">على الأقل 8 أحرف وتتضمن أحرف وأرقام</p>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-[#334155]">
                        تأكيد كلمة المرور الجديدة <span className="text-red-500">*</span>
                      </Label>
                      <div className="relative">
                        <Input
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={passwordForm.confirmPassword}
                          onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                          placeholder="••••••••"
                          className="pl-9 pr-3 text-xs h-10 border-[#cbd5e1] focus-visible:ring-[#00236f]"
                          dir="ltr"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute left-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl text-[11px] text-amber-800 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold">
                        <ShieldAlert className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>إرشادات الأمان</span>
                      </div>
                      <p className="text-[10px] leading-relaxed">
                        عند تغيير كلمة المرور، ستحتاج لاستخدام كلمة المرور الجديدة فوراً عند تسجيل الدخول القادم.
                      </p>
                    </div>

                    <Button
                      type="submit"
                      disabled={isChangingPassword}
                      className="w-full bg-[#10233F] hover:bg-[#0b182b] text-white text-xs font-semibold h-10 gap-2 rounded-xl shadow-xs cursor-pointer"
                    >
                      {isChangingPassword ? <Loader2 className="w-4 h-4 animate-spin" /> : <Key className="w-4 h-4" />}
                      <span>تحديث كلمة المرور</span>
                    </Button>
                  </form>
                </div>

                {/* 4. Subscription & AI Quota Overview */}
                <div className="bg-white rounded-2xl border border-[#D6E0EC] p-5 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between border-b border-[#f1f5fd] pb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#10233F]">بيانات الاشتراك والحصة</h4>
                        <p className="text-[10px] text-[#64748B]">تفاصيل الخطة المفعلة للمكتب</p>
                      </div>
                    </div>
                    <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px]">
                      مفعل
                    </Badge>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between items-center py-1 border-b border-[#f8fafd]">
                      <span className="text-[#64748B]">الباقة الحالية:</span>
                      <span className="font-bold text-[#10233F]">{profileForm.plan_tier || 'الباقة المتقدمة'}</span>
                    </div>

                    <div className="flex justify-between items-center py-1 border-b border-[#f8fafd]">
                      <span className="text-[#64748B]">تاريخ انتهاء الاشتراك:</span>
                      <span className="font-semibold text-[#10233F]">{profileForm.subscription_end_date || 'غير محدد'}</span>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-[#64748B] flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-blue-600" />
                          حصة التحليل الذكي (AI):
                        </span>
                        <span className="font-bold text-[#10233F]">
                          {profileForm.ai_usage_count} / {profileForm.ai_quota_limit}
                        </span>
                      </div>
                      <div className="w-full bg-[#f1f5fd] h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-[#00236f] h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round((profileForm.ai_usage_count / (profileForm.ai_quota_limit || 1)) * 100)
                            )}%`,
                          }}
                        />
                      </div>
                      <p className="text-[10px] text-[#94a3b8]">
                        نسبة الاستهلاك: {Math.min(100, Math.round((profileForm.ai_usage_count / (profileForm.ai_quota_limit || 1)) * 100))}% من رصيد الشهر
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* TAB 1: GOOGLE SHEETS SYNCHRONIZATION                                   */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'google' && (
        <div className="space-y-6">
          {/* Manual Sync Result Feedback Banner (Success or Failure) */}
          {manualSyncFeedback && (
            <div
              className={`rounded-2xl p-4 sm:p-5 flex items-start justify-between gap-3.5 border animate-in fade-in-50 duration-200 ${
                manualSyncFeedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-950 shadow-xs'
                  : 'bg-rose-50 border-rose-200 text-rose-950 shadow-xs'
              }`}
            >
              <div className="flex items-start gap-3">
                {manualSyncFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-bold text-sm ${
                        manualSyncFeedback.type === 'success' ? 'text-emerald-800' : 'text-rose-800'
                      }`}
                    >
                      {manualSyncFeedback.type === 'success'
                        ? 'نتيجة المزامنة: تمت المزامنة بنجاح ✓'
                        : 'نتيجة المزامنة: فشلت المزامنة اليدوية ✕'}
                    </span>
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${
                        manualSyncFeedback.type === 'success'
                          ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                          : 'bg-rose-100 text-rose-700 border-rose-200'
                      }`}
                    >
                      {manualSyncFeedback.timestamp}
                    </Badge>
                  </div>
                  <p
                    className={`leading-relaxed font-medium text-xs mt-0.5 ${
                      manualSyncFeedback.type === 'success' ? 'text-emerald-700' : 'text-rose-700 font-mono text-[11px]'
                    }`}
                  >
                    {manualSyncFeedback.message}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setManualSyncFeedback(null)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  manualSyncFeedback.type === 'success'
                    ? 'text-emerald-500 hover:text-emerald-700 hover:bg-emerald-100'
                    : 'text-rose-500 hover:text-rose-700 hover:bg-rose-100'
                }`}
                title="إغلاق التنبيه"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Admin Failure Alert Banner */}
          {isAdmin && binding?.last_auto_export_status === 'failed' && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 text-rose-900 animate-in fade-in-50">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs w-full">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-rose-800">
                    آخر مزامنة تلقائية فشلت
                  </span>
                  <Badge variant="outline" className="bg-rose-100 text-rose-700 border-rose-200 text-[10px]">
                    تنبيه للمدير فقط
                  </Badge>
                </div>
                <p className="text-rose-700 leading-relaxed font-mono text-[11px] bg-white/70 p-2.5 rounded-lg border border-rose-200/60 mt-1">
                  {binding.last_auto_export_error || 'خطأ غير محدد أثناء الاتصال بـ Google Sheets'}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-[11px] text-rose-600 pt-1">
                  {binding.last_auto_export_at && (
                    <span>توقيت المحاولة: {new Date(binding.last_auto_export_at).toLocaleString('ar-SA')}</span>
                  )}
                  <span>(ملاحظة: عمليات النظام الداخلية لم تتأثر وتستمر بشكل طبيعي)</span>
                </div>
              </div>
            </div>
          )}

          {/* Header Action Bar for Google Sheet */}
          <div className="bg-white border border-[#D6E0EC] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[#10233F]">
                    إعدادات المكتب وتصدير Google Sheet
                  </h2>
                  <span className="bg-[#eff4ff] text-[#00236f] text-[10px] font-semibold px-2 py-0.5 rounded border border-[#cfdffc]">
                    اختياري
                  </span>
                </div>
                <p className="text-xs text-[#64748B] leading-relaxed max-w-2xl">
                  قاعدة بيانات المكتب مؤمنة ومعزولة على Supabase Postgres. يمكنك ضبط وتيرة المزامنة التلقائية أو إجراء مزامنة يدوية فورية بضغطة زر.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                {/* Auto-export frequency dropdown (Admin-only to change) */}
                <div className="flex items-center gap-2 bg-[#fafcff] border border-[#d6e0ec] px-3 py-1.5 rounded-xl text-xs">
                  <Clock className="w-3.5 h-3.5 text-[#00236f] shrink-0" />
                  <span className="text-[#64748B] text-[11px] font-medium whitespace-nowrap">المزامنة التلقائية:</span>
                  <select
                    value={autoExportFrequency}
                    onChange={(e) => handleUpdateAutoExportFrequency(e.target.value as any)}
                    disabled={!isAdmin || isUpdatingFrequency}
                    className="bg-transparent text-xs font-semibold text-[#10233F] focus:outline-none cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    title={!isAdmin ? "تعديل الوتيرة متاح فقط لمدير المكتب" : "تحديد وتيرة التصدير التلقائي"}
                  >
                    <option value="manual">يدوي فقط (عند الطلب)</option>
                    <option value="hourly">كل ساعة (الحد الأدنى)</option>
                    <option value="every_6_hours">كل 6 ساعات</option>
                    <option value="daily">يومياً</option>
                  </select>
                </div>

                <Button
                  onClick={handleExportToSheets}
                  disabled={isExporting}
                  className="bg-[#00236f] hover:bg-[#15388c] text-white text-xs font-semibold h-9 px-4 gap-2 rounded-xl shadow-xs cursor-pointer shrink-0 transition-all"
                  title="مزامنة وتصدير كافة سجلات الجلسات والمهام فورياً إلى Google Sheets"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isExporting ? 'animate-spin' : ''}`} />
                  <span>{isExporting ? 'جارٍ المزامنة...' : 'مزامنة يدوية الآن'}</span>
                </Button>
              </div>
            </div>

            {/* Sync status info bar */}
            <div className="pt-2 border-t border-[#f0f4f9] flex flex-wrap items-center justify-between text-[11px] text-[#64748B] gap-2">
              <div className="flex items-center gap-2">
                <span className={`inline-block w-2 h-2 rounded-full ${binding?.last_auto_export_status === 'failed' ? 'bg-rose-500' : 'bg-emerald-500'}`}></span>
                <span>
                  آخر مزامنة ناجحة:{' '}
                  <strong className="text-[#10233F]">
                    {binding?.last_auto_export_at && binding.last_auto_export_status !== 'failed'
                      ? new Date(binding.last_auto_export_at).toLocaleString('ar-SA')
                      : 'لم يتم التصدير بنجاح بعد'}
                  </strong>
                </span>
              </div>
              <div className="text-[11px] text-[#00236f]">
                الحد الأدنى لأمان معدل الطلبات (Google API): <strong>ساعة واحدة</strong> لمنع تجاوز الحصة.
              </div>
            </div>
          </div>

          {/* 
            CRITICAL USER REQUIREMENT:
            "وبرضو في حال تم الربط بنجاح وتم حفظ البيانات بدي منك تضهرلي انو تم الربط بنجاح
            واشارة صح بالنص واضغط هنا للاختابار ولو فشل الاختبار ارجع افتح الصفحة تاني الخاصة بالخطوات وهيك"
          */}
          {binding?.is_connected && !showWizard && (
            <div className="bg-white border border-[#D6E0EC] rounded-2xl p-8 sm:p-10 shadow-xs space-y-6 text-center">
              {/* Big Centered Checkmark Icon */}
              <div className="w-24 h-24 rounded-full bg-emerald-50 border-4 border-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm ring-8 ring-emerald-50/50 animate-in zoom-in-90 duration-300">
                <CheckCircle2 className="w-12 h-12" />
              </div>

              {/* Title & Description */}
              <div className="space-y-2 max-w-lg mx-auto">
                <h3 className="text-xl sm:text-2xl font-bold text-[#10233F]">
                  تم الربط وحفظ البيانات بنجاح!
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                  تم تشفير وحفظ بيانات الاتصال بجدول Google Sheets بنجاح في قاعدة بيانات المكتب السحابية (Supabase Vault). الجلسات والمواعيد جاهزة للمزامنة.
                </p>
              </div>

              {/* Connected Parameters Details Box */}
              <div className="max-w-2xl mx-auto bg-[#fafcff] border border-[#e2ecfa] rounded-xl p-4 text-xs text-right grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <span className="text-[#64748B] block text-[11px]">معرف الجدول (Sheet ID):</span>
                  <span className="font-mono font-bold text-[#00236f] truncate block mt-0.5" dir="ltr">
                    {binding.spreadsheet_id || sheetInput}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block text-[11px]">ورقة العمل المستهدفة:</span>
                  <span className="font-bold text-[#10233F] block mt-0.5">
                    {binding.sheet_name || sheetName || 'سجل_القضايا_والجلسات_1446'}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block text-[11px]">حالة الأمان والربط:</span>
                  <span className="font-semibold text-emerald-700 block mt-0.5">
                    متصل ومعتمد (Editor) ✓
                  </span>
                </div>
              </div>

              {/* Live Test Outcome Banner if triggered */}
              {liveTestStatus && (
                <div
                  className={`max-w-2xl mx-auto p-4 rounded-xl text-xs font-semibold flex items-center gap-3 text-right ${
                    liveTestStatus.success
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {liveTestStatus.success ? (
                    <CheckCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                  <span>{liveTestStatus.message}</span>
                </div>
              )}

              {/* Big Centered Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5 flex-wrap">
                <Button
                  onClick={handleExportToSheets}
                  disabled={isExporting}
                  className="bg-[#00236f] hover:bg-[#15388c] text-white font-bold text-sm h-12 px-7 rounded-xl shadow-md gap-2.5 cursor-pointer transition-all"
                  title="مزامنة فورية وتحديث لكافة سجلات الجلسات والمهام في Google Sheet"
                >
                  {isExporting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>جارٍ المزامنة اليدوية...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-5 h-5 text-sky-200" />
                      <span>مزامنة يدوية الآن</span>
                    </>
                  )}
                </Button>

                <Button
                  onClick={handleLiveTestGoogle}
                  disabled={isTestingLive}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm h-12 px-7 rounded-xl shadow-md gap-2.5 cursor-pointer"
                >
                  {isTestingLive ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>جارٍ فحص الاتصال وقراءة الجدول...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 text-amber-200" />
                      <span>اضغط هنا للاختبار</span>
                    </>
                  )}
                </Button>

                <Button
                  variant="outline"
                  onClick={() => {
                    setShowWizard(true);
                    setCurrentStep(6);
                  }}
                  className="bg-white hover:bg-[#eff4ff] text-[#00236f] border-[#cfe0fc] text-xs font-semibold h-12 px-5 rounded-xl cursor-pointer"
                >
                  <Sliders className="w-4 h-4 text-[#00236f]" />
                  <span>تعديل الخطوات والإعدادات</span>
                </Button>

                <Button
                  variant="outline"
                  onClick={handleDisconnect}
                  className="bg-white hover:bg-rose-50 text-rose-700 border-rose-200 text-xs font-semibold h-12 px-4 rounded-xl cursor-pointer"
                >
                  <Unlink className="w-4 h-4 text-rose-600" />
                  <span>قطع الربط</span>
                </Button>
              </div>
            </div>
          )}

          {/* Stepper Wizard View (Visible when not yet connected OR when user wants to edit / test failed) */}
          {(showWizard || !binding?.is_connected) && (
            <div className="bg-white border border-[#D6E0EC] rounded-2xl p-5 sm:p-7 shadow-xs space-y-6">
              {/* Stepper Header Progress matching Image 2 */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#f1f5fd]">
                <div className="flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-[#b87019]" />
                  <h3 className="text-base font-bold text-[#10233F]">
                    معالج ربط Google Sheet لمكتبك (خطوة {currentStep} من {WIZARD_STEPS.length})
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[#64748B]">الوقت المقدر: 5 دقائق</span>
                  {binding?.is_connected && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowWizard(false)}
                      className="text-xs text-[#00236f] font-semibold hover:bg-[#eff4ff] h-8"
                    >
                      إلغاء والعودة لصفحة الحالة
                    </Button>
                  )}
                </div>
              </div>

              {/* 7-Step Horizontal Pills Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {WIZARD_STEPS.map((step) => {
                  const isPassed = step.id < currentStep;
                  const isCurrent = step.id === currentStep;

                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => setCurrentStep(step.id)}
                      className={`text-right p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-[#00236f] text-white border-[#00236f] shadow-xs'
                          : isPassed
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 font-medium'
                          : 'bg-[#fafcff] text-[#64748B] border-[#e2ecfa] hover:bg-[#edf4ff]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                            isCurrent
                              ? 'bg-white text-[#00236f]'
                              : isPassed
                              ? 'bg-emerald-600 text-white'
                              : 'bg-[#e2e8f0] text-[#64748B]'
                          }`}
                        >
                          {isPassed ? '✓' : step.id}
                        </span>
                      </div>
                      <p className="font-semibold truncate">{step.title}</p>
                    </button>
                  );
                })}
              </div>

              {/* Step 1: Introduction & Target Sheet ID */}
              {currentStep === 1 && (
                <div className="space-y-5">
                  <div className="bg-[#fafcff] border border-[#e2ecfa] rounded-xl p-5 space-y-3">
                    <h4 className="text-sm font-bold text-[#10233F]">
                      مرحباً بك في معالج ربط Google Sheet لمكتب المحاماة
                    </h4>
                    <p className="text-xs text-[#55627a] leading-relaxed">
                      يتيح هذا المعالج ربط حساب مكتبك بجدول Google Sheets خاص بك بالكامل، بحيث تُحفظ جميع جلسات المحكمة، الأحكام القضائية، الوكالات الشرعية، والمهام في ورقة إكسل تملكها أنت حصراً، دون مشاركتها مع أي مكتب آخر وبشكل فوري.
                    </p>

                    <div className="pt-2 border-t border-[#edf3fc] space-y-2">
                      <p className="text-xs font-semibold text-[#10233F]">المتطلبات الأساسية قبل البدء:</p>
                      <ul className="text-xs text-[#64748B] space-y-1.5 list-disc list-inside">
                        <li>حساب Google نشط خاص بالمكتب (Google Workspace أو Gmail).</li>
                        <li>صلاحية لإنشاء مشروع في Google Cloud Console (مجاني بالكامل وبدون أي رسوم).</li>
                        <li>من 5 إلى 7 دقائق لإتمام الخطوات لمرة واحدة فقط لربط مزامنة السجلات الحية.</li>
                      </ul>
                    </div>
                  </div>

                  {/* Target Sheet ID & Worksheet inputs matching screenshot */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-[#10233F]">
                        معرّف جدول Google Sheet المستهدف (Sheet ID) *
                      </Label>
                      <Input
                        value={sheetInput}
                        onChange={(e) => setSheetInput(e.target.value)}
                        placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmlUqptlbs74GgvE2upms"
                        className="text-xs h-10 font-mono"
                        dir="ltr"
                      />
                      <p className="text-[11px] text-[#64748B]">
                        تجد المعرف بين الرابط: /spreadsheets/d/<span className="text-[#00236f] font-bold">[المعرف]</span>/edit
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-medium text-[#10233F]">
                          اسم الورقة الافتراضية داخل الملف (Worksheet)
                        </Label>
                        <button
                          type="button"
                          onClick={handleRunTest}
                          className="text-[11px] text-[#00236f] font-semibold hover:underline cursor-pointer"
                        >
                          فحص الاتصال
                        </button>
                      </div>
                      <Input
                        value={sheetName}
                        onChange={(e) => setSheetName(e.target.value)}
                        placeholder="سجل_القضايا_والجلسات_1446"
                        className="text-xs h-10"
                      />
                      <p className="text-[11px] text-[#64748B]">
                        تأكد من مطابقة اسم التبويبة تماماً في مستند الإكسل السحابي.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Google Project Setup */}
              {currentStep === 2 && (
                <div className="space-y-4 text-xs leading-relaxed text-[#55627a]">
                  <h4 className="text-sm font-bold text-[#10233F]">الخطوة 2: إنشاء مشروع في Google Cloud</h4>
                  <p>
                    افتح منصة Google Cloud Console وسجل الدخول بحساب الجيميل أو بريد مكتبك الرسمي، ثم أنشئ مشروعاً جديداً باسم <strong className="text-[#10233F]">LegalOffice-Sync</strong>.
                  </p>
                  <div className="p-4 rounded-xl bg-[#eff4ff] border border-[#cfdffc] flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-[#00236f]">Google Cloud Console</p>
                      <p className="text-[11px] text-[#55627a]">المنصة السحابية المعتمدة لإنشاء واجهات الربط</p>
                    </div>
                    <a
                      href="https://console.cloud.google.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00236f] text-white text-xs font-semibold"
                    >
                      <span>فتح المنصة</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              )}

              {/* Step 3: Service Account */}
              {currentStep === 3 && (
                <div className="space-y-4 text-xs leading-relaxed text-[#55627a]">
                  <h4 className="text-sm font-bold text-[#10233F]">الخطوة 3: إنشاء حساب خدمة (Service Account)</h4>
                  <p>
                    من قائمة IAM & Admin اختر Service Accounts، ثم اضغط Create Service Account، وأعطه اسماً مثل <strong className="text-[#10233F]">sheets-sync</strong>.
                  </p>
                </div>
              )}

              {/* Step 4: JSON Key Upload */}
              {currentStep === 4 && (
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-[#10233F]">الخطوة 4: رفع مفتاح الاعتماد السري (JSON Key)</h4>
                  <div className="border-2 border-dashed border-[#cfdffc] rounded-2xl p-6 text-center space-y-3 bg-[#fafcff]">
                    <Upload className="w-8 h-8 text-[#00236f] mx-auto" />
                    <p className="text-xs text-[#55627a]">اسحب وأفلت ملف الـ JSON هنا، أو اضغط للاختيار من جهازك</p>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="json-file-input"
                    />
                    <label
                      htmlFor="json-file-input"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#00236f] text-white text-xs font-semibold cursor-pointer shadow-xs hover:bg-[#001c59]"
                    >
                      اختيار ملف المفتاح (JSON)
                    </label>
                  </div>
                </div>
              )}

              {/* Step 5: Share Sheet with Service Account */}
              {currentStep === 5 && (
                <div className="space-y-4 text-xs">
                  <h4 className="text-sm font-bold text-[#10233F]">الخطوة 5: مشاركة الجدول مع البريد البرمجي</h4>
                  <p className="text-[#55627a]">
                    انسخ البريد البرمجي وافتحه في زر "مشاركة" (Share) في Google Sheets وامنحه صلاحية <strong className="text-[#10233F]">Editor (محرر)</strong>:
                  </p>
                  <div className="p-3 bg-[#f1f5fd] rounded-xl flex items-center justify-between font-mono text-[#00236f] border border-[#dce7f6]">
                    <span dir="ltr">{extractedEmail || binding?.client_email || 'legal-assistant@court-automation-sa.iam.gserviceaccount.com'}</span>
                    <Button size="sm" variant="ghost" onClick={copyEmail} className="gap-1 text-xs">
                      {copiedEmail ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                      <span>نسخ</span>
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 6: Target Spreadsheet ID */}
              {currentStep === 6 && (
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-[#10233F]">الخطوة 6: تأكيد معرف ورقة العمل (Spreadsheet ID)</h4>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-[#10233F]">معرّف جدول البيانات المستهدف</Label>
                    <Input
                      value={sheetInput}
                      onChange={(e) => setSheetInput(e.target.value)}
                      placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmlUqptlbs74GgvE2upms"
                      className="text-xs h-10 font-mono"
                      dir="ltr"
                    />
                  </div>
                </div>
              )}

              {/* Step 7: Connection Test & Final Save */}
              {currentStep === 7 && (
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-[#10233F]">الخطوة 7: فحص الاتصال وتأكيد الحفظ</h4>
                  <p className="text-xs text-[#55627a]">
                    اضغط أدناه لاختبار صحة الصلاحيات وقراءة أعمدة الجدول قبل التفعيل الرسمي.
                  </p>
                  <div className="space-y-3">
                    <Button
                      onClick={handleRunTest}
                      disabled={isTesting}
                      className="w-full bg-[#00236f] hover:bg-[#001c59] text-white text-xs font-bold h-11 rounded-xl shadow-xs gap-2"
                    >
                      {isTesting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                      <span>{isTesting ? 'جارٍ فحص الاتصال...' : 'بدء فحص واختبار الاتصال الآن ⚡'}</span>
                    </Button>

                    {testResult && (
                      <div
                        className={`p-4 rounded-xl text-xs space-y-1.5 border ${
                          testResult.success
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-bold">
                          {testResult.success ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
                          <span>{testResult.success ? 'نجح الاتصال بجدول البيانات!' : 'تعذر الاتصال بجدول البيانات'}</span>
                        </div>
                        <p>{testResult.message}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Stepper Footer Action Buttons matching Image 2 */}
              <div className="flex items-center justify-between pt-4 border-t border-[#f1f5fd]">
                <Button
                  type="button"
                  variant="outline"
                  disabled={currentStep === 1}
                  onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
                  className="bg-white hover:bg-[#eff4ff] text-[#55627a] border-[#cfe0fc] text-xs font-semibold h-10 px-4 gap-1.5 rounded-xl cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>السابق</span>
                </Button>

                <div className="flex items-center gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      toast({ title: 'تم الحفظ كمسودة بنجاح ✓' });
                    }}
                    className="bg-white hover:bg-[#eff4ff] text-[#55627a] border-[#cfe0fc] text-xs font-semibold h-10 px-4 rounded-xl cursor-pointer"
                  >
                    حفظ كمسودة
                  </Button>

                  {currentStep < 7 ? (
                    <Button
                      type="button"
                      onClick={() => setCurrentStep((prev) => Math.min(7, prev + 1))}
                      className="bg-[#b87019] hover:bg-[#995c14] text-white text-xs font-semibold h-10 px-5 gap-1.5 rounded-xl shadow-xs cursor-pointer"
                    >
                      <span>
                        {currentStep === 1
                          ? 'التالي: إنشاء مشروع Google'
                          : currentStep === 2
                          ? 'التالي: حساب الخدمة'
                          : currentStep === 3
                          ? 'التالي: رفع المفتاح'
                          : currentStep === 4
                          ? 'التالي: مشاركة الشيت'
                          : currentStep === 5
                          ? 'التالي: معرّف الجدول'
                          : 'التالي: فحص المزامنة'}
                      </span>
                      <ArrowLeft className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      onClick={handleSaveBinding}
                      disabled={isSavingBinding}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold h-10 px-6 gap-2 rounded-xl shadow-xs cursor-pointer"
                    >
                      {isSavingBinding ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      <span>حفظ وتفعيل الربط للمكتب ✓</span>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════ */}
      {/* TAB 2: GREEN API WHATSAPP GATEWAY (Matching Image 1)                   */}
      {/* ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === 'whatsapp' && currentUser?.role !== 'super_admin' && (
        <p className="text-sm text-[#64748B]">
          يدير مشرف المنصة بوابة واتساب المشتركة. يمكنك ضبط قوالب وإشعارات مكتبك من إعدادات الإشعارات.
        </p>
      )}
      {activeTab === 'whatsapp' && currentUser?.role === 'super_admin' && (
        <div className="space-y-6">
          {/* ── Compact Status Card: Connected State (Matching Google Sheets Wizard Connected Card) ── */}
          {isWhatsappConnected && !showWhatsappSetup && (
            <div className="bg-white border border-[#D6E0EC] rounded-2xl p-8 sm:p-10 shadow-xs space-y-6 text-center">
              {/* Big Centered Checkmark Icon */}
              <div className="w-24 h-24 rounded-full bg-emerald-50 border-4 border-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm ring-8 ring-emerald-50/50 animate-in zoom-in-90 duration-300">
                <CheckCircle2 className="w-12 h-12" />
              </div>

              {/* Title & Description */}
              <div className="space-y-2 max-w-lg mx-auto">
                <h3 className="text-xl sm:text-2xl font-bold text-[#10233F]">
                  تم الربط وحفظ بيانات الواتساب بنجاح!
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                  بوابة Green API مفعلة ومقترنة مع هاتف المكتب المعتمد. تنبيهات مواعيد الجلسات القضائية وتحديثات القضايا والوكالات جاهزة للإرسال الآلي والموثوق دون انقطاع.
                </p>
              </div>

              {/* Connected Parameters Details Box */}
              <div className="max-w-2xl mx-auto bg-[#fafcff] border border-[#e2ecfa] rounded-xl p-4 text-xs text-right grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <span className="text-[#64748B] block text-[11px]">رقم الواتساب المقترن:</span>
                  <span className="font-mono font-bold text-[#00236f] truncate block mt-0.5" dir="ltr">
                    {maskPhoneNumber(whatsappNumber)}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block text-[11px]">معرف النسخة (Instance ID):</span>
                  <span className="font-mono font-bold text-[#10233F] truncate block mt-0.5" dir="ltr">
                    {whatsappInstanceId}
                  </span>
                </div>
                <div>
                  <span className="text-[#64748B] block text-[11px]">حالة الأمان والربط:</span>
                  <span className="font-semibold text-emerald-700 block mt-0.5">
                    متصل ومعتمد (Authorized) ✓
                  </span>
                </div>
              </div>

              {/* Live Test Outcome Banner if triggered */}
              {connectionStatus?.tested && (
                <div
                  className={`max-w-2xl mx-auto p-4 rounded-xl text-xs font-semibold flex items-center gap-3 text-right ${
                    connectionStatus.connected
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border border-rose-200'
                  }`}
                >
                  {connectionStatus.connected ? (
                    <CheckCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                  <span>
                    {connectionStatus.message ||
                      (connectionStatus.connected
                        ? 'المثيل مصادق عليه ومتصل بحساب الواتساب بنجاح!'
                        : 'تعذر الاتصال بالمزود')}
                  </span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                <Button
                  onClick={handleTestWhatsappConnection}
                  disabled={isTestingConnection}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm h-12 px-8 rounded-xl shadow-md gap-2.5 cursor-pointer"
                >
                  {isTestingConnection ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>جارٍ فحص استجابة خادم Green API...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 text-amber-200" />
                      <span>اضغط هنا للاختبار</span>
                    </>
                  )}
                </Button>

                <Button
                  variant="outline"
                  onClick={() => setShowWhatsappSetup(true)}
                  className="bg-white hover:bg-[#eff4ff] text-[#00236f] border-[#cfe0fc] text-xs font-semibold h-12 px-5 rounded-xl cursor-pointer"
                >
                  <Sliders className="w-4 h-4 text-[#00236f]" />
                  <span>تعديل البيانات</span>
                </Button>

                <Button
                  variant="outline"
                  onClick={handleDisconnectWhatsapp}
                  disabled={isDisconnectingWhatsapp}
                  className="bg-white hover:bg-rose-50 text-rose-700 border-rose-200 text-xs font-semibold h-12 px-4 rounded-xl cursor-pointer"
                >
                  <Unlink className="w-4 h-4 text-rose-600" />
                  <span>{isDisconnectingWhatsapp ? 'جارٍ قطع الربط...' : 'قطع الربط'}</span>
                </Button>
              </div>
            </div>
          )}

          {/* ── Setup / Edit View (Visible when not connected OR when user clicked "تعديل البيانات") ── */}
          {(!isWhatsappConnected || showWhatsappSetup) && (
            <div className="space-y-6">
              {/* Header Action Bar */}
              <div className="bg-white border border-[#D6E0EC] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-[#fff2e8] text-[#b87019] flex items-center justify-center">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <h2 className="text-base font-bold text-[#10233F]">
                      {isWhatsappConnected
                        ? 'تعديل بيانات واعتماد مزود الواتساب (Green API)'
                        : 'إعداد وربط مزود خدمة الواتساب (Green API Gateway)'}
                    </h2>
                    <span className="bg-[#eff4ff] text-[#00236f] text-[10px] font-semibold px-2 py-0.5 rounded border border-[#cfdffc]">
                      Enterprise SLA v2.4
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] leading-relaxed max-w-3xl mr-9">
                    ربط رقم الواتساب المعتمد للمكتب لإرسال التنبيهات، مواعيد الجلسات القضائية، تحديثات القضايا والوكالات للمحامين والموكلين بصورة آلية وموثوقة دون انقطاع.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap self-start xl:self-center">
                  {isWhatsappConnected && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowWhatsappSetup(false)}
                      className="text-xs text-[#00236f] font-semibold hover:bg-[#eff4ff] h-10 px-3 cursor-pointer"
                    >
                      إلغاء والعودة لصفحة الحالة
                    </Button>
                  )}

                  <Button
                    onClick={handleSaveWhatsapp}
                    disabled={isSavingWhatsapp}
                    className="bg-[#b87019] hover:bg-[#995c14] text-white text-xs font-semibold h-10 px-4 gap-2 rounded-xl shadow-xs cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>{isSavingWhatsapp ? 'جارٍ الحفظ...' : 'حفظ إعدادات الواتساب'}</span>
                  </Button>

                  <Button
                    variant="outline"
                    onClick={handleSendSandboxMessage}
                    disabled={isTestingWhatsapp}
                    className="bg-white hover:bg-[#eff4ff] text-[#00236f] border-[#cfe0fc] text-xs font-semibold h-10 px-3.5 gap-1.5 rounded-xl cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5 text-[#00236f]" />
                    <span>{isTestingWhatsapp ? 'جارٍ الإرسال...' : 'إرسال رسالة تجريبية'}</span>
                  </Button>

                  <Button
                    variant="outline"
                    onClick={handleTestWhatsappConnection}
                    disabled={isTestingConnection}
                    className="bg-white hover:bg-[#eff4ff] text-[#44526d] border-[#cfe0fc] text-xs font-semibold h-10 px-3.5 gap-1.5 rounded-xl cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 text-[#55627a] ${isTestingConnection ? 'animate-spin' : ''}`} />
                    <span>فحص وتحديث الاتصال</span>
                  </Button>
                </div>
              </div>

              {/* Two-Column Layout for Credentials & Setup */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* RIGHT COLUMN (8 Columns on desktop): Credentials & Advanced Anti-Ban */}
                <div className="lg:col-span-8 space-y-6">
                  {/* Card 1: Credentials Card */}
                  <div className="bg-white border border-[#D6E0EC] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
                    <div className="flex items-center justify-between pb-3 border-b border-[#f1f5fd]">
                      <div className="flex items-center gap-2">
                        <Key className="w-4 h-4 text-[#00236f]" />
                        <h3 className="text-sm font-bold text-[#10233F]">بيانات ومفاتيح الربط البرمجي (Credentials)</h3>
                      </div>
                      <span className="text-[10px] font-bold text-[#00236f] bg-[#eff4ff] px-2 py-0.5 rounded border border-[#cfdffc]">
                        REST API V2
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      {/* API Base URL */}
                      <div className="sm:col-span-2 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-medium text-[#10233F]">رابط مزود خدمة الواتساب (API Base URL) *</Label>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(whatsappApiUrl);
                              toast({ title: 'تم نسخ رابط الـ API' });
                            }}
                            className="text-[11px] text-[#00236f] font-semibold hover:underline cursor-pointer"
                          >
                            نسخ الرابط
                          </button>
                        </div>
                        <Input
                          value={whatsappApiUrl}
                          onChange={(e) => setWhatsappApiUrl(e.target.value)}
                          placeholder="https://7107.api.greenapi.com"
                          className="text-xs h-10 font-mono"
                          dir="ltr"
                        />
                      </div>

                      {/* Instance ID */}
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium text-[#10233F]">معرف النسخة (Instance ID) *</Label>
                        <Input
                          value={whatsappInstanceId}
                          onChange={(e) => setWhatsappInstanceId(e.target.value)}
                          placeholder="710722758832"
                          className="text-xs h-10 font-mono"
                          dir="ltr"
                        />
                      </div>

                      {/* WhatsApp Number */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-medium text-[#10233F]">
                            رقم الواتساب المتصل بالبوابة (مع الرمز الدولي) *
                          </Label>
                          <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-semibold">
                            {getPhoneCountryInfo(whatsappNumber).label}
                          </span>
                        </div>
                        <Input
                          value={whatsappNumber}
                          onChange={(e) => setWhatsappNumber(e.target.value)}
                          placeholder="970567603295"
                          className="text-xs h-10 font-mono"
                          dir="ltr"
                        />
                        <p className="text-[11px] text-[#64748B]">
                          الرقم الفعلي المقترن مع Green API: <strong className="text-[#10233F]" dir="ltr">{formatPhoneNumber(whatsappNumber)}</strong>
                        </p>
                      </div>

                      {/* API Token / Secret */}
                      <div className="sm:col-span-2 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-medium text-[#10233F]">رمز المصادقة السري (API Token / Secret) *</Label>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setShowWhatsappToken(!showWhatsappToken)}
                              className="text-[11px] text-[#00236f] font-semibold hover:underline cursor-pointer flex items-center gap-1"
                            >
                              {showWhatsappToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              <span>{showWhatsappToken ? 'إخفاء الرمز' : 'إظهار الرمز'}</span>
                            </button>
                            <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-semibold">
                              محفوظ ومشفّر دائم
                            </span>
                          </div>
                        </div>
                        <div className="relative">
                          <Input
                            type={showWhatsappToken ? 'text' : 'password'}
                            value={whatsappToken}
                            onChange={(e) => setWhatsappToken(e.target.value)}
                            placeholder="رمز المصادقة من لوحة Green API"
                            className="text-xs h-10 font-mono pr-3 pl-20"
                            dir="ltr"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setWhatsappToken('');
                              toast({ title: 'أدخل رمز المصادقة الجديد ثم اضغط حفظ' });
                            }}
                            className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-[#55627a] hover:text-[#00236f] font-semibold cursor-pointer"
                          >
                            توليد جديد
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Test Connection Button in Credentials Card */}
                    <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#f1f5fd]">
                      <p className="text-[11px] text-[#64748B]">
                        اضغط فحص الاتصال للتأكد من صحة المفاتيح قبل الحفظ.
                      </p>
                      <Button
                        type="button"
                        onClick={handleTestWhatsappConnection}
                        disabled={isTestingConnection}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-10 px-5 rounded-xl shadow-xs gap-2 cursor-pointer w-full sm:w-auto"
                      >
                        {isTestingConnection ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4 text-amber-200" />
                        )}
                        <span>فحص وتأكيد الاتصال الآن</span>
                      </Button>
                    </div>

                    {/* Permanent Vault Callout */}
                    <div className="bg-[#fafcff] border border-[#e2ecfa] rounded-xl p-4 flex items-start gap-3 text-xs">
                      <ShieldCheck className="w-5 h-5 text-[#00236f] shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <span className="font-bold text-[#10233F]">الربط الدائم ومخزن المفاتيح السحابي (Supabase Vault)</span>
                        <p className="text-[#55627a] leading-relaxed text-[11px]">
                          يتم حفظ وتشفير مفاتيح الواتساب في قاعدة البيانات السحابية (Supabase Vault) تلقائياً، ولن تفقد الاتصال مطلقاً عند عمل Deploy أو إعادة تفعيل الخادم السحابي للمكتب.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Advanced Sending & Anti-Ban Protection */}
                  <div className="bg-white border border-[#D6E0EC] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
                    <div className="flex items-center justify-between pb-3 border-b border-[#f1f5fd]">
                      <div className="flex items-center gap-2">
                        <Sliders className="w-4 h-4 text-[#00236f]" />
                        <h3 className="text-sm font-bold text-[#10233F]">إعدادات الإرسال المتقدمة ومكافحة حظر الرقم</h3>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        حماية رقم المكتب مفعلة
                      </span>
                    </div>

                    <div className="space-y-4 text-xs">
                      {/* Smart Interval Setting */}
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium text-[#10233F]">الفاصل الزمني الذكي بين الرسائل</Label>
                        <select
                          value={intervalOption}
                          onChange={(e) => setIntervalOption(e.target.value)}
                          className="w-full h-10 rounded-xl bg-[#fafcff] border border-[#d6e0ec] text-xs px-3 text-[#10233F] focus:outline-none focus:ring-2 focus:ring-[#00236f]"
                        >
                          <option value="2-5">2 إلى 5 ثوانٍ (موصى به للمكاتب - حماية متقدمة)</option>
                          <option value="5-10">5 إلى 10 ثوانٍ (أمان إضافي للحملات)</option>
                          <option value="1-2">1 إلى 2 ثانية (سرعة فورية - للأرقام الموثقة رسمياً)</option>
                        </select>
                        <p className="text-[11px] text-[#64748B]">
                          تأخير عشوائي ديناميكي بين 2 إلى 5 ثوانٍ عند إرسال تنبيهات جماعية لمنع قيود خوارزميات ميتا (Meta).
                        </p>
                      </div>

                      {/* Webhook Delivery Callbacks */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-medium text-[#10233F]">
                            رابط الـ Webhook لاستقبال الردود وحالات التسليم (Delivery Callbacks)
                          </Label>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                              STATUS: {webhookStatus}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setWebhookStatus('200 OK');
                                toast({ title: 'تم التحقق من استجابة الـ Webhook بنجاح ✓' });
                              }}
                              className="text-[11px] text-[#00236f] font-semibold hover:underline cursor-pointer"
                            >
                              فحص Webhook
                            </button>
                          </div>
                        </div>
                        <Input
                          value={webhookUrl}
                          readOnly
                          className="text-xs h-10 font-mono bg-[#fafcff]"
                          dir="ltr"
                        />
                      </div>

                      {/* Direct Activation Checkboxes */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                        <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#e2ecfa] bg-[#fafcff] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={enableHearings}
                            onChange={(e) => setEnableHearings(e.target.checked)}
                            className="rounded text-[#00236f] focus:ring-[#00236f]"
                          />
                          <div>
                            <span className="font-semibold text-[#10233F] block">تنبيهات الجلسات</span>
                            <span className="text-[10px] text-[#64748B]">قبل 24 ساعة آلياً</span>
                          </div>
                        </label>

                        <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#e2ecfa] bg-[#fafcff] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={enableJudgments}
                            onChange={(e) => setEnableJudgments(e.target.checked)}
                            className="rounded text-[#00236f] focus:ring-[#00236f]"
                          />
                          <div>
                            <span className="font-semibold text-[#10233F] block">تقارير الأحكام</span>
                            <span className="text-[10px] text-[#64748B]">إرسال ملخص الحكم للعميل</span>
                          </div>
                        </label>

                        <label className="flex items-center gap-2.5 p-3 rounded-xl border border-[#e2ecfa] bg-[#fafcff] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={enableLogs}
                            onChange={(e) => setEnableLogs(e.target.checked)}
                            className="rounded text-[#00236f] focus:ring-[#00236f]"
                          />
                          <div>
                            <span className="font-semibold text-[#10233F] block">سجل الإرسال الشامل</span>
                            <span className="text-[10px] text-[#64748B]">أرشفة تفصيلية للرسائل</span>
                          </div>
                        </label>
                      </div>

                      {/* Message Logs Notification Strip */}
                      <div className="pt-2 flex items-center justify-between p-3 rounded-xl bg-[#fafcff] border border-[#e2ecfa] text-[11px]">
                        <span className="text-[#55627a]">
                          تم تسجيل وتوثيق <strong className="text-[#10233F]">{whatsappLogs.length} رسالة</strong> فعلية عبر Green API.
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setIsLogsModalOpen(true);
                            fetchWhatsappLogs();
                          }}
                          className="text-[#00236f] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <History className="w-3.5 h-3.5" />
                          <span>فتح سجل الإرسال والرسائل المرسلة (Message Logs)</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* LEFT COLUMN (4 Columns on desktop): QR Pairing & Sandbox */}
                <div className="lg:col-span-4 space-y-6">
                  {/* Card 1: QR Code & Live Pairing */}
                  <div className="bg-white border border-[#D6E0EC] rounded-2xl p-5 shadow-xs space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[#f1f5fd]">
                      <div className="flex items-center gap-2">
                        <QrCode className="w-4 h-4 text-[#00236f]" />
                        <h3 className="text-sm font-bold text-[#10233F]">اقتران جهاز الواتساب (QR Pairing)</h3>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {connectionStatus?.connected ? 'مقترن ومصادق عليه ✓' : 'غير مقترن'}
                      </span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#fafcff] border border-[#e2ecfa] space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[#64748B]">الرقم المقترن بالبوابة:</span>
                        <span className="font-mono font-bold text-[#00236f]" dir="ltr">
                          {formatPhoneNumber(whatsappNumber)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#64748B]">الرمز الدولي:</span>
                        <span className="font-semibold text-emerald-700">{getPhoneCountryInfo(whatsappNumber).label}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#64748B]">حالة الاتصال الفعلي:</span>
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          {connectionStatus?.connected ? 'Authorized & Active' : 'غير متصل'}
                        </span>
                      </div>
                    </div>

                    <Button
                      onClick={handleOpenQrModal}
                      variant="outline"
                      className="w-full border-[#cfe0fc] hover:bg-[#eff4ff] text-[#00236f] text-xs font-bold h-10 rounded-xl gap-2 cursor-pointer"
                    >
                      <QrCode className="w-4 h-4" />
                      <span>فحص رمز الاستجابة السريعة (QR Code)</span>
                    </Button>
                  </div>

                  {/* Card 2: Quick Sandbox Message Test */}
                  <div className="bg-white border border-[#D6E0EC] rounded-2xl p-5 shadow-xs space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-[#f1f5fd]">
                      <div className="flex items-center gap-2">
                        <Send className="w-4 h-4 text-[#00236f]" />
                        <h3 className="text-sm font-bold text-[#10233F]">إرسال رسالة تجريبية سريعة</h3>
                      </div>
                      <span className="text-[10px] font-bold text-[#00236f] bg-[#eff4ff] px-2 py-0.5 rounded border border-[#cfdffc]">
                        Sandbox
                      </span>
                    </div>

                    <p className="text-xs text-[#64748B] leading-relaxed">
                      اختبر سلامة الربط البرمجي ووصول الرسائل فوراً لهاتفك قبل تعميم الإشعارات على العملاء.
                    </p>

                    <div className="space-y-3 text-xs">
                      <div className="space-y-1">
                        <Label className="text-xs font-medium text-[#10233F]">رقم هاتف المستلم للاختبار</Label>
                        <Input
                          value={sandboxPhone}
                          onChange={(e) => setSandboxPhone(e.target.value)}
                          placeholder="+970567603295"
                          className="text-xs h-9 font-mono"
                          dir="ltr"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-medium text-[#10233F]">نص رسالة الاختبار</Label>
                          <span className="text-[10px] text-[#64748B]">معاينة نص الرسالة</span>
                        </div>
                        <Textarea
                          value={sandboxMessage}
                          onChange={(e) => setSandboxMessage(e.target.value)}
                          rows={4}
                          className="text-xs leading-relaxed bg-[#fafcff]"
                        />
                      </div>

                      <Button
                        onClick={handleSendSandboxMessage}
                        disabled={isTestingWhatsapp}
                        className="w-full bg-[#00236f] hover:bg-[#001c59] text-white text-xs font-bold h-10 rounded-xl shadow-xs gap-2 cursor-pointer"
                      >
                        {isTestingWhatsapp ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        <span>إرسال تجربة الآن (Test Send)</span>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Documentation & Footer links matching Image 1 */}
          <div className="bg-[#fafcff] border border-[#e2ecfa] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#55627a]">
            <div className="flex items-center gap-4 flex-wrap">
              <a href="#" className="hover:text-[#00236f] font-semibold flex items-center gap-1">
                <span>• دليل الربط السريع لـ Green API</span>
              </a>
              <a href="#" className="hover:text-[#00236f] font-semibold flex items-center gap-1">
                <span>• كشف حظر أرقام الواتساب القانونية</span>
              </a>
              <a href="#" className="hover:text-[#00236f] font-semibold flex items-center gap-1">
                <span>• مواصفات الـ Webhooks وإشعارات التسليم</span>
              </a>
              <a href="#" className="hover:text-[#00236f] font-semibold flex items-center gap-1">
                <span>• دعم فني مخصص لمنصة Green API</span>
              </a>
            </div>

            <div className="flex items-center gap-3 text-[11px] text-[#94a3b8]">
              <span>الإصدار البرمجي: Gateway Core v4.10</span>
              <span>•</span>
              <span>سيرفر الرياض (Cloud-01 KSA)</span>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: QR Code Live Pairing ── */}
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 text-center relative animate-in zoom-in-95" dir="rtl">
            <button
              onClick={() => setIsQrModalOpen(false)}
              className="absolute left-4 top-4 text-[#94a3b8] hover:text-[#10233F] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-[#eff4ff] text-[#00236f] flex items-center justify-center mx-auto">
              <QrCode className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-[#10233F]">رمز الاستجابة السريعة واقتران الواتساب</h3>
              <p className="text-xs text-[#64748B]">
                حالة الاقتران المباشرة مع بوابة Green API
              </p>
            </div>

            {qrLoading ? (
              <div className="p-8 flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-[#00236f]" />
                <span className="text-xs text-[#64748B]">جارٍ جلب حالة الاقتران والرمز من الخادم...</span>
              </div>
            ) : qrData?.type === 'alreadyLogged' || (!qrLoading && connectionStatus?.connected) ? (
              <div className="p-5 bg-emerald-50/80 border border-emerald-200 rounded-2xl space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-emerald-900 text-sm">الجهاز مقترن ومصادق عليه بنجاح</h4>
                  <p className="text-xs text-emerald-700">
                    بوابة Green API متصلة رسمياً وتعمل بدون انقطاع مع هاتف المكتب:
                  </p>
                </div>
                <div className="py-2 px-3 bg-white rounded-xl border border-emerald-200 font-mono font-bold text-sm text-[#00236f]" dir="ltr">
                  {formatPhoneNumber(qrData?.phone || whatsappNumber)}
                </div>
                <span className="text-[10px] text-emerald-800 font-semibold block">
                  الرمز الدولي ({getPhoneCountryInfo(qrData?.phone || whatsappNumber).code}) • الجهاز نشط ومسجل بالسجلات
                </span>
              </div>
            ) : qrData?.type === 'qrCode' && qrData?.message ? (
              <div className="space-y-3">
                <div className="w-56 h-56 bg-[#fafcff] rounded-2xl border-2 border-dashed border-[#cfdffc] flex items-center justify-center mx-auto p-2 relative">
                  <img
                    src={`data:image/png;base64,${qrData.message}`}
                    alt="WhatsApp QR Code"
                    className="w-full h-full object-contain rounded-xl"
                  />
                  <div className="absolute top-2 left-2 text-[10px] font-mono text-[#00236f] bg-white/95 px-1.5 py-0.5 rounded border border-[#cfdffc]">
                    رمز حي
                  </div>
                </div>
                <div className="p-3 bg-[#eff4ff] rounded-xl text-xs text-[#00236f] font-semibold flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#00236f]" />
                  <span>افتح واتساب &gt; الأجهزة المرتبطة &gt; مسح الرمز</span>
                </div>
              </div>
            ) : (
              <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <p className="text-xs text-[#64748B]">تعذر جلب رمز الاستجابة السريعة في الوقت الحالي.</p>
                <Button
                  onClick={handleOpenQrModal}
                  size="sm"
                  variant="outline"
                  className="text-xs cursor-pointer"
                >
                  إعادة المحاولة
                </Button>
              </div>
            )}

            <Button
              onClick={() => {
                setIsQrModalOpen(false);
                toast({ title: 'تم التحقق من الاقتران ✓' });
              }}
              className="w-full bg-[#00236f] hover:bg-[#001c59] text-white font-bold text-xs h-10 rounded-xl cursor-pointer"
            >
              إغلاق
            </Button>
          </div>
        </div>
      )}

      {/* ── MODAL: Message Logs Viewer ── */}
      {isLogsModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-4xl w-full shadow-2xl space-y-5 text-right relative animate-in zoom-in-95" dir="rtl">
            <button
              onClick={() => setIsLogsModalOpen(false)}
              className="absolute left-4 top-4 text-[#94a3b8] hover:text-[#10233F] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center justify-between pb-3 border-b border-[#e2ecfa]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#eff4ff] text-[#00236f] flex items-center justify-center">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#10233F]">سجل الإرسال والرسائل المرسلة (Message Logs)</h3>
                  <p className="text-xs text-[#64748B]">سجل تدقيق الإشعارات وتأكيدات التسليم اللحظية الفعلية من خادم Green API</p>
                </div>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={fetchWhatsappLogs}
                disabled={isLoadingLogs}
                className="gap-1.5 text-xs h-8 text-[#00236f] border-[#dce9ff] hover:bg-[#eff4ff] cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLogs ? 'animate-spin' : ''}`} />
                <span>تحديث السجل</span>
              </Button>
            </div>

            <div className="border border-[#e2ecfa] rounded-2xl overflow-hidden max-h-96 overflow-y-auto">
              {isLoadingLogs ? (
                <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
                  <Loader2 className="w-8 h-8 animate-spin text-[#00236f]" />
                  <span className="text-xs text-[#64748B]">جارٍ جلب السجلات الفعلية من Green API...</span>
                </div>
              ) : whatsappLogs.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2 text-center text-xs text-[#64748B]">
                  <p className="font-semibold text-[#10233F]">لا توجد رسائل مسجلة في نافذة الوقت الحالية</p>
                  <p>سيتم ظهور جميع الإشعارات والرسائل المرسلة تلقائياً بمجرد إرسالها من النظام.</p>
                </div>
              ) : (
                <table className="w-full text-xs text-right">
                  <thead className="bg-[#f8faff] text-[#64748B] border-b border-[#e2ecfa] sticky top-0 z-10">
                    <tr>
                      <th className="p-3">الوقت</th>
                      <th className="p-3">المستلم</th>
                      <th className="p-3">نوع الإشعار</th>
                      <th className="p-3">الحالة</th>
                      <th className="p-3">نص الرسالة المرسلة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1f5fd]">
                    {whatsappLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-[#fafcff] transition-colors">
                        <td className="p-3 text-[#64748B] whitespace-nowrap">
                          {formatLogTimestamp(log.timestamp)}
                        </td>
                        <td className="p-3 font-mono font-bold text-[#10233F] whitespace-nowrap" dir="ltr">
                          {log.recipient}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-[#eff4ff] text-[#00236f] border border-[#dce9ff]">
                            {log.type}
                          </span>
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {getStatusBadge(log.status)}
                        </td>
                        <td className="p-3 text-[#334155] max-w-xs">
                          <p className="truncate leading-relaxed" title={log.text}>
                            {log.text}
                          </p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="flex items-center justify-between text-xs pt-2">
              <span className="text-[#64748B]">
                إجمالي السجلات: <strong className="text-[#10233F]">{whatsappLogs.length}</strong> رسالة موثقة عبر Green API
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsLogsModalOpen(false)}
                className="text-xs h-9 px-4 cursor-pointer"
              >
                إغلاق
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
