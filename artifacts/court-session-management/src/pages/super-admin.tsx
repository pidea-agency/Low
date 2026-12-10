import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Building2,
  Users,
  UserPlus,
  Trash2,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Edit2,
  LogOut,
  Calendar,
  Zap,
  Crown,
  CreditCard,
  AlertTriangle,
  Link2,
  Clock,
  Sparkles,
  Layers,
  Plus,
  Database,
  BarChart3,
  SlidersHorizontal,
  Bot,
  Menu,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  Filter,
  TrendingUp,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Receipt,
  FileSpreadsheet,
  Eye,
  Mail,
  Phone,
  FileText,
  Building,
  UserCheck,
  Gauge,
  Coins,
  MessageSquare,
  MessageSquareText,
  Send,
  Radio,
  Smartphone,
  BellRing,
  CheckCheck,
  Megaphone,
  History,
  PlusCircle,
  QrCode,
  Key,
  Wifi,
  WifiOff,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { useGetCurrentUser, useLogout } from '@workspace/api-client-react';
import { validatePassword } from '@workspace/api-zod';
import { useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@/components/theme-provider';
import { ScalesLogoGraphic, CourthouseSidebarGraphic } from '@/components/courthouse-sidebar-graphic';
import { TopHeader } from '@/components/top-header';
import { THEME_COLORS } from '@/config/theme';

export interface SubscriptionPlanFeatures {
  google_sheets_export?: boolean;
  whatsapp_reminders?: boolean;
  max_members?: number;
  custom_branding?: boolean;
  ai_assistant?: boolean;
  court_session_analytics?: boolean;
  [key: string]: any;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  slug: string;
  ai_quota_limit: number;
  price?: string;
  features: SubscriptionPlanFeatures;
  office_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface OfficeAdmin {
  id: string;
  username: string;
  email?: string | null;
  role: 'admin';
  office_name?: string | null;
  display_name?: string | null;
  status?: 'active' | 'suspended';
  phone?: string | null;
  subscription_end_date?: string | null;
  subscription_notes?: string | null;
  plan_tier?: 'plus' | 'pro' | string;
  plan_id?: string | null;
  ai_quota_limit_override?: number | null;
  plan?: SubscriptionPlan | null;
  billing_cycle?: 'monthly' | 'annual';
  ai_quota_limit?: number;
  ai_usage_count?: number;
  member_count?: number;
  has_google_service?: boolean;
  google_spreadsheet_id?: string | null;
  commercial_registration_number?: string | null;
  billing_contact_name?: string | null;
  billing_contact_phone?: string | null;
  billing_contact_email?: string | null;
  office_address?: string | null;
  created_at?: string;
}

export interface UnlinkedMember {
  id: string;
  username: string;
  display_name?: string | null;
  email?: string | null;
  phone?: string | null;
  role: 'staff';
  status?: 'active' | 'suspended';
  created_at?: string;
}

export interface SuperAdminUser {
  id: string;
  username: string;
  display_name?: string | null;
  email?: string | null;
  phone?: string | null;
  role: 'admin' | 'staff' | 'super_admin';
  status: 'active' | 'suspended';
  office_id?: string | null;
  office_name?: string | null;
  created_at?: string;
  last_login?: string | null;
}

export interface PaymentItem {
  id: string;
  office_id: string;
  office_name?: string;
  amount: number;
  currency: string;
  payment_date: string;
  method: 'bank_transfer' | 'cash' | 'credit_card' | 'check' | 'other';
  status: 'paid' | 'pending' | 'overdue';
  notes?: string | null;
  recorded_by?: string;
  created_at: string;
  updated_at: string;
}

export interface GeneralReportsData {
  totalRevenue: number;
  revenueMonthOverMonthChange: number;
  activeSubscriptions: number;
  totalUsers: number;
  totalOffices: number;
  monthlyRevenueTrend: Array<{ month: string; amount: number; count: number }>;
  subscriptionDistribution: Array<{
    plan_id: string;
    plan_name: string;
    slug: string;
    count: number;
    percentage: number;
  }>;
}

export interface OverviewData {
  totalOffices: number;
  activeSubscriptions: number;
  expiringIn7Days: number;
  totalAiUsage: number;
  revenue?: {
    total: number;
    currency: string;
    mom_change: number;
    monthly_trend: Array<{ month: string; amount: number; count: number }>;
  };
  subscription_distribution?: Array<{
    plan_id: string;
    plan_name: string;
    slug?: string;
    count: number;
    percentage: number;
  }>;
  latest_subscriptions?: Array<{
    id: string;
    office_name: string;
    username: string;
    plan_name: string;
    end_date: string | null;
    status: string;
    created_at: string;
  }>;
  latest_offices?: Array<{
    id: string;
    office_name: string;
    username: string;
    created_at: string;
    status: string;
  }>;
  stats?: {
    total_offices: number;
    active_subscriptions: number;
    expiring_soon_7d: number;
    total_ai_usage: number;
    total_revenue: number;
    revenue_mom_change: number;
    pending_payments_count: number;
    pending_payments_amount: number;
    new_offices_this_month: number;
  };
  expiringSoonest: Array<{
    id: string;
    office_name: string;
    username: string;
    display_name?: string | null;
    plan_name?: string;
    subscription_end_date?: string | null;
    days_left: number | null;
    status: string;
  }>;
}

const CHART_PALETTE = ['#C99732', '#0B2A4A', '#2563EB', '#10B981', '#8B5CF6', '#F59E0B', '#64748B'];

function formatPaymentMethodLabel(method?: string): string {
  switch (method) {
    case 'bank_transfer': return 'تحويل بنكي';
    case 'cash': return 'نقدي';
    case 'credit_card': return 'بطاقة ائتمانية';
    case 'check': return 'شيك مصدق';
    default: return 'أخرى';
  }
}

function formatPaymentStatusBadge(status: string): { label: string; className: string } {
  switch (status) {
    case 'paid':
      return { label: 'مدفوع', className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30' };
    case 'pending':
      return { label: 'قيد الانتظار', className: 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/40' };
    case 'overdue':
      return { label: 'متأخر', className: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30' };
    default:
      return { label: status, className: 'bg-muted text-muted-foreground border-border' };
  }
}

const ChartCustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-[#D6E0EC] bg-white dark:bg-[#071D34] p-3 shadow-lg text-xs font-sans" dir="rtl">
        {label && <p className="font-bold mb-1 text-[#10233F] dark:text-white">{label}</p>}
        {payload.map((entry: any, index: number) => (
          <div key={`chart-tt-${index}`} className="flex items-center justify-between gap-4 py-0.5">
            <span className="flex items-center gap-1.5 font-medium" style={{ color: entry.color || entry.fill }}>
              <span className="w-2 h-2 rounded-full inline-block" style={{ background: entry.color || entry.fill }} />
              {entry.name}:
            </span>
            <span className="font-mono font-bold text-[#10233F] dark:text-white tabular-nums">
              {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export interface AuditLogItem {
  id: string;
  actor_id: string;
  actor_username: string;
  action: string;
  target_office_id?: string | null;
  details?: Record<string, any>;
  created_at: string;
}

export interface PlatformSettings {
  activation_link_expiry_hours: number;
  new_office_registration_enabled: boolean;
  support_contact_email: string;
  support_contact_phone: string;
}

export function getSubscriptionInfo(admin: OfficeAdmin) {
  const isSuspended = admin.status === 'suspended';
  if (isSuspended) {
    return {
      statusText: 'موقوف مؤقتاً',
      badgeColor: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30',
      daysLeft: null,
      isExpiringSoon: false,
      isExpired: false,
      isSuspended: true,
    };
  }

  if (!admin.subscription_end_date) {
    return {
      statusText: 'اشتراك دائم / غير محدد',
      badgeColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      daysLeft: null,
      isExpiringSoon: false,
      isExpired: false,
      isSuspended: false,
    };
  }

  const end = new Date(admin.subscription_end_date);
  const now = new Date();
  const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
  const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const diffTime = endDay - nowDay;
  const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (daysLeft < 0) {
    return {
      statusText: 'منتهي الصلاحية ❌',
      badgeColor: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
      daysLeft,
      isExpiringSoon: false,
      isExpired: true,
      isSuspended: false,
    };
  }

  if (daysLeft <= 7) {
    return {
      statusText: daysLeft === 0 ? 'ينتهي اليوم ⚠️' : `ينتهي خلال ${daysLeft} ${daysLeft === 1 ? 'يوم' : 'أيام'} ⚠️`,
      badgeColor: 'bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/40 font-bold',
      daysLeft,
      isExpiringSoon: true,
      isExpired: false,
      isSuspended: false,
    };
  }

  return {
    statusText: `نشط (متبقي ${daysLeft} يوماً)`,
    badgeColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    daysLeft,
    isExpiringSoon: false,
    isExpired: false,
    isSuspended: false,
  };
}

export function normalizeDateForInput(val?: string | null): string {
  if (!val) return '';
  const str = String(val).trim();
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return `${match[1]}-${match[2]}-${match[3]}`;
  }
  return '';
}

export function formatDateDisplay(val?: string | null): string {
  if (!val || !val.trim()) return '—';
  try {
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    }
  } catch {}
  return String(val).split('T')[0];
}

export function formatDateTimeDisplay(val?: string | null): string {
  if (!val || !val.trim()) return '—';
  try {
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      return d.toLocaleString('ar-SA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  } catch {}
  return String(val);
}

function formatAuditAction(action: string): { label: string; badgeClass: string } {
  switch (action) {
    case 'created_office':
      return { label: 'إنشاء مكتب', badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30' };
    case 'updated_office':
      return { label: 'تعديل مكتب', badgeClass: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30' };
    case 'deleted_office':
      return { label: 'حذف مكتب', badgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30' };
    case 'suspended_office':
      return { label: 'إيقاف مؤقت', badgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30' };
    case 'activated_office':
      return { label: 'إعادة تفعيل', badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30' };
    case 'extended_subscription':
      return { label: 'تمديد اشتراك', badgeClass: 'bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30' };
    case 'reset_ai_usage':
      return { label: 'تصفير AI', badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30' };
    case 'created_plan':
      return { label: 'إنشاء باقة', badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30' };
    case 'updated_plan':
      return { label: 'تعديل باقة', badgeClass: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30' };
    case 'deleted_plan':
      return { label: 'حذف باقة', badgeClass: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30' };
    case 'linked_member':
      return { label: 'ربط عضو', badgeClass: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border-cyan-500/30' };
    case 'updated_platform_settings':
      return { label: 'إعدادات المنصة', badgeClass: 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/40' };
    default:
      return { label: action, badgeClass: 'bg-muted text-muted-foreground border-border' };
  }
}

function renderAuditDetails(details?: Record<string, any>): string {
  if (!details || Object.keys(details).length === 0) return '—';
  const parts: string[] = [];
  if (details.office_name) parts.push(`المكتب: ${details.office_name}`);
  if (details.username) parts.push(`المستخدم: ${details.username}`);
  if (details.period) parts.push(`المدة: +${details.period === '1m' ? 'شهر' : 'سنة'}`);
  if (details.new_status) parts.push(`الحالة: ${details.new_status === 'suspended' ? 'موقوف' : 'نشط'}`);
  if (details.plan_tier) parts.push(`الباقة: ${details.plan_tier}`);
  if (details.name) parts.push(`الاسم: ${details.name}`);
  if (details.activation_link_expiry_hours !== undefined) parts.push(`الصلاحية: ${details.activation_link_expiry_hours} ساعة`);
  if (details.new_office_registration_enabled !== undefined) parts.push(`التسجيل: ${details.new_office_registration_enabled ? 'مفعل' : 'معطل'}`);
  if (parts.length > 0) return parts.join(' | ');
  try {
    return JSON.stringify(details);
  } catch {
    return '—';
  }
}

interface SuperAdminMessageTemplate {
  id: string;
  name: string;
  category: 'onboarding' | 'subscriptions' | 'payments' | 'usage' | 'announcements';
  categoryArabic: string;
  title: string;
  body: string;
  channels: { in_app: boolean; whatsapp: boolean };
  placeholders: string[];
}

interface SuperAdminMessageLog {
  id: string;
  sent_at: string;
  title: string;
  body: string;
  target_type: string;
  target_office_name?: string;
  recipients_count: number;
  channels: { in_app: boolean; whatsapp: boolean };
  template_id?: string;
  status: 'sent' | 'failed';
}

function TablePagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  itemName = 'عنصر',
}: {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  itemName?: string;
}) {
  if (totalItems === 0) return null;
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) pages.push(i);
      }
      if (currentPage < totalPages - 2) pages.push('...');
      if (!pages.includes(totalPages)) pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="p-3.5 border-t border-[#e5eeff] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#757682] bg-white">
      <div className="flex items-center gap-1.5 font-medium">
        <span>عرض</span>
        <span className="font-bold text-[#0b1c30] font-mono">{startItem} - {endItem}</span>
        <span>من إجمالي</span>
        <span className="font-bold text-[#00236f] font-mono">{totalItems}</span>
        <span>{itemName}</span>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#0b1c30] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
            <span>السابق</span>
          </button>

          <div className="flex items-center gap-1 mx-1">
            {getPageNumbers().map((p, idx) =>
              p === '...' ? (
                <span key={`dots-${idx}`} className="px-2 py-1 text-slate-400">...</span>
              ) : (
                <button
                  key={`page-${p}`}
                  type="button"
                  onClick={() => onPageChange(p as number)}
                  className={`min-w-[28px] h-7 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    currentPage === p
                      ? 'bg-[#00236f] text-white shadow-xs'
                      : 'border border-slate-200 text-[#0b1c30] hover:bg-slate-50'
                  }`}
                >
                  {p}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#0b1c30] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
          >
            <span>التالي</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function SuperAdminPage() {
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { data: currentUser } = useGetCurrentUser();
  const logoutMutation = useLogout();
  const { theme, setTheme } = useTheme();

  // Pagination states for all tables
  const [officesPage, setOfficesPage] = useState(1);
  const [unlinkedPage, setUnlinkedPage] = useState(1);
  const [usersPage, setUsersPage] = useState(1);
  const [paymentsPage, setPaymentsPage] = useState(1);
  const [messagesPage, setMessagesPage] = useState(1);
  const [sheetsPage, setSheetsPage] = useState(1);
  const PAGE_SIZE = 10;

  // Sidebar section state (9 reference sections + audit + google_sheets)
  const [currentSection, setCurrentSection] = useState<
    'overview' | 'offices' | 'users' | 'subscriptions' | 'payments' | 'messages' | 'google_sheets' | 'reports' | 'settings' | 'audit'
  >('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Google Sheets Super Admin state
  const [googleSheetsSettings, setGoogleSheetsSettings] = useState<{
    spreadsheetId: string;
    sheetName: string;
    clientEmail: string;
    hasServiceAccount: boolean;
    hasCustomServiceAccount?: boolean;
    lastSyncAt: string | null;
  }>({
    spreadsheetId: '',
    sheetName: 'مكاتب المحاماة والاشتراكات',
    clientEmail: '',
    hasServiceAccount: false,
    hasCustomServiceAccount: false,
    lastSyncAt: null,
  });
  const [spreadsheetIdInput, setSpreadsheetIdInput] = useState('');
  const [sheetNameInput, setSheetNameInput] = useState('مكاتب المحاماة والاشتراكات');
  const [customServiceAccountInput, setCustomServiceAccountInput] = useState('');
  const [showCustomSa, setShowCustomSa] = useState(false);
  const [isLoadingSheetsSettings, setIsLoadingSheetsSettings] = useState(false);
  const [isSavingSheetsSettings, setIsSavingSheetsSettings] = useState(false);
  const [isTestingSheets, setIsTestingSheets] = useState(false);
  const [sheetsTestResult, setSheetsTestResult] = useState<{
    success: boolean;
    message: string;
    title?: string;
    sheets?: string[];
    url?: string;
  } | null>(null);
  const [isSyncingSheets, setIsSyncingSheets] = useState(false);
  const [sheetsSyncResult, setSheetsSyncResult] = useState<{
    success: boolean;
    message: string;
    syncedCount?: number;
    sheetUrl?: string;
  } | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [isEditingGreenApi, setIsEditingGreenApi] = useState(false);
  const [isEditingSheets, setIsEditingSheets] = useState(false);
  const [copiedInstanceId, setCopiedInstanceId] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedSheetId, setCopiedSheetId] = useState(false);

  // Messages Control section state
  const [superAdminTemplates, setSuperAdminTemplates] = useState<SuperAdminMessageTemplate[]>([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [messagesHistory, setMessagesHistory] = useState<SuperAdminMessageLog[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [activeMessagesTab, setActiveMessagesTab] = useState<'dispatch' | 'templates' | 'green_api' | 'history'>('dispatch');
  const [dispatchTarget, setDispatchTarget] = useState<'all' | 'active' | 'expiring' | 'expired' | 'specific'>('all');
  const [dispatchOfficeId, setDispatchOfficeId] = useState<string>('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('welcome_office');
  const [messageTitle, setMessageTitle] = useState<string>('مرحباً بكم في منصة رَسَند القضائية');
  const [messageBody, setMessageBody] = useState<string>(
    'أهلاً بكم أستاذ {{adminName}} ومكتب {{officeName}} في منصة رَسَند لإدارة المكاتب القانونية. تم تفعيل اشتراككم في باقة {{planName}} بنجاح. نتمنى لكم تجربة عمل استثنائية ونحن دوماً في خدمتكم عبر الدعم الفني: {{supportPhone}}.'
  );
  const [dispatchChannels, setDispatchChannels] = useState<{ in_app: boolean; whatsapp: boolean }>({
    in_app: true,
    whatsapp: true,
  });
  const [customAmount, setCustomAmount] = useState<string>('1,500');
  const [customAnnouncement, setCustomAnnouncement] = useState<string>('');
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [isEditTemplateModalOpen, setIsEditTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<SuperAdminMessageTemplate | null>(null);
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);
  const [previewOfficeId, setPreviewOfficeId] = useState<string>('');

  // Green API Gateway state
  const [greenApiSettings, setGreenApiSettings] = useState<{
    instanceId: string;
    apiUrl: string;
    tokenMasked: string;
    hasToken: boolean;
    whatsappNumber: string;
    connected: boolean;
  }>({
    instanceId: '',
    apiUrl: 'https://api.green-api.com',
    tokenMasked: '',
    hasToken: false,
    whatsappNumber: '',
    connected: false,
  });
  const [greenApiTokenInput, setGreenApiTokenInput] = useState('');
  const [showGreenApiToken, setShowGreenApiToken] = useState(false);
  const [isLoadingGreenApi, setIsLoadingGreenApi] = useState(false);
  const [isTestingGreenApi, setIsTestingGreenApi] = useState(false);
  const [isSavingGreenApi, setIsSavingGreenApi] = useState(false);
  const [greenApiTestResult, setGreenApiTestResult] = useState<{
    success: boolean;
    connected: boolean;
    stateInstance?: string;
    phone?: string;
    deviceId?: string;
    message?: string;
  } | null>(null);

  // QR Modal
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isLoadingQr, setIsLoadingQr] = useState(false);
  const [qrData, setQrData] = useState<{
    type?: string;
    message?: string;
    phone?: string;
  } | null>(null);

  // Test Message
  const [testMsgPhone, setTestMsgPhone] = useState('');
  const [testMsgContent, setTestMsgContent] = useState('رسالة اختبار من منصة رَسَند القضائية عبر بوابة Green API.');
  const [isSendingTestMsg, setIsSendingTestMsg] = useState(false);
  const [testMsgResult, setTestMsgResult] = useState<{ success: boolean; message: string } | null>(null);

  // Sub-tabs for Offices section (plans moved to top-level subscriptions section)
  const [activeTab, setActiveTab] = useState<'admins' | 'unlinked'>('admins');

  // Users section state
  const [usersList, setUsersList] = useState<SuperAdminUser[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [usersSearchQuery, setUsersSearchQuery] = useState('');
  const [usersRoleFilter, setUsersRoleFilter] = useState<'all' | 'admin' | 'staff'>('all');
  const [usersStatusFilter, setUsersStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');

  // Payments section state
  const [paymentsList, setPaymentsList] = useState<PaymentItem[]>([]);
  const [isLoadingPayments, setIsLoadingPayments] = useState(false);
  const [paymentOfficeFilter, setPaymentOfficeFilter] = useState<string>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'all' | 'paid' | 'pending' | 'overdue'>('all');
  const [paymentSearchQuery, setPaymentSearchQuery] = useState('');
  const [isAddPaymentModalOpen, setIsAddPaymentModalOpen] = useState(false);
  const [isEditPaymentModalOpen, setIsEditPaymentModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<PaymentItem | null>(null);
  const [paymentFormData, setPaymentFormData] = useState<{
    office_id: string;
    amount: string | number;
    currency: string;
    payment_date: string;
    method: string;
    status: 'paid' | 'pending' | 'overdue';
    notes: string;
  }>({
    office_id: '',
    amount: '',
    currency: 'SAR',
    payment_date: new Date().toISOString().split('T')[0],
    method: 'bank_transfer',
    status: 'paid',
    notes: '',
  });
  const [editPaymentStatus, setEditPaymentStatus] = useState<'paid' | 'pending' | 'overdue'>('paid');
  const [editPaymentNotes, setEditPaymentNotes] = useState('');
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);

  // General Reports section state
  const [reportsData, setReportsData] = useState<GeneralReportsData | null>(null);
  const [isLoadingReports, setIsLoadingReports] = useState(false);

  // Offices state
  const [admins, setAdmins] = useState<OfficeAdmin[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [unlinkedMembers, setUnlinkedMembers] = useState<UnlinkedMember[]>([]);
  const [isLoadingAdmins, setIsLoadingAdmins] = useState(true);
  const [isLoadingPlans, setIsLoadingPlans] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended' | 'expiring'>('all');

  // Overview section state
  const [overviewData, setOverviewData] = useState<OverviewData | null>(null);
  const [isLoadingOverview, setIsLoadingOverview] = useState(false);

  // Audit Log section state
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [auditTotal, setAuditTotal] = useState(0);
  const [auditPage, setAuditPage] = useState(1);
  const [auditTotalPages, setAuditTotalPages] = useState(1);
  const [auditOfficeFilter, setAuditOfficeFilter] = useState<string>('all');
  const [isLoadingAudit, setIsLoadingAudit] = useState(false);

  // Settings section state
  const [settingsForm, setSettingsForm] = useState<PlatformSettings>({
    activation_link_expiry_hours: 48,
    new_office_registration_enabled: true,
    support_contact_email: '',
    support_contact_phone: '',
  });
  const [isLoadingSettings, setIsLoadingSettings] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isTestingDb, setIsTestingDb] = useState(false);
  const [dbTestResult, setDbTestResult] = useState<{
    tested: boolean;
    connected: boolean;
    latencyMs?: number;
    message?: string;
    error?: string;
    host?: string;
    tableName?: string;
  } | null>(null);

  // Modals for Office Admins
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<OfficeAdmin | null>(null);

  // Modals for Plans
  const [isAddPlanModalOpen, setIsAddPlanModalOpen] = useState(false);
  const [isEditPlanModalOpen, setIsEditPlanModalOpen] = useState(false);
  const [selectedPlanForEdit, setSelectedPlanForEdit] = useState<SubscriptionPlan | null>(null);

  // Office Form state
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    office_name: '',
    display_name: '',
    email: '',
    phone: '',
    commercial_registration_number: '',
    billing_contact_name: '',
    billing_contact_phone: '',
    billing_contact_email: '',
    office_address: '',
    plan_id: '',
    plan_tier: 'plus' as 'plus' | 'pro' | string,
    billing_cycle: 'annual' as 'monthly' | 'annual',
    subscription_end_date: '',
    subscription_notes: '',
    isCustomQuota: false,
    ai_quota_limit_override: '' as string | number,
    ai_quota_limit: 100,
  });

  // Plan Form state
  const [planFormData, setPlanFormData] = useState({
    name: '',
    slug: '',
    ai_quota_limit: 100,
    price: '',
    features: {
      google_sheets_export: true,
      whatsapp_reminders: false,
      max_members: 10,
      custom_branding: false,
      ai_assistant: true,
      court_session_analytics: false,
    } as SubscriptionPlanFeatures,
  });

  // Linking state
  const [linkingState, setLinkingState] = useState<{ [memberId: string]: string }>({});

  const fetchOverview = async () => {
    setIsLoadingOverview(true);
    try {
      const res = await fetch('/api/super-admin/overview');
      if (res.ok) {
        const data = await res.json();
        setOverviewData(data);
      }
    } catch {
      // Keep silent fallback
    } finally {
      setIsLoadingOverview(false);
    }
  };

  const fetchAuditLogs = async (page = 1, officeFilter = auditOfficeFilter) => {
    setIsLoadingAudit(true);
    try {
      const url = new URL('/api/super-admin/audit-log', window.location.origin);
      url.searchParams.set('page', String(page));
      url.searchParams.set('limit', '15');
      if (officeFilter && officeFilter !== 'all') {
        url.searchParams.set('office_id', officeFilter);
      }
      const res = await fetch(url.pathname + url.search);
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data.logs || []);
        setAuditTotal(data.total || 0);
        setAuditPage(data.page || 1);
        setAuditTotalPages(data.total_pages || 1);
      }
    } catch {
      toast({
        title: 'خطأ',
        description: 'فشل جلب سجل الأحداث.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingAudit(false);
    }
  };

  const fetchSettings = async () => {
    setIsLoadingSettings(true);
    try {
      const res = await fetch('/api/super-admin/settings');
      if (res.ok) {
        const data = await res.json();
        setSettingsForm({
          activation_link_expiry_hours: data.activation_link_expiry_hours ?? 48,
          new_office_registration_enabled: data.new_office_registration_enabled ?? true,
          support_contact_email: data.support_contact_email ?? '',
          support_contact_phone: data.support_contact_phone ?? '',
        });
      }
    } catch {
      toast({
        title: 'خطأ',
        description: 'فشل جلب إعدادات المنصة.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingSettings(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      const res = await fetch('/api/super-admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsForm),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل تحديث إعدادات المنصة.');
      }
      toast({
        title: 'تم الحفظ',
        description: 'تم تحديث إعدادات المنصة بنجاح.',
      });
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message || 'فشل تحديث إعدادات المنصة.',
        variant: 'destructive',
      });
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleTestDbConnection = async () => {
    setIsTestingDb(true);
    try {
      const res = await fetch('/api/super-admin/test-db-connection', {
        method: 'POST',
      });
      const data = await res.json();
      setDbTestResult({
        tested: true,
        connected: Boolean(data.connected),
        latencyMs: data.latencyMs,
        message: data.message,
        error: data.error,
        host: data.host,
        tableName: data.tableName,
      });

      if (data.connected) {
        toast({
          title: 'قاعدة البيانات متصلة بنجاح ✓',
          description: data.message || `تم الاتصال في ${data.latencyMs}ms بنجاح.`,
        });
      } else {
        toast({
          title: 'تعذر الاتصال بقاعدة البيانات ✕',
          description: data.error || data.message || 'فشل الاتصال بقاعدة البيانات.',
          variant: 'destructive',
        });
      }
    } catch (err: any) {
      setDbTestResult({
        tested: true,
        connected: false,
        error: err.message || 'فشل إرسال طلب الفحص إلى الخادم.',
      });
      toast({
        title: 'خطأ في الاتصال',
        description: err.message || 'تعذر الوصول إلى الخادم.',
        variant: 'destructive',
      });
    } finally {
      setIsTestingDb(false);
    }
  };

  const fetchPlans = async () => {
    setIsLoadingPlans(true);
    try {
      const res = await fetch('/api/super-admin/plans');
      if (res.ok) {
        const data = await res.json();
        if (data.plans) {
          setPlans(data.plans);
        }
      }
    } catch {}
    finally {
      setIsLoadingPlans(false);
    }
  };

  const fetchAdmins = async () => {
    setIsLoadingAdmins(true);
    try {
      const res = await fetch('/api/super-admin/admins');
      if (res.status === 401 || res.status === 403) {
        navigate('/admin/login');
        return;
      }
      const data = await res.json();
      if (data.admins) {
        setAdmins(data.admins);
      }
    } catch {
      toast({
        title: 'خطأ',
        description: 'فشل جلب بيانات المكاتب والاشتراكات.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingAdmins(false);
    }
  };

  const fetchUnlinked = async () => {
    try {
      const res = await fetch('/api/super-admin/unlinked-members');
      const data = await res.json();
      if (data.unlinked) {
        setUnlinkedMembers(data.unlinked);
      }
    } catch {}
  };

  const fetchUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const res = await fetch('/api/super-admin/users');
      if (res.ok) {
        const data = await res.json();
        setUsersList(data.users || []);
      }
    } catch {
      toast({
        title: 'خطأ',
        description: 'فشل جلب قائمة المستخدمين.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const fetchPayments = async (officeId?: string, status?: string) => {
    setIsLoadingPayments(true);
    try {
      const url = new URL('/api/super-admin/payments', window.location.origin);
      const targetOffice = officeId !== undefined ? officeId : paymentOfficeFilter;
      const targetStatus = status !== undefined ? status : paymentStatusFilter;
      if (targetOffice && targetOffice !== 'all') {
        url.searchParams.set('office_id', targetOffice);
      }
      if (targetStatus && targetStatus !== 'all') {
        url.searchParams.set('status', targetStatus);
      }
      const res = await fetch(url.pathname + url.search);
      if (res.ok) {
        const data = await res.json();
        setPaymentsList(data.payments || []);
      }
    } catch {
      toast({
        title: 'خطأ',
        description: 'فشل جلب سجل المدفوعات والفواتير.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingPayments(false);
    }
  };

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentFormData.office_id || !paymentFormData.amount || Number(paymentFormData.amount) <= 0) {
      toast({
        title: 'تنبيه',
        description: 'يرجى اختيار مكتب المحاماة وتحديد مبلغ سداد صحيح.',
        variant: 'destructive',
      });
      return;
    }
    setIsSubmittingPayment(true);
    try {
      const res = await fetch('/api/super-admin/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          office_id: paymentFormData.office_id,
          amount: Number(paymentFormData.amount),
          currency: paymentFormData.currency || 'SAR',
          payment_date: paymentFormData.payment_date,
          method: paymentFormData.method,
          status: paymentFormData.status,
          notes: paymentFormData.notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل تسجيل الدفعة.');
      }
      toast({
        title: 'تم بنجاح',
        description: 'تم تسجيل الدفعة المالية بنجاح.',
      });
      setIsAddPaymentModalOpen(false);
      setPaymentFormData({
        office_id: '',
        amount: '',
        currency: 'SAR',
        payment_date: new Date().toISOString().split('T')[0],
        method: 'bank_transfer',
        status: 'paid',
        notes: '',
      });
      fetchPayments();
      fetchOverview();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message || 'فشل تسجيل الدفعة.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  const handleUpdatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayment) return;
    setIsSubmittingPayment(true);
    try {
      const res = await fetch(`/api/super-admin/payments/${selectedPayment.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: editPaymentStatus,
          notes: editPaymentNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل تحديث بيانات الدفعة.');
      }
      toast({
        title: 'تم بنجاح',
        description: 'تم تحديث حالة الدفعة والملاحظات.',
      });
      setIsEditPaymentModalOpen(false);
      setSelectedPayment(null);
      fetchPayments();
      fetchOverview();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message || 'فشل تحديث بيانات الدفعة.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  const fetchReports = async () => {
    setIsLoadingReports(true);
    try {
      const res = await fetch('/api/super-admin/reports/overview');
      if (res.ok) {
        const data = await res.json();
        setReportsData(data);
      }
    } catch {
      toast({
        title: 'خطأ',
        description: 'فشل جلب التقارير العامة.',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingReports(false);
    }
  };

  const fetchMessageTemplates = async () => {
    setIsLoadingTemplates(true);
    try {
      const res = await fetch('/api/super-admin/messages/templates');
      if (res.ok) {
        const data = await res.json();
        setSuperAdminTemplates(data);
        if (data.length > 0 && (!messageTitle || messageTitle === 'مرحباً بكم في منصة رَسَند القضائية')) {
          setSelectedTemplateId(data[0].id);
          setMessageTitle(data[0].title);
          setMessageBody(data[0].body);
          setDispatchChannels(data[0].channels);
        }
      }
    } catch {
      // ignore
    } finally {
      setIsLoadingTemplates(false);
    }
  };

  const fetchMessagesHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const res = await fetch('/api/super-admin/messages/history');
      if (res.ok) {
        const data = await res.json();
        setMessagesHistory(data);
      }
    } catch {
      // ignore
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const applyTemplateToDispatch = (template: SuperAdminMessageTemplate) => {
    setSelectedTemplateId(template.id);
    setMessageTitle(template.title);
    setMessageBody(template.body);
    setDispatchChannels(template.channels);
    setActiveMessagesTab('dispatch');
    toast({
      title: 'تم تحميل القالب',
      description: `تم إدراج قالب "${template.name}" في محرر الإرسال.`,
    });
  };

  const resolvePlaceholders = (text: string, targetOffice?: OfficeAdmin): string => {
    const officeName = targetOffice?.office_name || targetOffice?.username || 'مكتب العدالة للمحاماة';
    const adminName = targetOffice?.display_name || targetOffice?.username || 'أ. عبد الرحمن السعدي';
    const planName = targetOffice?.plan?.name || targetOffice?.plan_tier || 'الباقة المتقدمة';
    const expiryDate = targetOffice?.subscription_end_date
      ? new Date(targetOffice.subscription_end_date).toISOString().slice(0, 10)
      : '2027-01-01';
    const daysRemaining = targetOffice?.subscription_end_date
      ? Math.max(0, Math.ceil((new Date(targetOffice.subscription_end_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
      : 28;
    const supportPhone = settingsForm.support_contact_phone || '+966500000000';

    return text
      .replace(/{{officeName}}/g, officeName)
      .replace(/{{adminName}}/g, adminName)
      .replace(/{{planName}}/g, planName)
      .replace(/{{expiryDate}}/g, expiryDate)
      .replace(/{{daysRemaining}}/g, String(daysRemaining))
      .replace(/{{amount}}/g, customAmount || '1,500')
      .replace(/{{currency}}/g, 'ر.س')
      .replace(/{{announcementContent}}/g, customAnnouncement || text)
      .replace(/{{supportPhone}}/g, supportPhone);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!messageTitle.trim() || !messageBody.trim()) {
      toast({
        title: 'تنبيه',
        description: 'يرجى كتابة عنوان الرسالة ونصها قبل المتابعة.',
        variant: 'destructive',
      });
      return;
    }
    if (dispatchTarget === 'specific' && !dispatchOfficeId) {
      toast({
        title: 'تنبيه',
        description: 'يرجى اختيار مكتب المحاماة المستهدف.',
        variant: 'destructive',
      });
      return;
    }

    setIsSendingMessage(true);
    try {
      const res = await fetch('/api/super-admin/messages/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType: dispatchTarget,
          officeId: dispatchTarget === 'specific' ? dispatchOfficeId : undefined,
          templateId: selectedTemplateId,
          title: messageTitle,
          body: messageBody,
          channels: dispatchChannels,
          customPlaceholders: {
            amount: customAmount,
            announcementContent: customAnnouncement || messageBody,
          },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        toast({
          title: 'تم إرسال الرسالة بنجاح ✓',
          description: `تم إيصال الإشعار إلى (${data.recipientsCount}) مكتب محاماة.`,
        });
        fetchMessagesHistory();
        setActiveMessagesTab('history');
      } else {
        const err = await res.json();
        toast({
          title: 'فشل الإرسال',
          description: err.error || 'حدث خطأ أثناء إرسال الرسالة.',
          variant: 'destructive',
        });
      }
    } catch {
      toast({
        title: 'خطأ في الاتصال',
        description: 'تعذر الاتصال بالخادم.',
        variant: 'destructive',
      });
    } finally {
      setIsSendingMessage(false);
    }
  };

  const handleWhatsAppDirectSend = () => {
    const targetOffice = admins.find((a) => a.id === dispatchOfficeId || a.username === dispatchOfficeId) || admins[0];
    const phone = targetOffice?.phone?.replace(/[^0-9]/g, '') || '';
    if (!phone) {
      toast({
        title: 'تنبيه رقم الهاتف',
        description: 'المكتب المحدد لا يحتوي على رقم هاتف مسجل. يرجى إدخال الهاتف في بيانات المكتب.',
        variant: 'destructive',
      });
      return;
    }
    const resolvedBody = resolvePlaceholders(messageBody, targetOffice);
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(resolvedBody)}`;
    window.open(url, '_blank');
  };

  const handleSaveEditedTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTemplate) return;
    setIsSavingTemplate(true);
    try {
      const res = await fetch(`/api/super-admin/messages/templates/${editingTemplate.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editingTemplate.title,
          body: editingTemplate.body,
          channels: editingTemplate.channels,
        }),
      });
      if (res.ok) {
        toast({
          title: 'تم حفظ القالب بنجاح',
          description: 'تم تحديث نص وإعدادات القالب للمنصة.',
        });
        setIsEditTemplateModalOpen(false);
        fetchMessageTemplates();
      } else {
        throw new Error('فشل حفظ القالب');
      }
    } catch {
      toast({
        title: 'خطأ',
        description: 'تعذر حفظ تعديلات القالب.',
        variant: 'destructive',
      });
    } finally {
      setIsSavingTemplate(false);
    }
  };

  const fetchGreenApiSettings = async () => {
    setIsLoadingGreenApi(true);
    try {
      const res = await fetch('/api/super-admin/green-api/settings');
      if (res.ok) {
        const data = await res.json();
        setGreenApiSettings(data);
        if (data.whatsappNumber && !testMsgPhone) {
          setTestMsgPhone(data.whatsappNumber);
        }
      }
    } catch {
      // ignore
    } finally {
      setIsLoadingGreenApi(false);
    }
  };

  const handleSaveGreenApi = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingGreenApi(true);
    try {
      const res = await fetch('/api/super-admin/green-api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instanceId: greenApiSettings.instanceId,
          apiUrl: greenApiSettings.apiUrl,
          token: greenApiTokenInput || undefined,
          whatsappNumber: greenApiSettings.whatsappNumber,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setGreenApiSettings(data.settings);
        setGreenApiTokenInput('');
        if (data.settings?.connected) {
          setIsEditingGreenApi(false);
        }
        toast({
          title: 'تم حفظ إعدادات Green API بنجاح ✓',
          description: 'تم تحديث بيانات الاعتماد ورابط بوابة الواتساب.',
        });
      } else {
        const err = await res.json();
        throw new Error(err.error || 'فشل حفظ الإعدادات');
      }
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message || 'تعذر حفظ إعدادات Green API.',
        variant: 'destructive',
      });
    } finally {
      setIsSavingGreenApi(false);
    }
  };

  const handleTestGreenApi = async () => {
    setIsTestingGreenApi(true);
    setGreenApiTestResult(null);
    try {
      const res = await fetch('/api/super-admin/green-api/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instanceId: greenApiSettings.instanceId,
          apiUrl: greenApiSettings.apiUrl,
          token: greenApiTokenInput || undefined,
        }),
      });
      const data = await res.json();
      setGreenApiTestResult(data);
      if (data.connected) {
        setGreenApiSettings((prev) => ({
          ...prev,
          connected: true,
          whatsappNumber: data.phone || prev.whatsappNumber,
        }));
        toast({
          title: 'الاتصال سليم بنجاح ✓',
          description: data.message || 'بوابة Green API متصلة ومقترنة مع الواتساب.',
        });
      } else {
        setGreenApiSettings((prev) => ({ ...prev, connected: false }));
        toast({
          title: 'المثيل غير مقترن',
          description: data.message || 'يرجى مسح رمز QR لربط الحساب.',
          variant: 'destructive',
        });
      }
    } catch (err: any) {
      setGreenApiTestResult({
        success: false,
        connected: false,
        message: err.message || 'تعذر الاتصال بخادم Green API.',
      });
      toast({
        title: 'فشل الفحص',
        description: err.message || 'تعذر الاتصال بمزود Green API.',
        variant: 'destructive',
      });
    } finally {
      setIsTestingGreenApi(false);
    }
  };

  const handleFetchQr = async () => {
    setIsLoadingQr(true);
    setIsQrModalOpen(true);
    setQrData(null);
    try {
      const res = await fetch('/api/super-admin/green-api/qr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instanceId: greenApiSettings.instanceId,
          apiUrl: greenApiSettings.apiUrl,
          token: greenApiTokenInput || undefined,
        }),
      });
      const data = await res.json();
      setQrData(data);
      if (data.type === 'alreadyLogged') {
        setGreenApiSettings((prev) => ({
          ...prev,
          connected: true,
          whatsappNumber: data.phone || prev.whatsappNumber,
        }));
      }
    } catch (err: any) {
      setQrData({ message: err.message || 'فشل جلب رمز QR من خادم Green API' });
    } finally {
      setIsLoadingQr(false);
    }
  };

  const handleSendTestMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testMsgPhone || !testMsgContent) {
      toast({
        title: 'تنبيه',
        description: 'يرجى إدخال رقم الهاتف ونص الرسالة التجريبية.',
        variant: 'destructive',
      });
      return;
    }
    setIsSendingTestMsg(true);
    setTestMsgResult(null);
    try {
      const res = await fetch('/api/super-admin/green-api/send-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: testMsgPhone,
          message: testMsgContent,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTestMsgResult({
          success: true,
          message: `تم إرسال الرسالة بنجاح عبر Green API (معرّف الرسالة: ${data.messageId || 'OK'})`,
        });
        toast({
          title: 'نجاح الإرسال ✓',
          description: `تم إيصال الرسالة إلى ${testMsgPhone} بنجاح.`,
        });
      } else {
        setTestMsgResult({
          success: false,
          message: data.error || 'فشل إرسال الرسالة عبر مزود الخدمة.',
        });
        toast({
          title: 'فشل الإرسال',
          description: data.error || 'حدث خطأ من Green API.',
          variant: 'destructive',
        });
      }
    } catch (err: any) {
      setTestMsgResult({
        success: false,
        message: err.message || 'تعذر إرسال رسالة الاختبار.',
      });
    } finally {
      setIsSendingTestMsg(false);
    }
  };

  const fetchGoogleSheetsSettings = async () => {
    setIsLoadingSheetsSettings(true);
    try {
      const res = await fetch('/api/super-admin/google-sheets/settings');
      if (res.ok) {
        const data = await res.json();
        setGoogleSheetsSettings(data);
        setSpreadsheetIdInput(data.spreadsheetId || '');
        setSheetNameInput(data.sheetName || 'مكاتب المحاماة والاشتراكات');
      }
    } catch {
      // ignore
    } finally {
      setIsLoadingSheetsSettings(false);
    }
  };

  const handleSaveGoogleSheetsSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!spreadsheetIdInput.trim()) {
      toast({
        title: 'تنبيه',
        description: 'يرجى إدخال معرّف جدول البيانات (Spreadsheet ID) أو رابطه.',
        variant: 'destructive',
      });
      return;
    }
    try {
      setIsSavingSheetsSettings(true);
      const res = await fetch('/api/super-admin/google-sheets/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spreadsheetId: spreadsheetIdInput.trim(),
          sheetName: sheetNameInput.trim() || 'مكاتب المحاماة والاشتراكات',
          serviceAccountJson: customServiceAccountInput.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setGoogleSheetsSettings((prev) => ({
          ...prev,
          spreadsheetId: data.spreadsheetId,
          sheetName: data.sheetName,
        }));
        setSpreadsheetIdInput(data.spreadsheetId);
        setIsEditingSheets(false);
        toast({
          title: 'تم الحفظ بنجاح ✓',
          description: 'تم تحديث إعدادات جدول Google Sheets المركزي بنجاح.',
        });
      } else {
        toast({
          title: 'خطأ',
          description: data.error || 'تعذر حفظ إعدادات Google Sheets.',
          variant: 'destructive',
        });
      }
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message || 'فشل حفظ الإعدادات.',
        variant: 'destructive',
      });
    } finally {
      setIsSavingSheetsSettings(false);
    }
  };

  const handleTestGoogleSheetsConnection = async () => {
    if (!spreadsheetIdInput.trim() && !googleSheetsSettings.spreadsheetId) {
      toast({
        title: 'تنبيه',
        description: 'يرجى إدخال معرّف الجدول أو رابطه أولاً.',
        variant: 'destructive',
      });
      return;
    }
    setIsTestingSheets(true);
    setSheetsTestResult(null);
    try {
      const res = await fetch('/api/super-admin/google-sheets/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spreadsheetId: spreadsheetIdInput.trim() || googleSheetsSettings.spreadsheetId,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSheetsTestResult({
          success: true,
          message: data.message,
          title: data.title,
          sheets: data.sheets,
          url: data.url,
        });
        toast({
          title: 'نجح الاتصال ✓',
          description: `تم الاتصال بنجاح بجدول: ${data.title}`,
        });
      } else {
        setSheetsTestResult({
          success: false,
          message: data.error || 'فشل الاتصال بجدول البيانات.',
        });
        toast({
          title: 'فشل الاتصال',
          description: data.error || 'تعذر الوصول إلى الجدول.',
          variant: 'destructive',
        });
      }
    } catch (err: any) {
      setSheetsTestResult({
        success: false,
        message: err.message || 'تعذر إجراء فحص الاتصال.',
      });
    } finally {
      setIsTestingSheets(false);
    }
  };

  const handleSyncGoogleSheets = async () => {
    const targetId = spreadsheetIdInput.trim() || googleSheetsSettings.spreadsheetId;
    if (!targetId) {
      toast({
        title: 'تنبيه',
        description: 'يرجى إدخال وحفظ معرّف جدول البيانات أولاً قبل بدء المزامنة.',
        variant: 'destructive',
      });
      return;
    }
    setIsSyncingSheets(true);
    setSheetsSyncResult(null);
    try {
      const res = await fetch('/api/super-admin/google-sheets/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spreadsheetId: targetId,
          sheetName: sheetNameInput.trim() || googleSheetsSettings.sheetName || 'مكاتب المحاماة والاشتراكات',
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSheetsSyncResult({
          success: true,
          message: data.message,
          syncedCount: data.syncedCount,
          sheetUrl: data.sheetUrl,
        });
        setGoogleSheetsSettings((prev) => ({
          ...prev,
          lastSyncAt: data.lastSyncAt,
        }));
        toast({
          title: 'تمت المزامنة بنجاح ⚡',
          description: `تم تصدير وتحديث بيانات ${data.syncedCount} مكتب محاماة فورياً دون تكرار.`,
        });
      } else {
        setSheetsSyncResult({
          success: false,
          message: data.error || 'فشلت عملية المزامنة مع Google Sheets.',
        });
        toast({
          title: 'فشل المزامنة',
          description: data.error || 'تعذر تصدير البيانات إلى الجدول.',
          variant: 'destructive',
        });
      }
    } catch (err: any) {
      setSheetsSyncResult({
        success: false,
        message: err.message || 'حدث خطأ أثناء المزامنة.',
      });
    } finally {
      setIsSyncingSheets(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
    fetchPlans();
    fetchUnlinked();
    fetchOverview();
    fetchUsers();
    fetchPayments();
    fetchMessageTemplates();
    fetchMessagesHistory();
    fetchGreenApiSettings();
    fetchGoogleSheetsSettings();
  }, []);

  useEffect(() => {
    if (currentSection === 'overview') {
      fetchOverview();
    } else if (currentSection === 'offices') {
      fetchAdmins();
      fetchPlans();
      fetchUnlinked();
    } else if (currentSection === 'users') {
      fetchUsers();
    } else if (currentSection === 'subscriptions') {
      fetchPlans();
      fetchAdmins();
    } else if (currentSection === 'payments') {
      fetchPayments();
      fetchAdmins();
    } else if (currentSection === 'messages') {
      fetchMessageTemplates();
      fetchMessagesHistory();
      fetchGreenApiSettings();
      fetchAdmins();
      fetchPlans();
    } else if (currentSection === 'google_sheets') {
      fetchGoogleSheetsSettings();
      fetchAdmins();
      fetchPayments();
    } else if (currentSection === 'reports') {
      fetchReports();
    } else if (currentSection === 'audit') {
      fetchAuditLogs(1, auditOfficeFilter);
    } else if (currentSection === 'settings') {
      fetchSettings();
    }
  }, [currentSection]);

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      queryClient.clear();
      navigate('/admin/login');
    } catch {
      navigate('/admin/login');
    }
  };

  const handlePlanChange = (selectedPlanId: string) => {
    const selected = plans.find((p) => p.id === selectedPlanId);
    setFormData((prev) => ({
      ...prev,
      plan_id: selectedPlanId,
      plan_tier: selected?.slug || 'plus',
      ai_quota_limit: prev.isCustomQuota && prev.ai_quota_limit_override !== ''
        ? Number(prev.ai_quota_limit_override)
        : (selected?.ai_quota_limit ?? 100),
    }));
  };

  const handleCustomQuotaToggle = (checked: boolean) => {
    const selected = plans.find((p) => p.id === formData.plan_id) || plans[0];
    setFormData((prev) => ({
      ...prev,
      isCustomQuota: checked,
      ai_quota_limit_override: checked ? (prev.ai_quota_limit_override || (selected?.ai_quota_limit ?? 100)) : '',
      ai_quota_limit: checked && prev.ai_quota_limit_override !== ''
        ? Number(prev.ai_quota_limit_override)
        : (selected?.ai_quota_limit ?? 100),
    }));
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username.trim() || !formData.password.trim() || !formData.office_name.trim()) {
      toast({
        title: 'تنبيه',
        description: 'اسم المكتب، اسم المستخدم وكلمة المرور مطلوبة.',
        variant: 'destructive',
      });
      return;
    }

    const val = validatePassword(formData.password, { username: formData.username, email: formData.email });
    if (!val.isValid) {
      toast({
        title: 'كلمة مرور ضعيفة',
        description: val.message,
        variant: 'destructive',
      });
      return;
    }

    try {
      const selectedPlan = plans.find((p) => p.id === formData.plan_id);
      const payload: any = {
        username: formData.username.trim(),
        password: formData.password.trim(),
        office_name: formData.office_name.trim(),
        display_name: formData.display_name.trim() || formData.office_name.trim(),
        email: formData.email.trim() || undefined,
        phone: formData.phone.trim() || undefined,
        commercial_registration_number: formData.commercial_registration_number.trim() || undefined,
        billing_contact_name: formData.billing_contact_name.trim() || undefined,
        billing_contact_phone: formData.billing_contact_phone.trim() || undefined,
        billing_contact_email: formData.billing_contact_email.trim() || undefined,
        office_address: formData.office_address.trim() || undefined,
        plan_id: formData.plan_id || undefined,
        plan_tier: selectedPlan?.slug || formData.plan_tier || 'plus',
        billing_cycle: formData.billing_cycle,
        subscription_end_date: formData.subscription_end_date,
        subscription_notes: formData.subscription_notes.trim() || undefined,
        ai_quota_limit_override: formData.isCustomQuota && formData.ai_quota_limit_override !== ''
          ? Number(formData.ai_quota_limit_override)
          : null,
      };

      const res = await fetch('/api/super-admin/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل إنشاء المكتب.');
      }

      toast({
        title: 'تم بنجاح',
        description: `تم إنشاء حساب المكتب "${formData.office_name}" بنجاح!`,
      });
      setIsAddModalOpen(false);
      resetForm();
      fetchAdmins();
      fetchPlans();
      fetchOverview();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  const handleUpdateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdmin) return;

    if (formData.password.trim()) {
      const val = validatePassword(formData.password, { username: selectedAdmin.username, email: formData.email });
      if (!val.isValid) {
        toast({
          title: 'كلمة مرور ضعيفة',
          description: val.message,
          variant: 'destructive',
        });
        return;
      }
    }

    try {
      const selectedPlan = plans.find((p) => p.id === formData.plan_id);
      const payload: any = {
        office_name: formData.office_name,
        display_name: formData.display_name,
        email: formData.email,
        phone: formData.phone,
        commercial_registration_number: formData.commercial_registration_number.trim() || null,
        billing_contact_name: formData.billing_contact_name.trim() || null,
        billing_contact_phone: formData.billing_contact_phone.trim() || null,
        billing_contact_email: formData.billing_contact_email.trim() || null,
        office_address: formData.office_address.trim() || null,
        plan_id: formData.plan_id || undefined,
        plan_tier: selectedPlan?.slug || formData.plan_tier || 'plus',
        billing_cycle: formData.billing_cycle,
        subscription_end_date: formData.subscription_end_date || null,
        subscription_notes: formData.subscription_notes,
        ai_quota_limit_override: formData.isCustomQuota && formData.ai_quota_limit_override !== ''
          ? Number(formData.ai_quota_limit_override)
          : null,
      };
      if (formData.password.trim()) {
        payload.password = formData.password.trim();
      }

      const res = await fetch(`/api/super-admin/admins/${selectedAdmin.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل تعديل بيانات المكتب.');
      }

      toast({
        title: 'تم بنجاح',
        description: 'تم تحديث بيانات واشتراك المكتب بنجاح!',
      });
      setIsEditModalOpen(false);
      fetchAdmins();
      fetchPlans();
      fetchOverview();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  // Plan CRUD Handlers
  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planFormData.name.trim() || !planFormData.slug.trim()) {
      toast({
        title: 'تنبيه',
        description: 'اسم الباقة ومعرّف الباقة (slug) مطلوبان.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const res = await fetch('/api/super-admin/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: planFormData.name.trim(),
          slug: planFormData.slug.trim().toLowerCase(),
          ai_quota_limit: Number(planFormData.ai_quota_limit) || 100,
          price: planFormData.price.trim(),
          features: planFormData.features,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل إنشاء الباقة.');
      }

      toast({
        title: 'تم بنجاح',
        description: `تم إنشاء باقة "${planFormData.name}" بنجاح!`,
      });
      setIsAddPlanModalOpen(false);
      resetPlanForm();
      fetchPlans();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  const handleUpdatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlanForEdit) return;

    try {
      const res = await fetch(`/api/super-admin/plans/${selectedPlanForEdit.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: planFormData.name.trim(),
          ai_quota_limit: Number(planFormData.ai_quota_limit) || 100,
          price: planFormData.price.trim(),
          features: planFormData.features,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل تحديث الباقة.');
      }

      toast({
        title: 'تم بنجاح',
        description: `تم تحديث بيانات باقة "${planFormData.name}" بنجاح!`,
      });
      setIsEditPlanModalOpen(false);
      fetchPlans();
      fetchAdmins();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  const handleDeletePlan = async (plan: SubscriptionPlan) => {
    if (plan.office_count && plan.office_count > 0) {
      toast({
        title: 'لا يمكن حذف الباقة',
        description: `لا يمكن حذف باقة "${plan.name}" لوجود ${plan.office_count} مكتب مشترك بها حالياً.`,
        variant: 'destructive',
      });
      return;
    }

    if (!window.confirm(`هل أنت متأكد من حذف باقة "${plan.name}"؟`)) {
      return;
    }

    try {
      const res = await fetch(`/api/super-admin/plans/${plan.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل حذف الباقة.');
      }

      toast({
        title: 'تم الحذف',
        description: `تم حذف باقة "${plan.name}" بنجاح.`,
      });
      fetchPlans();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  const openEditPlanModal = (plan: SubscriptionPlan) => {
    setSelectedPlanForEdit(plan);
    setPlanFormData({
      name: plan.name,
      slug: plan.slug,
      ai_quota_limit: plan.ai_quota_limit,
      price: plan.price || '',
      features: {
        google_sheets_export: plan.features?.google_sheets_export ?? true,
        whatsapp_reminders: plan.features?.whatsapp_reminders ?? false,
        max_members: plan.features?.max_members ?? 10,
        custom_branding: plan.features?.custom_branding ?? false,
        ai_assistant: plan.features?.ai_assistant ?? true,
        court_session_analytics: plan.features?.court_session_analytics ?? false,
      },
    });
    setIsEditPlanModalOpen(true);
  };

  const resetPlanForm = () => {
    setPlanFormData({
      name: '',
      slug: '',
      ai_quota_limit: 100,
      price: '',
      features: {
        google_sheets_export: true,
        whatsapp_reminders: false,
        max_members: 10,
        custom_branding: false,
        ai_assistant: true,
        court_session_analytics: false,
      },
    });
  };

  const handleQuickExtend = async (adminId: string, period: '1m' | '1y') => {
    try {
      const res = await fetch(`/api/super-admin/admins/${adminId}/extend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ period }),
      });
      if (!res.ok) throw new Error('فشل تمديد الاشتراك');
      toast({
        title: 'تم التمديد',
        description: `تم تمديد الاشتراك بنجاح (+${period === '1m' ? 'شهر' : 'سنة'}).`,
      });
      fetchAdmins();
      fetchOverview();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  const handleToggleStatus = async (admin: OfficeAdmin) => {
    const nextStatus = admin.status === 'suspended' ? 'active' : 'suspended';
    const actionName = nextStatus === 'suspended' ? 'إيقاف' : 'تفعيل';
    if (!window.confirm(`هل أنت متأكد من ${actionName} اشتراك مكتب "${admin.office_name || admin.display_name}"؟ سيتم ${nextStatus === 'suspended' ? 'تعليق دخول جميع أعضائه' : 'إتاحة الدخول مجدداً'}.`)) {
      return;
    }

    try {
      const res = await fetch(`/api/super-admin/admins/${admin.id}/toggle-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) throw new Error('فشل تغيير الحالة.');
      toast({
        title: 'تم بنجاح',
        description: `تم ${actionName} اشتراك المكتب بنجاح.`,
      });
      fetchAdmins();
      fetchOverview();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  const handleResetAi = async (adminId: string) => {
    try {
      const res = await fetch(`/api/super-admin/admins/${adminId}/reset-ai-usage`, {
        method: 'POST',
      });
      if (!res.ok) throw new Error('فشل تصفير الاستهلاك.');
      toast({
        title: 'تم التصفير',
        description: 'تم إعادة عداد استهلاك الذكاء الاصطناعي للمكتب إلى 0.',
      });
      fetchAdmins();
      fetchOverview();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  const handleDeleteAdmin = async (admin: OfficeAdmin) => {
    if (!window.confirm(`تحذير نهائي: هل أنت متأكد من حذف حساب مكتب "${admin.office_name}"؟ سيتم إلغاء ارتباط جميع أعضاء هذا المكتب.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/super-admin/admins/${admin.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('فشل حذف المكتب.');
      toast({
        title: 'تم الحذف',
        description: 'تم حذف حساب المكتب بنجاح.',
      });
      fetchAdmins();
      fetchUnlinked();
      fetchOverview();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  const handleLinkMember = async (memberId: string) => {
    const adminId = linkingState[memberId];
    if (!adminId) {
      toast({
        title: 'تنبيه',
        description: 'يرجى اختيار مدير المكتب المراد الربط به أولاً.',
        variant: 'destructive',
      });
      return;
    }

    try {
      const res = await fetch('/api/super-admin/link-member', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId, adminId }),
      });
      if (!res.ok) throw new Error('فشل ربط العضو.');
      toast({
        title: 'تم الربط بنجاح',
        description: 'تم ربط العضو بالمكتب بنجاح.',
      });
      fetchUnlinked();
      fetchAdmins();
      fetchOverview();
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err.message,
        variant: 'destructive',
      });
    }
  };

  const openEditModal = (admin: OfficeAdmin) => {
    setSelectedAdmin(admin);
    const matchedPlan = plans.find((p) => p.id === admin.plan_id || p.slug === admin.plan_tier) || plans[0];
    const hasOverride = admin.ai_quota_limit_override !== null && admin.ai_quota_limit_override !== undefined;

    setFormData({
      username: admin.username,
      password: '',
      office_name: admin.office_name || '',
      display_name: admin.display_name || '',
      email: admin.email || '',
      phone: admin.phone || '',
      commercial_registration_number: admin.commercial_registration_number || '',
      billing_contact_name: admin.billing_contact_name || '',
      billing_contact_phone: admin.billing_contact_phone || '',
      billing_contact_email: admin.billing_contact_email || '',
      office_address: admin.office_address || '',
      plan_id: admin.plan_id || matchedPlan?.id || '',
      plan_tier: admin.plan_tier || matchedPlan?.slug || 'plus',
      billing_cycle: admin.billing_cycle || 'annual',
      subscription_end_date: normalizeDateForInput(admin.subscription_end_date),
      subscription_notes: admin.subscription_notes || '',
      isCustomQuota: hasOverride,
      ai_quota_limit_override: hasOverride ? Number(admin.ai_quota_limit_override) : '',
      ai_quota_limit: admin.ai_quota_limit ?? (matchedPlan?.ai_quota_limit ?? 100),
    });
    setIsEditModalOpen(true);
  };

  const resetForm = () => {
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    const defaultPlan = plans.find((p) => p.slug === 'plus') || plans[0];

    setFormData({
      username: '',
      password: '',
      office_name: '',
      display_name: '',
      email: '',
      phone: '',
      commercial_registration_number: '',
      billing_contact_name: '',
      billing_contact_phone: '',
      billing_contact_email: '',
      office_address: '',
      plan_id: defaultPlan?.id || '',
      plan_tier: defaultPlan?.slug || 'plus',
      billing_cycle: 'annual',
      subscription_end_date: nextYear.toISOString().split('T')[0],
      subscription_notes: '',
      isCustomQuota: false,
      ai_quota_limit_override: '',
      ai_quota_limit: defaultPlan?.ai_quota_limit ?? 100,
    });
  };

  const filteredAdmins = admins.filter((a) => {
    const matchSearch =
      (a.office_name && a.office_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (a.display_name && a.display_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      a.username.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchSearch) return false;

    const sub = getSubscriptionInfo(a);
    if (statusFilter === 'active') return a.status !== 'suspended' && !sub.isExpired;
    if (statusFilter === 'suspended') return a.status === 'suspended';
    if (statusFilter === 'expiring') return sub.isExpiringSoon || sub.isExpired;
    return true;
  });

  const pendingPaymentsCount = paymentsList.filter((p) => p.status === 'pending').length;

  const navItems = [
    {
      id: 'overview' as const,
      name: 'لوحة التحكم',
      icon: BarChart3,
    },
    {
      id: 'offices' as const,
      name: 'المؤسسات والمكاتب',
      icon: Building2,
      badge: admins.length,
    },
    {
      id: 'users' as const,
      name: 'المستخدمون',
      icon: Users,
      badge: usersList.length > 0 ? usersList.length : undefined,
    },
    {
      id: 'subscriptions' as const,
      name: 'الاشتراكات والباقات',
      icon: Crown,
      badge: plans.length > 0 ? plans.length : undefined,
    },
    {
      id: 'payments' as const,
      name: 'المدفوعات والفواتير',
      icon: CreditCard,
      badge: pendingPaymentsCount > 0 ? pendingPaymentsCount : undefined,
    },
    {
      id: 'messages' as const,
      name: 'التحكم بالرسائل للمكاتب',
      icon: MessageSquareText,
      badge: superAdminTemplates.length > 0 ? superAdminTemplates.length : undefined,
    },
    {
      id: 'google_sheets' as const,
      name: 'ربط Google Sheets المركزي',
      icon: FileSpreadsheet,
    },
    {
      id: 'reports' as const,
      name: 'التقارير العامة',
      icon: TrendingUp,
    },
    {
      id: 'settings' as const,
      name: 'الإعدادات العامة',
      icon: SlidersHorizontal,
    },
    {
      id: 'audit' as const,
      name: 'سجل الأحداث',
      icon: Clock,
    },
  ];

  const renderSidebarContent = (onNav?: () => void) => (
    <div className="flex flex-col h-full bg-white text-[#0b1c30] select-none relative overflow-hidden border-l border-[#e5eeff]">
      {/* Brand Header */}
      <div className="p-4 sm:p-5 flex items-center gap-3 border-b border-[#e5eeff]">
        <div className="w-9 h-9 rounded-xl bg-[#00236f] flex items-center justify-center text-white shrink-0 shadow-xs">
          <Crown className="w-5 h-5 text-white" />
        </div>
        <div className="flex flex-col min-w-0 text-right">
          <h1 className="text-sm font-bold text-[#00236f] leading-tight truncate">
            رَسَند القضائي
          </h1>
          <span className="text-[11px] font-semibold text-[#757682] mt-0.5 truncate">
            لوحة الإشراف العام • Super Admin
          </span>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto sidebar-scrollbar">
        <p className="text-[10px] font-bold uppercase tracking-wider px-3 py-2 text-[#757682]">
          أقسام الإدارة المركزية
        </p>

        {navItems.map((item) => {
          const isActive = currentSection === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => {
                setCurrentSection(item.id);
                onNav?.();
              }}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-xs transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#00236f] text-white font-semibold shadow-xs'
                  : 'text-[#444651] hover:bg-[#eff4ff] hover:text-[#00236f] font-medium'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-white' : 'text-[#757682]'
                  }`}
                />
                <span className="truncate text-right">{item.name}</span>
              </div>
              {item.badge !== undefined && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-[#eff4ff] text-[#00236f]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Super Admin Crown Card */}
      <div className="px-3 py-2">
        <div className="p-3 rounded-xl bg-[#eff4ff] border border-[#dce1ff] flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#00236f] flex items-center justify-center text-white shrink-0 shadow-xs">
            <Crown className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0 text-right">
            <div className="text-xs font-bold text-[#00236f]">Super Admin</div>
            <div className="text-[10px] text-[#757682]">صلاحيات الإدارة الشاملة</div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-3 border-t border-[#e5eeff] bg-white">
        <button
          onClick={handleLogout}
          disabled={logoutMutation.isPending}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer disabled:opacity-40"
        >
          <LogOut className="w-4 h-4 shrink-0 text-rose-500" />
          <span className="flex-1 text-right">
            {logoutMutation.isPending ? 'جارٍ الخروج...' : 'تسجيل الخروج'}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-[#f8f9ff] text-[#0b1c30] font-sans" dir="rtl">
      {/* Desktop Sidebar */}
      <aside className="w-64 flex-shrink-0 hidden md:block h-full border-l border-[#e5eeff] bg-white">
        {renderSidebarContent()}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0 bg-[#f8f9ff]">
        {/* Desktop Top Header Bar */}
        <div className="hidden md:block shrink-0">
          <TopHeader />
        </div>

        {/* Mobile Top Header */}
        <div className="md:hidden flex items-center justify-between p-3 border-b bg-white border-slate-200 text-slate-800 shrink-0 gap-2">
          <div className="flex items-center gap-2.5">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <button
                  className="w-9 h-9 rounded-lg border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200 flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="فتح القائمة"
                >
                  <Menu className="w-5 h-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="right" className="p-0 w-72 border-none bg-white shadow-2xl">
                {renderSidebarContent(() => setMobileMenuOpen(false))}
              </SheetContent>
            </Sheet>

            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 bg-[#00236f] text-white shadow-xs">
                <Crown className="w-4 h-4" />
              </div>
              <span className="font-bold text-xs text-slate-900">رَسَند - Super Admin</span>
            </div>
          </div>

          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#dce1ff] text-[#00164e]">
            المشرف العام
          </span>
        </div>

        {/* Scrollable Main Body */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#f8f9ff]">
          <div className="max-w-7xl mx-auto space-y-6">

            {/* SECTION 1: OVERVIEW */}
            {currentSection === 'overview' && (
              <div className="space-y-6 animate-in fade-in duration-200" dir="rtl">
                {/* Executive Welcome & Overview Header */}
                <div className="bg-white rounded-xl shadow-xs p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border border-[#e5eeff]">
                  <div className="flex flex-col gap-2 text-right">
                    <div className="flex items-center flex-wrap gap-2.5">
                      <h1 className="text-2xl font-bold text-[#00236f]">
                        لوحة تحكم المشرف العام (Super Admin)
                      </h1>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#dce1ff] text-[#00164e]">
                        إدارة المنصة المركزية
                      </span>
                    </div>
                    <p className="text-xs text-[#757682]">
                      مراقبة حية وشاملة لجميع المكاتب، المؤسسات، الكوادر القانونية، وحركات الاشتراكات والمدفوعات
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => {
                        resetForm();
                        setIsAddModalOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-2 px-4 h-10 rounded-xl bg-[#00236f] hover:bg-[#15388c] text-white transition-all text-xs font-bold cursor-pointer shadow-xs"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>إضافة مكتب جديد</span>
                    </button>
                    <button
                      onClick={() => {
                        resetPlanForm();
                        setIsAddPlanModalOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-2 px-4 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0b1c30] transition-colors text-xs font-semibold cursor-pointer border border-slate-200/60"
                    >
                      <Crown className="w-4 h-4 text-[#00236f]" />
                      <span>إضافة باقة</span>
                    </button>
                  </div>
                </div>

                {/* 4 KPI Primary Metrics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Card 1: إجمالي المؤسسات */}
                  <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <div className="flex flex-col text-right">
                        <span className="text-xs font-medium text-[#757682]">
                          إجمالي المؤسسات والمكاتب
                        </span>
                        <div className="flex items-baseline gap-2 mt-1">
                          <span className="text-2xl font-bold text-[#0b1c30]">
                            {overviewData?.totalOffices ?? admins.length ?? 24}
                          </span>
                          <span className="text-xs text-[#757682]">مكتب معتمد</span>
                        </div>
                      </div>
                      <div className="w-10 h-10 rounded-lg bg-[#dce1ff] flex items-center justify-center text-[#00236f]">
                        <Building2 className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="mt-4 pt-3 flex items-center justify-between bg-[#eff4ff] px-2.5 py-1.5 rounded-lg">
                      <span className="text-xs text-[#444651]">المكاتب المسجلة بالمنصة</span>
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        ↑ %14+ هذا الشهر
                      </span>
                    </div>
                  </div>

                  {/* Card 2: إجمالي المستخدمين */}
                  <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <div className="flex flex-col text-right">
                        <span className="text-xs font-medium text-[#757682]">
                          إجمالي مستخدمي المنظومة
                        </span>
                        <div className="flex items-baseline gap-2 mt-1">
                          <span className="text-2xl font-bold text-[#0b1c30]">
                            {usersList.length > 0 ? usersList.length : 186}
                          </span>
                          <span className="text-xs text-[#757682]">حساب نشط</span>
                        </div>
                      </div>
                      <div className="w-10 h-10 rounded-lg bg-[#dce9ff] flex items-center justify-center text-[#00236f]">
                        <Users className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="mt-4 pt-3 flex items-center justify-between bg-[#eff4ff] px-2.5 py-1.5 rounded-lg">
                      <span className="text-xs text-[#444651]">محامين وكوادر قانونية</span>
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        ↑ %22+ هذا الشهر
                      </span>
                    </div>
                  </div>

                  {/* Card 3: الاشتراكات النشطة */}
                  <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <div className="flex flex-col text-right">
                        <span className="text-xs font-medium text-[#757682]">
                          الاشتراكات الفعالة السارية
                        </span>
                        <div className="flex items-baseline gap-2 mt-1">
                          <span className="text-2xl font-bold text-[#0b1c30]">
                            {overviewData?.activeSubscriptions ?? 18}
                          </span>
                          <span className="text-xs text-[#757682]">اشتراك مفعّل</span>
                        </div>
                      </div>
                      <div className="w-10 h-10 rounded-lg bg-[#dae2fd] flex items-center justify-center text-[#00236f]">
                        <Layers className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="mt-4 pt-3 flex items-center justify-between bg-[#eff4ff] px-2.5 py-1.5 rounded-lg">
                      <span className="text-xs text-[#444651]">تجديدات مؤكدة</span>
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        ↑ %20+ هذا الشهر
                      </span>
                    </div>
                  </div>

                  {/* Card 4: إجمالي الإيرادات */}
                  <div className="bg-white rounded-xl p-4 shadow-xs border border-[#e5eeff] flex flex-col justify-between">
                    <div className="flex items-start justify-between">
                      <div className="flex flex-col text-right">
                        <span className="text-xs font-medium text-[#757682]">
                          إجمالي الإيرادات المالية
                        </span>
                        <div className="flex items-baseline gap-2 mt-1">
                          <span className="text-2xl font-bold text-[#0b1c30]">
                            ${((overviewData?.revenue?.total ?? 7480)).toLocaleString()}
                          </span>
                          <span className="text-xs text-[#757682]">إيرادات تراكمية</span>
                        </div>
                      </div>
                      <div className="w-10 h-10 rounded-lg bg-[#ffdbca] flex items-center justify-center text-[#9b4500]">
                        <Coins className="w-5 h-5" />
                      </div>
                    </div>
                    <div className="mt-4 pt-3 flex items-center justify-between bg-[#eff4ff] px-2.5 py-1.5 rounded-lg">
                      <span className="text-xs text-[#444651]">نمو سنوي ممتاز</span>
                      <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        ↑ %28+ هذا الشهر
                      </span>
                    </div>
                  </div>
                </div>

                {/* Middle Row: Quick Stats + Donut Chart + Revenue Chart */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                  {/* Card 1: إحصائيات سريعة (Col 3) */}
                  <div className="lg:col-span-3 bg-white rounded-xl border border-[#e5eeff] p-5 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center gap-2 mb-4">
                      <Zap className="w-4 h-4 text-[#00236f]" />
                      <h3 className="text-sm font-bold text-[#00236f]">إحصائيات سريعة</h3>
                    </div>

                    <div className="space-y-3 my-auto">
                      {/* Item 1 */}
                      <div className="p-3 rounded-lg bg-[#eff4ff] border border-[#dce1ff] flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <PlusCircle className="w-4 h-4 text-[#00236f] shrink-0" />
                          <span className="font-semibold text-[#0b1c30]">المكاتب الجديدة هذا الشهر</span>
                        </div>
                        <span className="font-bold text-sm font-mono text-[#00236f]">3</span>
                      </div>

                      {/* Item 2 */}
                      <div className="p-3 rounded-lg bg-[#fff8eb] border border-[#fed7aa] flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-amber-600 shrink-0" />
                          <span className="font-semibold text-[#0b1c30]">الاشتراكات المنتهية قريباً</span>
                        </div>
                        <span className="font-bold text-sm font-mono text-amber-700">4</span>
                      </div>

                      {/* Item 3 */}
                      <div className="p-3 rounded-lg bg-[#fff1f2] border border-[#fecdd3] flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-rose-600 shrink-0" />
                          <span className="font-semibold text-[#0b1c30]">المدفوعات المعلقة</span>
                        </div>
                        <span className="font-bold text-sm font-mono text-rose-700">2</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: توزيع الاشتراكات (Donut Chart, Col 4) */}
                  <div className="lg:col-span-4 bg-white rounded-xl border border-[#e5eeff] p-5 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center gap-2 mb-2">
                      <Layers className="w-4 h-4 text-[#00236f]" />
                      <h3 className="text-sm font-bold text-[#00236f]">توزيع الاشتراكات</h3>
                    </div>

                    <div className="flex items-center justify-between gap-2 my-auto">
                      {/* Donut chart */}
                      <div className="relative w-36 h-36 flex items-center justify-center">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={[
                                { name: 'أساسية', count: 12, color: '#00236f' },
                                { name: 'احترافية', count: 7, color: '#38bdf8' },
                                { name: 'مؤسسية', count: 5, color: '#c49a45' },
                              ]}
                              dataKey="count"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              innerRadius={42}
                              outerRadius={60}
                              paddingAngle={2}
                            >
                              <Cell fill="#00236f" />
                              <Cell fill="#38bdf8" />
                              <Cell fill="#c49a45" />
                            </Pie>
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                          <span className="text-xl font-bold text-[#00236f] leading-tight">24</span>
                          <span className="text-[10px] text-[#757682] font-semibold">مؤسسة</span>
                        </div>
                      </div>

                      {/* Legend */}
                      <div className="space-y-2.5 text-xs text-right pr-2">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#00236f] shrink-0" />
                          <span className="font-bold text-[#0b1c30]">12</span>
                          <span className="text-[#757682]">أساسية</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#38bdf8] shrink-0" />
                          <span className="font-bold text-[#0b1c30]">7</span>
                          <span className="text-[#757682]">احترافية</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#c49a45] shrink-0" />
                          <span className="font-bold text-[#0b1c30]">5</span>
                          <span className="text-[#757682]">مؤسسية</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card 3: الإيرادات الشهرية (Chart, Col 5) */}
                  <div className="lg:col-span-5 bg-white rounded-xl border border-[#e5eeff] p-5 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-[#00236f]" />
                        <h3 className="text-sm font-bold text-[#00236f]">الإيرادات الشهرية</h3>
                      </div>
                    </div>

                    <div className="h-56 w-full pt-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={[
                            { month: 'يناير', amount: 0 },
                            { month: 'فبراير', amount: 2000 },
                            { month: 'مارس', amount: 4000 },
                            { month: 'أبريل', amount: 6000 },
                            { month: 'مايو', amount: 8000 },
                            { month: 'يونيو', amount: 10000 },
                          ]}
                          margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="revenueBlueGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#00236f" stopOpacity={0.25} />
                              <stop offset="95%" stopColor="#00236f" stopOpacity={0.0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                          <XAxis dataKey="month" stroke="#757682" fontSize={11} tickLine={false} axisLine={false} />
                          <YAxis stroke="#757682" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} domain={[0, 10000]} />
                          <RechartsTooltip />
                          <Area
                            type="monotone"
                            dataKey="amount"
                            stroke="#00236f"
                            strokeWidth={2.5}
                            fill="url(#revenueBlueGrad)"
                            dot={{ stroke: '#00236f', strokeWidth: 2, fill: '#FFFFFF', r: 4 }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* Bottom Row: آخر المؤسسات المضافة + آخر الاشتراكات */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* Table 1: آخر المؤسسات المضافة */}
                  <div className="bg-white rounded-xl border border-[#e5eeff] shadow-xs overflow-hidden">
                    <div className="p-4 border-b border-[#e5eeff] flex items-center justify-between bg-white">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#00236f]" />
                        <h3 className="text-sm font-bold text-[#00236f]">آخر المؤسسات المضافة</h3>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-[#eff4ff] border-b border-[#e5eeff] text-[#00236f] font-bold">
                          <tr>
                            <th className="p-3">#</th>
                            <th className="p-3">اسم المؤسسة / المكتب</th>
                            <th className="p-3">تاريخ الإضافة</th>
                            <th className="p-3 text-center">عدد المستخدمين</th>
                            <th className="p-3 text-center">الحالة</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e5eeff]">
                          {admins.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="p-6 text-center text-[#757682]">
                                لا توجد مؤسسات مضافة حالياً.
                              </td>
                            </tr>
                          ) : (
                            admins.slice(0, 5).map((adm, idx) => (
                              <tr key={adm.id} className="hover:bg-[#f8f9ff] transition-colors">
                                <td className="p-3 font-mono text-[#757682]">{idx + 1}</td>
                                <td className="p-3 font-bold text-[#0b1c30]">
                                  {adm.office_name || adm.display_name || adm.username}
                                </td>
                                <td className="p-3 font-mono text-[#757682]">{formatDateDisplay(adm.created_at)}</td>
                                <td className="p-3 text-center font-bold font-mono text-[#0b1c30]">
                                  {(adm.member_count ?? 0) + 1}
                                </td>
                                <td className="p-3 text-center">
                                  <span
                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                      adm.status === 'suspended'
                                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    }`}
                                  >
                                    {adm.status === 'suspended' ? 'موقوف' : 'نشط'}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div className="p-3 border-t border-[#e5eeff] text-right bg-white">
                      <button
                        type="button"
                        onClick={() => setCurrentSection('offices')}
                        className="text-xs font-bold text-[#00236f] hover:text-[#15388c] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5 ml-1" />
                        <span>عرض جميع المؤسسات</span>
                      </button>
                    </div>
                  </div>

                  {/* Table 2: آخر الاشتراكات */}
                  <div className="bg-white rounded-xl border border-[#e5eeff] shadow-xs overflow-hidden">
                    <div className="p-4 border-b border-[#e5eeff] flex items-center justify-between bg-white">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-[#00236f]" />
                        <h3 className="text-sm font-bold text-[#00236f]">آخر الاشتراكات</h3>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-[#eff4ff] border-b border-[#e5eeff] text-[#00236f] font-bold">
                          <tr>
                            <th className="p-3">المؤسسة</th>
                            <th className="p-3">الباقة</th>
                            <th className="p-3">تاريخ الإنتهاء</th>
                            <th className="p-3 text-center">الحالة</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#e5eeff]">
                          {admins.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="p-6 text-center text-[#757682]">
                                لا توجد اشتراكات مسجلة حالياً.
                              </td>
                            </tr>
                          ) : (
                            admins.slice(0, 5).map((adm) => {
                              const sub = getSubscriptionInfo(adm);
                              return (
                                <tr key={adm.id} className="hover:bg-[#f8f9ff] transition-colors">
                                  <td className="p-3 font-bold text-[#0b1c30]">
                                    {adm.office_name || adm.display_name || adm.username}
                                  </td>
                                  <td className="p-3 font-semibold text-[#757682]">
                                    {adm.plan?.name || (adm.plan_tier ? `باقة ${adm.plan_tier}` : 'افتراضية')}
                                  </td>
                                  <td className="p-3 font-mono text-[#757682]">
                                    {adm.subscription_end_date || 'غير محدد'}
                                  </td>
                                  <td className="p-3 text-center">
                                    <span
                                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                        adm.status === 'suspended'
                                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                                          : sub.isExpired
                                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                                          : sub.isExpiringSoon
                                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                      }`}
                                    >
                                      {adm.status === 'suspended'
                                        ? 'موقوف'
                                        : sub.isExpired
                                        ? 'منتهي'
                                        : sub.isExpiringSoon
                                        ? 'قريب الانتهاء'
                                        : 'نشط'}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div className="p-3 border-t border-[#e5eeff] text-right bg-white">
                      <button
                        type="button"
                        onClick={() => setCurrentSection('subscriptions')}
                        className="text-xs font-bold text-[#00236f] hover:text-[#15388c] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5 ml-1" />
                        <span>عرض جميع الاشتراكات</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}


            {/* SECTION 2: OFFICES & PLANS & UNLINKED MEMBERS */}
            {currentSection === 'offices' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Header */}
                <div className="bg-white rounded-xl shadow-xs p-5 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border border-[#e5eeff]">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-lg bg-[#dce1ff] flex items-center justify-center text-[#00236f] shadow-xs">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-bold text-[#00236f]">
                        إدارة المؤسسات والمكاتب القانونية
                      </h1>
                      <p className="text-xs text-[#757682] mt-0.5">
                        إنشاء وتعديل مكاتب المحاماة، باقات الاشتراك، وحصص الذكاء الاصطناعي
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => setCurrentSection('google_sheets')}
                      className="inline-flex items-center justify-center gap-2 px-3.5 h-10 rounded-xl bg-[#eff4ff] hover:bg-[#dce1ff] text-[#00236f] transition-all text-xs font-bold cursor-pointer border border-[#c2d3ff]"
                    >
                      <FileSpreadsheet className="w-4 h-4 text-[#00236f]" />
                      <span>مزامنة Google Sheets</span>
                    </button>
                    <button
                      onClick={() => {
                        resetForm();
                        setIsAddModalOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-2 px-4 h-10 rounded-xl bg-[#00236f] hover:bg-[#15388c] text-white transition-all text-xs font-bold cursor-pointer shadow-xs border-0"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>إضافة مكتب جديد</span>
                    </button>
                  </div>
                </div>

                {/* Sub-tab Navigation */}
                <div className="flex items-center gap-2 border-b border-[#e5eeff] pb-3 flex-wrap">
                  <button
                    onClick={() => setActiveTab('admins')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                      activeTab === 'admins'
                        ? 'bg-[#00236f] text-white shadow-xs'
                        : 'text-[#444651] hover:text-[#00236f] hover:bg-[#eff4ff]'
                    }`}
                  >
                    <Building2 className="w-4 h-4" />
                    <span>المؤسسات والمكاتب ({admins.length})</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('unlinked')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                      activeTab === 'unlinked'
                        ? 'bg-[#00236f] text-white shadow-xs'
                        : 'text-[#444651] hover:text-[#00236f] hover:bg-[#eff4ff]'
                    }`}
                  >
                    <Link2 className="w-4 h-4" />
                    <span>المحامون غير المرتبطين ({unlinkedMembers.length})</span>
                  </button>
                </div>

                {/* Sub-tab 1: Admins */}
                {activeTab === 'admins' && (
                  <div className="space-y-5">
                    {/* 4 Stat Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="bg-white border border-[#e5eeff] p-4 rounded-xl flex items-center justify-between shadow-xs">
                        <div>
                          <p className="text-xs text-[#757682] font-medium mb-1">إجمالي المكاتب</p>
                          <p className="text-2xl sm:text-3xl font-bold text-[#0b1c30]">{admins.length}</p>
                        </div>
                        <div className="w-10 h-10 rounded-lg bg-[#dce1ff] flex items-center justify-center text-[#00236f] shrink-0">
                          <Building2 className="w-5 h-5" />
                        </div>
                      </div>

                      <div className="bg-white border border-[#e5eeff] p-4 rounded-xl flex items-center justify-between shadow-xs">
                        <div>
                          <p className="text-xs text-[#757682] font-medium mb-1">مكاتب نشطة</p>
                          <p className="text-2xl sm:text-3xl font-bold text-emerald-600">
                            {admins.filter((a) => a.status !== 'suspended' && !getSubscriptionInfo(a).isExpired).length}
                          </p>
                        </div>
                        <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                      </div>

                      <div className="bg-white border border-[#e5eeff] p-4 rounded-xl flex items-center justify-between shadow-xs">
                        <div>
                          <p className="text-xs text-[#757682] font-medium mb-1">مكاتب تحت المراجعة</p>
                          <p className="text-2xl sm:text-3xl font-bold text-amber-600">
                            {admins.filter((a) => getSubscriptionInfo(a).isExpiringSoon).length}
                          </p>
                        </div>
                        <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                          <Clock className="w-5 h-5" />
                        </div>
                      </div>

                      <div className="bg-white border border-[#e5eeff] p-4 rounded-xl flex items-center justify-between shadow-xs">
                        <div>
                          <p className="text-xs text-[#757682] font-medium mb-1">مكاتب غير نشطة</p>
                          <p className="text-2xl sm:text-3xl font-bold text-rose-600">
                            {admins.filter((a) => a.status === 'suspended' || getSubscriptionInfo(a).isExpired).length}
                          </p>
                        </div>
                        <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                          <Zap className="w-5 h-5" />
                        </div>
                      </div>
                    </div>

                    {/* Filters & Actions Bar */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white border border-[#e5eeff] p-3.5 rounded-xl shadow-xs">
                      <div className="flex flex-1 items-center gap-2 min-w-0">
                        <div className="relative flex-1 max-w-sm">
                          <Search className="w-4 h-4 absolute right-3 top-2.5 text-[#757682]" />
                          <Input
                            placeholder="بحث باسم المكتب أو المشرف..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pr-9 text-xs h-9 border-slate-200 focus:border-[#00236f] bg-white"
                          />
                        </div>

                        <div className="flex items-center gap-1 overflow-x-auto text-xs">
                          <button
                            onClick={() => setStatusFilter('all')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                              statusFilter === 'all' ? 'bg-[#00236f] text-white shadow-xs' : 'text-[#444651] hover:bg-[#eff4ff]'
                            }`}
                          >
                            الكل
                          </button>
                          <button
                            onClick={() => setStatusFilter('active')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                              statusFilter === 'active' ? 'bg-emerald-600 text-white shadow-xs' : 'text-[#444651] hover:bg-emerald-50'
                            }`}
                          >
                            نشط
                          </button>
                          <button
                            onClick={() => setStatusFilter('suspended')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                              statusFilter === 'suspended' ? 'bg-rose-600 text-white shadow-xs' : 'text-[#444651] hover:bg-rose-50'
                            }`}
                          >
                            موقوف
                          </button>
                          <button
                            onClick={() => setStatusFilter('expiring')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                              statusFilter === 'expiring' ? 'bg-amber-600 text-white shadow-xs' : 'text-[#444651] hover:bg-amber-50'
                            }`}
                          >
                            قاربت على الانتهاء
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Admins Table */}
                    <div className="bg-white border border-[#e5eeff] rounded-xl overflow-hidden shadow-xs">
                      <div className="overflow-x-auto">
                        <table className="w-full text-right text-xs">
                          <thead className="bg-[#eff4ff] border-b border-[#e5eeff] font-bold text-[#00236f]">
                            <tr>
                              <th className="p-3.5">المكتب / المدير</th>
                              <th className="p-3.5">بيانات الدخول</th>
                              <th className="p-3.5">باقة الاشتراك</th>
                              <th className="p-3.5">حالة الاشتراك والصلاحية</th>
                              <th className="p-3.5">استهلاك الـ AI</th>
                              <th className="p-3.5">الأعضاء</th>
                              <th className="p-3.5 text-center">إجراءات سريعة</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#e5eeff] font-medium">
                            {isLoadingAdmins ? (
                              <tr>
                                <td colSpan={7} className="text-center p-8 text-[#757682]">
                                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#00236f] mx-auto mb-2" />
                                  جارٍ تحميل قائمة المكاتب...
                                </td>
                              </tr>
                            ) : filteredAdmins.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="text-center p-8 text-[#757682]">
                                  لا توجد مكاتب تطابق الفلتر المحدد.
                                </td>
                              </tr>
                            ) : (
                              filteredAdmins
                                .slice((officesPage - 1) * PAGE_SIZE, officesPage * PAGE_SIZE)
                                .map((admin) => {
                                const sub = getSubscriptionInfo(admin);
                                const quotaLimit = admin.ai_quota_limit ?? 100;
                                const usage = admin.ai_usage_count || 0;
                                const usagePercent = quotaLimit === -1 ? 0 : Math.min(100, Math.round((usage / quotaLimit) * 100));

                                return (
                                  <tr key={admin.id} className="hover:bg-[#f8f9ff] transition-colors">
                                    <td className="p-3.5">
                                      <div className="font-bold text-sm text-[#0b1c30]">
                                        {admin.office_name || 'مكتب غير مسمى'}
                                      </div>
                                      <div className="text-xs text-[#757682] mt-0.5">
                                        {admin.display_name || admin.username}
                                      </div>
                                      {admin.commercial_registration_number && (
                                        <div className="text-[10px] text-[#757682] font-mono mt-0.5">
                                          س.ت: {admin.commercial_registration_number}
                                        </div>
                                      )}
                                      {admin.office_address && (
                                        <div className="text-[10px] text-[#757682] truncate max-w-[200px]" title={admin.office_address}>
                                          📍 {admin.office_address}
                                        </div>
                                      )}
                                      {(admin.billing_contact_name || admin.billing_contact_email) && (
                                        <div className="text-[10px] text-[#00236f] mt-0.5 font-semibold">
                                          فوترة: {admin.billing_contact_name || admin.billing_contact_email}
                                        </div>
                                      )}
                                    </td>

                                    <td className="p-3.5">
                                      <span className="font-mono bg-[#eff4ff] text-[#00236f] px-2 py-0.5 rounded font-bold">
                                        {admin.username}
                                      </span>
                                      {admin.email && (
                                        <div className="text-[11px] text-[#757682] mt-1 truncate max-w-[140px]">
                                          {admin.email}
                                        </div>
                                      )}
                                    </td>

                                    <td className="p-3.5">
                                      <div className="flex flex-col gap-1 items-start">
                                        <Badge
                                          variant="outline"
                                          className={`font-bold gap-1 text-[11px] ${
                                            (admin.plan?.slug === 'pro' || admin.plan_tier === 'pro')
                                              ? 'bg-[#eff4ff] text-[#00236f] border-[#dce1ff]'
                                              : 'bg-slate-100 text-[#444651] border-slate-200'
                                          }`}
                                        >
                                          <Crown className="w-3 h-3" />
                                          {admin.plan?.name || (admin.plan_tier === 'pro' ? 'برو الاحترافية' : 'بلس')}
                                        </Badge>
                                        <span className="text-[10px] text-[#757682]">
                                          {admin.billing_cycle === 'annual' ? 'فوترة سنوية' : 'فوترة شهرية'}
                                        </span>
                                      </div>
                                    </td>

                                    <td className="p-3.5">
                                      <div className="space-y-1">
                                        <Badge variant="outline" className={`text-[10px] ${sub.badgeColor}`}>
                                          {sub.statusText}
                                        </Badge>
                                        <div className="text-[10px] text-[#757682] flex items-center gap-1">
                                          <Calendar className="w-3 h-3" />
                                          ينتهي: {formatDateDisplay(admin.subscription_end_date)}
                                        </div>
                                        <div className="flex items-center gap-1 mt-1">
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => handleQuickExtend(admin.id, '1m')}
                                            className="text-[10px] h-6 px-1.5 font-bold hover:bg-emerald-50 text-emerald-700 border-emerald-200"
                                            title="تمديد شهر واحد"
                                          >
                                            +شهر
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => handleQuickExtend(admin.id, '1y')}
                                            className="text-[10px] h-6 px-1.5 font-bold hover:bg-blue-50 text-[#00236f] border-blue-200"
                                            title="تمديد سنة كاملة"
                                          >
                                            +سنة
                                          </Button>
                                        </div>
                                      </div>
                                    </td>

                                    <td className="p-3.5">
                                      <div className="space-y-1 min-w-[130px]">
                                        <div className="flex items-center justify-between text-[11px]">
                                          <span className="font-bold text-[#0b1c30]">{usage}</span>
                                          <span className="text-[#757682]">
                                            من {quotaLimit === -1 ? '∞' : quotaLimit}
                                          </span>
                                        </div>
                                        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                          <div
                                            className={`h-full rounded-full transition-all ${
                                              usagePercent > 90
                                                ? 'bg-rose-500'
                                                : usagePercent > 70
                                                ? 'bg-amber-500'
                                                : 'bg-[#00236f]'
                                            }`}
                                            style={{ width: `${usagePercent}%` }}
                                          />
                                        </div>
                                        <div className="flex items-center justify-between text-[9px] text-[#757682] pt-0.5">
                                          {admin.ai_quota_limit_override !== null && admin.ai_quota_limit_override !== undefined ? (
                                            <Badge variant="outline" className="text-[9px] px-1 py-0 bg-amber-50 text-amber-700 border-amber-200">
                                              مخصص
                                            </Badge>
                                          ) : (
                                            <span>الافتراضي</span>
                                          )}
                                          <button
                                            onClick={() => handleResetAi(admin.id)}
                                            className="hover:text-[#00236f] transition-colors hover:underline cursor-pointer"
                                            title="تصفير الاستهلاك للشهر الحالي"
                                          >
                                            تصفير
                                          </button>
                                        </div>
                                      </div>
                                    </td>

                                    <td className="p-3.5">
                                      <Badge variant="outline" className="font-bold text-[11px] gap-1 bg-[#eff4ff] text-[#00236f] border-[#dce1ff]">
                                        <Users className="w-3 h-3 text-[#00236f]" />
                                        {admin.member_count || 0}
                                      </Badge>
                                    </td>

                                    <td className="p-3.5 text-center">
                                      <div className="flex items-center justify-center gap-1.5">
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          title={admin.status === 'suspended' ? 'تفعيل المكتب' : 'إيقاف مؤقت'}
                                          onClick={() => handleToggleStatus(admin)}
                                          className={`h-7 w-7 p-0 cursor-pointer ${
                                            admin.status === 'suspended'
                                              ? 'text-emerald-600 hover:bg-emerald-50'
                                              : 'text-amber-600 hover:bg-amber-50'
                                          }`}
                                        >
                                          <Zap className="w-3.5 h-3.5" />
                                        </Button>

                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          title="تعديل بيانات المكتب والاشتراك"
                                          onClick={() => openEditModal(admin)}
                                          className="h-7 w-7 p-0 text-[#00236f] hover:bg-[#eff4ff] cursor-pointer"
                                        >
                                          <Edit2 className="w-3.5 h-3.5" />
                                        </Button>

                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          title="حذف حساب المكتب"
                                          onClick={() => handleDeleteAdmin(admin)}
                                          className="h-7 w-7 p-0 text-rose-600 hover:bg-rose-50 cursor-pointer"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </Button>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>

                      <TablePagination
                        currentPage={officesPage}
                        totalPages={Math.ceil(filteredAdmins.length / PAGE_SIZE) || 1}
                        totalItems={filteredAdmins.length}
                        pageSize={PAGE_SIZE}
                        onPageChange={setOfficesPage}
                        itemName="مكتب"
                      />
                    </div>
                  </div>
                )}

                {/* Sub-tab 2: Unlinked Members */}
                {activeTab === 'unlinked' && (
                  <div className="space-y-4">
                    <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-start gap-3 text-xs leading-relaxed text-amber-900">
                      <AlertCircle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
                      <div>
                        <p className="font-bold mb-1">الأعضاء غير المرتبطين بمكتب محاماة</p>
                        <p>
                          المحامون المسجلون هنا تم فصلهم عن إدارة المنصة المستقلة ولا ينتمون لأي مكتب بعد. لن يتمكن هؤلاء الأعضاء من استعراض أي جلسات أو قضايا حتى يتم ربطهم بمدير مكتب معتمد لديه اشتراك فعّال.
                        </p>
                      </div>
                    </div>

                    <div className="bg-white border border-[#e5eeff] rounded-xl overflow-hidden shadow-xs">
                      <div className="overflow-x-auto">
                        <table className="w-full text-right text-xs">
                          <thead className="bg-[#eff4ff] border-b border-[#e5eeff] font-bold text-[#00236f]">
                            <tr>
                              <th className="p-3.5">اسم العضو / المحامي</th>
                              <th className="p-3.5">اسم المستخدم</th>
                              <th className="p-3.5">الهاتف والبريد</th>
                              <th className="p-3.5">تاريخ التسجيل</th>
                              <th className="p-3.5">تعيين إلى مكتب محاماة</th>
                              <th className="p-3.5 text-center">إجراء الربط</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#e5eeff] font-medium">
                            {unlinkedMembers.length === 0 ? (
                              <tr>
                                <td colSpan={6} className="text-center p-8 text-[#757682]">
                                  رائع! لا يوجد أي أعضاء غير مرتبطين بمكاتب حالياً.
                                </td>
                              </tr>
                            ) : (
                              unlinkedMembers
                                .slice((unlinkedPage - 1) * PAGE_SIZE, unlinkedPage * PAGE_SIZE)
                                .map((member) => (
                                <tr key={member.id} className="hover:bg-[#f8f9ff] transition-colors">
                                  <td className="p-3.5 font-bold text-[#0b1c30]">
                                    {member.display_name || member.username}
                                  </td>

                                  <td className="p-3.5 font-mono bg-[#eff4ff] text-[#00236f] px-2 py-0.5 rounded font-bold">
                                    {member.username}
                                  </td>

                                  <td className="p-3.5 text-[#757682]">
                                    {member.phone || member.email || '—'}
                                  </td>

                                  <td className="p-3.5 text-[#757682]">
                                    {formatDateDisplay(member.created_at)}
                                  </td>

                                  <td className="p-3.5">
                                    <select
                                      value={linkingState[member.id] || ''}
                                      onChange={(e) =>
                                        setLinkingState({ ...linkingState, [member.id]: e.target.value })
                                      }
                                      className="w-full max-w-xs text-xs border border-slate-200 rounded-lg bg-white p-1.5 focus:outline-none focus:border-[#00236f]"
                                    >
                                      <option value="">-- اختر مكتب المحاماة --</option>
                                      {admins.map((adm) => (
                                        <option key={adm.id} value={adm.id}>
                                          {adm.office_name || adm.display_name} ({adm.username})
                                        </option>
                                      ))}
                                    </select>
                                  </td>

                                  <td className="p-3.5 text-center">
                                    <Button
                                      size="sm"
                                      onClick={() => handleLinkMember(member.id)}
                                      className="text-xs gap-1.5 font-bold h-8"
                                    >
                                      <Link2 className="w-3.5 h-3.5" />
                                      ربط بالمكتب
                                    </Button>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>

                      <TablePagination
                        currentPage={unlinkedPage}
                        totalPages={Math.ceil(unlinkedMembers.length / PAGE_SIZE) || 1}
                        totalItems={unlinkedMembers.length}
                        pageSize={PAGE_SIZE}
                        onPageChange={setUnlinkedPage}
                        itemName="عضو"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            
            {/* SECTION 3: USERS */}
            {currentSection === 'users' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Header */}
                <div className="bg-white rounded-xl shadow-xs p-5 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border border-[#e5eeff]">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-lg bg-[#dce1ff] flex items-center justify-center text-[#00236f] shadow-xs">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-bold text-[#00236f]">
                        المستخدمون والكوادر القانونية
                      </h1>
                      <p className="text-xs text-[#757682] mt-0.5">
                        عرض شامل لجميع المستخدمين، المحامين، ومدراء المكاتب في المنظومة مع تفاصيل الصلاحيات والانتماء
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={fetchUsers}
                    disabled={isLoadingUsers}
                    className="gap-2 text-xs border-slate-200 bg-slate-100 hover:bg-slate-200 text-[#0b1c30] rounded-xl font-semibold cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingUsers ? 'animate-spin' : ''}`} />
                    تحديث القائمة
                  </Button>
                </div>

                {/* 4 Mini Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-[#e5eeff] p-4 rounded-xl flex items-center justify-between shadow-xs">
                    <div>
                      <p className="text-xs text-[#757682] font-medium mb-1">إجمالي المستخدمين</p>
                      <p className="text-2xl font-bold text-[#0b1c30]">{usersList.length}</p>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-[#dce1ff] text-[#00236f] flex items-center justify-center">
                      <Users className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="bg-white border border-[#e5eeff] p-4 rounded-xl flex items-center justify-between shadow-xs">
                    <div>
                      <p className="text-xs text-[#757682] font-medium mb-1">مدراء المكاتب</p>
                      <p className="text-2xl font-bold text-[#00236f]">
                        {usersList.filter((u) => u.role === 'admin').length}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-[#dce9ff] text-[#00236f] flex items-center justify-center">
                      <Building2 className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="bg-white border border-[#e5eeff] p-4 rounded-xl flex items-center justify-between shadow-xs">
                    <div>
                      <p className="text-xs text-[#757682] font-medium mb-1">المحامون والأعضاء</p>
                      <p className="text-2xl font-bold text-[#c49a45]">
                        {usersList.filter((u) => u.role === 'staff').length}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-[#fff8eb] text-[#c49a45] flex items-center justify-center">
                      <UserCheck className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="bg-white border border-[#e5eeff] p-4 rounded-xl flex items-center justify-between shadow-xs">
                    <div>
                      <p className="text-xs text-[#757682] font-medium mb-1">الحسابات النشطة</p>
                      <p className="text-2xl font-bold text-emerald-600">
                        {usersList.filter((u) => u.status === 'active').length}
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                {/* Filter Bar */}
                <div className="bg-white border border-[#e5eeff] p-4 rounded-xl shadow-xs space-y-3">
                  <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-[#757682] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        value={usersSearchQuery}
                        onChange={(e) => setUsersSearchQuery(e.target.value)}
                        placeholder="ابحث بالاسم، اسم المستخدم، البريد، الهاتف، أو اسم المكتب..."
                        className="pr-10 h-10 text-xs border-slate-200 rounded-lg bg-white focus:border-[#00236f]"
                      />
                    </div>

                    {/* Role Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                      <span className="text-xs font-bold text-[#757682] ml-1 shrink-0">الدور:</span>
                      {(['all', 'admin', 'staff'] as const).map((r) => (
                        <button
                          key={r}
                          onClick={() => setUsersRoleFilter(r)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            usersRoleFilter === r
                              ? 'bg-[#00236f] text-white shadow-xs'
                              : 'bg-slate-100 text-[#444651] hover:bg-slate-200'
                          }`}
                        >
                          {r === 'all' ? 'الكل' : r === 'admin' ? 'مدراء المكاتب' : 'المحامون والأعضاء'}
                        </button>
                      ))}
                    </div>

                    {/* Status Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                      <span className="text-xs font-bold text-[#757682] ml-1 shrink-0">الحالة:</span>
                      {(['all', 'active', 'suspended'] as const).map((s) => (
                        <button
                          key={s}
                          onClick={() => setUsersStatusFilter(s)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            usersStatusFilter === s
                              ? 'bg-[#00236f] text-white shadow-xs'
                              : 'bg-slate-100 text-[#444651] hover:bg-slate-200'
                          }`}
                        >
                          {s === 'all' ? 'الكل' : s === 'active' ? 'نشط' : 'موقوف'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Users Table */}
                <div className="bg-white border border-[#e5eeff] rounded-xl overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-[#eff4ff] border-b border-[#e5eeff] font-bold text-[#00236f]">
                        <tr>
                          <th className="p-3.5">المستخدم</th>
                          <th className="p-3.5">مكتب المحاماة التابع له</th>
                          <th className="p-3.5">الدور والصلاحية</th>
                          <th className="p-3.5">بيانات الاتصال</th>
                          <th className="p-3.5">حالة الحساب</th>
                          <th className="p-3.5">تاريخ التسجيل</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e5eeff] text-[#0b1c30] font-medium">
                        {isLoadingUsers ? (
                          <tr>
                            <td colSpan={6} className="text-center p-8 text-[#64748B]">
                              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2" />
                              جارٍ تحميل قائمة المستخدمين...
                            </td>
                          </tr>
                        ) : usersList.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="text-center p-8 text-[#64748B]">
                              لا يوجد مستخدمون مسجلون حالياً.
                            </td>
                          </tr>
                        ) : (() => {
                          const filteredUsersList = usersList.filter((u) => {
                            if (usersRoleFilter !== 'all' && u.role !== usersRoleFilter) return false;
                            if (usersStatusFilter !== 'all' && u.status !== usersStatusFilter) return false;
                            if (usersSearchQuery.trim()) {
                              const q = usersSearchQuery.toLowerCase();
                              const matchName = (u.display_name || '').toLowerCase().includes(q);
                              const matchUser = u.username.toLowerCase().includes(q);
                              const matchEmail = (u.email || '').toLowerCase().includes(q);
                              const matchPhone = (u.phone || '').toLowerCase().includes(q);
                              const matchOffice = (u.office_name || '').toLowerCase().includes(q);
                              if (!matchName && !matchUser && !matchEmail && !matchPhone && !matchOffice) return false;
                            }
                            return true;
                          });

                          if (filteredUsersList.length === 0) {
                            return (
                              <tr>
                                <td colSpan={6} className="text-center p-8 text-[#64748B]">
                                  لا يوجد مستخدمون يطابقون شروط البحث المحددة.
                                </td>
                              </tr>
                            );
                          }

                          return filteredUsersList
                            .slice((usersPage - 1) * PAGE_SIZE, usersPage * PAGE_SIZE)
                            .map((u) => (
                              <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                                <td className="p-3.5">
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-slate-100 border border-[#D6E0EC] flex items-center justify-center font-bold text-xs text-[#0B2A4A]">
                                      {(u.display_name || u.username)[0].toUpperCase()}
                                    </div>
                                    <div>
                                      <p className="font-bold text-sm text-[#10233F]">{u.display_name || u.username}</p>
                                      <p className="text-[11px] font-mono text-[#64748B]">@{u.username}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="p-3.5">
                                  <span className="font-semibold text-[#10233F]">{u.office_name || '—'}</span>
                                </td>
                                <td className="p-3.5">
                                  <Badge
                                    variant="outline"
                                    className={`text-[11px] font-bold ${
                                      u.role === 'admin'
                                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                                        : u.role === 'super_admin'
                                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                                        : 'bg-amber-50 text-amber-700 border-amber-200'
                                    }`}
                                  >
                                    {u.role === 'admin' ? 'مدير مكتب' : u.role === 'super_admin' ? 'مشرف عام' : 'محامي / عضو'}
                                  </Badge>
                                </td>
                                <td className="p-3.5">
                                  <div className="space-y-0.5 text-[11px] text-[#64748B]">
                                    {u.email && (
                                      <div className="flex items-center gap-1.5">
                                        <Mail className="w-3 h-3 shrink-0" />
                                        <span>{u.email}</span>
                                      </div>
                                    )}
                                    {u.phone && (
                                      <div className="flex items-center gap-1.5">
                                        <Phone className="w-3 h-3 shrink-0" />
                                        <span dir="ltr">{u.phone}</span>
                                      </div>
                                    )}
                                    {!u.email && !u.phone && <span>—</span>}
                                  </div>
                                </td>
                                <td className="p-3.5">
                                  <Badge
                                    variant="outline"
                                    className={`text-[10px] ${
                                      u.status === 'active'
                                        ? 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30'
                                        : 'bg-rose-500/15 text-rose-700 border-rose-500/30'
                                    }`}
                                  >
                                    {u.status === 'active' ? 'نشط' : 'موقوف'}
                                  </Badge>
                                </td>
                                <td className="p-3.5 text-[#64748B]">
                                  {formatDateDisplay(u.created_at)}
                                </td>
                              </tr>
                            ));
                        })()}
                      </tbody>
                    </table>
                  </div>

                  {(() => {
                    const filteredCount = usersList.filter((u) => {
                      if (usersRoleFilter !== 'all' && u.role !== usersRoleFilter) return false;
                      if (usersStatusFilter !== 'all' && u.status !== usersStatusFilter) return false;
                      if (usersSearchQuery.trim()) {
                        const q = usersSearchQuery.toLowerCase();
                        const matchName = (u.display_name || '').toLowerCase().includes(q);
                        const matchUser = u.username.toLowerCase().includes(q);
                        const matchEmail = (u.email || '').toLowerCase().includes(q);
                        const matchPhone = (u.phone || '').toLowerCase().includes(q);
                        const matchOffice = (u.office_name || '').toLowerCase().includes(q);
                        if (!matchName && !matchUser && !matchEmail && !matchPhone && !matchOffice) return false;
                      }
                      return true;
                    }).length;

                    return (
                      <TablePagination
                        currentPage={usersPage}
                        totalPages={Math.ceil(filteredCount / PAGE_SIZE) || 1}
                        totalItems={filteredCount}
                        pageSize={PAGE_SIZE}
                        onPageChange={setUsersPage}
                        itemName="مستخدم"
                      />
                    );
                  })()}
                </div>
              </div>
            )}

            {/* SECTION 4: SUBSCRIPTIONS & PLANS */}
            {currentSection === 'subscriptions' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Header */}
                <div className="bg-white rounded-xl shadow-xs p-5 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border border-[#e5eeff]">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-lg bg-[#dce1ff] flex items-center justify-center text-[#00236f] shadow-xs">
                      <Crown className="w-5 h-5" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-bold text-[#00236f]">
                        إدارة الاشتراكات والباقات
                      </h1>
                      <p className="text-xs text-[#757682] mt-0.5">
                        إنشاء وإدارة باقات الاشتراك والتجديدات والمزايا المخصصة لمكاتب المحاماة
                      </p>
                    </div>
                  </div>

                  <Button
                    onClick={() => {
                      resetPlanForm();
                      setIsAddPlanModalOpen(true);
                    }}
                    className="gap-2 text-xs font-bold bg-[#00236f] hover:bg-[#15388c] text-white rounded-xl shadow-xs border-0 cursor-pointer h-10 px-4"
                  >
                    <Plus className="w-4 h-4" />
                    + إضافة باقة جديدة
                  </Button>
                </div>

                {/* Extracted Plans & Subscriptions Body */}
                <div className="space-y-6">
                    {/* 4 Stat Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="bg-white border border-[#e5eeff] p-4 rounded-xl flex items-center justify-between shadow-xs">
                        <div>
                          <p className="text-xs text-[#757682] font-medium mb-1">إجمالي الاشتراكات</p>
                          <p className="text-2xl sm:text-3xl font-bold text-[#0b1c30]">{admins.length}</p>
                        </div>
                        <div className="w-10 h-10 rounded-lg bg-[#dce1ff] text-[#00236f] flex items-center justify-center shrink-0">
                          <Users className="w-5 h-5" />
                        </div>
                      </div>

                      <div className="bg-white border border-[#e5eeff] p-4 rounded-xl flex items-center justify-between shadow-xs">
                        <div>
                          <p className="text-xs text-[#757682] font-medium mb-1">الاشتراكات النشطة</p>
                          <p className="text-2xl sm:text-3xl font-bold text-emerald-600">
                            {admins.filter((a) => a.status !== 'suspended' && !getSubscriptionInfo(a).isExpired).length}
                          </p>
                        </div>
                        <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                      </div>

                      <div className="bg-white border border-[#e5eeff] p-4 rounded-xl flex items-center justify-between shadow-xs">
                        <div>
                          <p className="text-xs text-[#757682] font-medium mb-1">الاشتراكات المنتهية قريباً</p>
                          <p className="text-2xl sm:text-3xl font-bold text-amber-600">
                            {admins.filter((a) => getSubscriptionInfo(a).isExpiringSoon).length}
                          </p>
                        </div>
                        <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                          <Clock className="w-5 h-5" />
                        </div>
                      </div>

                      <div className="bg-white border border-[#e5eeff] p-4 rounded-xl flex items-center justify-between shadow-xs">
                        <div>
                          <p className="text-xs text-[#757682] font-medium mb-1">إيرادات الاشتراكات</p>
                          <div className="flex items-baseline gap-2">
                            <p className="text-2xl sm:text-3xl font-bold text-[#00236f]">
                              {admins.reduce((acc, a) => acc + (a.plan?.price ? Number(a.plan.price) : 59), 0)} $
                            </p>
                            <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded">↑ %32+</span>
                          </div>
                        </div>
                        <div className="w-10 h-10 rounded-lg bg-[#dce9ff] text-[#00236f] flex items-center justify-center shrink-0">
                          <CreditCard className="w-5 h-5" />
                        </div>
                      </div>
                    </div>

                    {/* Middle Section: Flexible Plans Showcase Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-stretch">
                      {/* Left Banner: Marketing illustration card */}
                      <div className="bg-white text-[#0b1c30] p-6 rounded-xl border border-[#e5eeff] flex flex-col justify-between shadow-xs">
                        <div>
                          <div className="w-12 h-12 rounded-xl bg-[#eff4ff] border border-[#dce1ff] flex items-center justify-center mb-4 text-[#00236f]">
                            <Sparkles className="w-6 h-6 text-[#00236f]" />
                          </div>
                          <h4 className="text-base font-bold text-[#00236f] mb-2 leading-tight">
                            إدارة مرنة للاشتراكات
                          </h4>
                          <p className="text-xs text-[#757682] leading-relaxed">
                            أنشئ باقاتك وحدد المزايا والفترة السعرية وحصص الذكاء الاصطناعي بكل سهولة.
                          </p>
                        </div>

                        <Button
                          onClick={() => {
                            resetPlanForm();
                            setIsAddPlanModalOpen(true);
                          }}
                          className="w-full mt-6 bg-[#00236f] hover:bg-[#15388c] text-white font-bold text-xs rounded-xl shadow-xs border-0 cursor-pointer h-10"
                        >
                          <Plus className="w-4 h-4" />
                          إضافة باقة جديدة
                        </Button>
                      </div>

                      {/* 3 Visual Plan Cards */}
                      {plans.map((p) => {
                        const isPopular = p.slug === 'pro' || p.slug.includes('plus');
                        return (
                          <div
                            key={p.id}
                            className={`bg-white rounded-xl p-5 flex flex-col justify-between transition-all duration-200 shadow-xs relative ${
                              isPopular
                                ? 'border-2 border-[#00236f] ring-4 ring-[#00236f]/10'
                                : 'border border-[#e5eeff]'
                            }`}
                          >
                            {isPopular && (
                              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#00236f] text-white text-[10px] font-bold shadow-xs">
                                الأكثر شيوعاً
                              </div>
                            )}

                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <h4 className="text-base font-bold text-[#00236f]">{p.name}</h4>
                                <Badge variant="outline" className="font-mono text-[10px] bg-slate-50 border-slate-200 text-[#757682]">
                                  {p.slug}
                                </Badge>
                              </div>

                              <p className="text-[11px] text-[#757682] mb-3">
                                {p.slug === 'pro' ? 'للمكاتب المتوسطة والمتقدمة' : p.slug === 'enterprise' ? 'للشركات والمكاتب الكبيرة' : 'مناسبة للمكاتب الصغيرة'}
                              </p>

                              <div className="mb-4 pb-3 border-b border-[#e5eeff]">
                                <span className="text-2xl font-bold text-[#0b1c30]">{p.price || (p.slug === 'pro' ? '59' : '29')} $</span>
                                <span className="text-xs text-[#757682] mr-1">/ شهرياً</span>
                              </div>

                              <ul className="space-y-2 text-xs text-[#0b1c30]">
                                <li className="flex items-center gap-2">
                                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                                  <span>{p.ai_quota_limit} تحليل ذكاء اصطناعي</span>
                                </li>
                                <li className="flex items-center gap-2">
                                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                                  <span>حتى {p.features?.max_members || 10} محامين وأعضاء</span>
                                </li>
                                {p.features?.google_sheets_export && (
                                  <li className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <span>تصدير مباشر لـ Google Sheets</span>
                                  </li>
                                )}
                                {p.features?.whatsapp_reminders && (
                                  <li className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <span>تذكيرات ورسائل واتساب</span>
                                  </li>
                                )}
                                {p.features?.ai_assistant && (
                                  <li className="flex items-center gap-2">
                                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                                    <span>المساعد القانوني الذكي</span>
                                  </li>
                                )}
                              </ul>
                            </div>

                            <Button
                              variant="outline"
                              onClick={() => openEditPlanModal(p)}
                              className="w-full mt-5 border-slate-200 bg-slate-50 hover:bg-[#eff4ff] hover:text-[#00236f] hover:border-[#00236f] font-bold text-xs rounded-xl h-9"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              تعديل الباقة
                            </Button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Plans Table */}
                    <div className="bg-white border border-[#e5eeff] rounded-xl overflow-hidden shadow-xs">
                      <div className="overflow-x-auto">
                        <table className="w-full text-right text-xs">
                          <thead className="bg-[#eff4ff] border-b border-[#e5eeff] font-bold text-[#00236f]">
                            <tr>
                              <th className="p-3.5">اسم الباقة</th>
                              <th className="p-3.5">المعرف (Slug)</th>
                              <th className="p-3.5">السعر المعروض</th>
                              <th className="p-3.5">حصة الـ AI الافتراضية</th>
                              <th className="p-3.5">الميزات المفعلة</th>
                              <th className="p-3.5 text-center">المكاتب المشتركة</th>
                              <th className="p-3.5 text-center">الإجراءات</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#e5eeff] font-medium text-[#0b1c30]">
                            {isLoadingPlans ? (
                              <tr>
                                <td colSpan={7} className="text-center p-8 text-muted-foreground">
                                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2" />
                                  جارٍ تحميل باقات الاشتراك...
                                </td>
                              </tr>
                            ) : plans.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="text-center p-8 text-muted-foreground">
                                  لا توجد باقات حالياً. اضغط "إضافة باقة جديدة" للبدء.
                                </td>
                              </tr>
                            ) : (
                              plans.map((plan) => {
                                const officeCount = plan.office_count ?? 0;
                                const isInUse = officeCount > 0;

                                return (
                                  <tr key={plan.id} className="hover:bg-muted/30 transition-colors">
                                    <td className="p-3.5 font-bold text-foreground text-sm">
                                      {plan.name}
                                    </td>
                                    <td className="p-3.5 font-mono bg-muted px-2 py-0.5 rounded text-xs">
                                      {plan.slug}
                                    </td>
                                    <td className="p-3.5 text-muted-foreground">
                                      {plan.price ? `${plan.price} ر.س` : 'مخصص / مجاني'}
                                    </td>
                                    <td className="p-3.5">
                                      <Badge variant="outline" className="font-bold gap-1 bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30">
                                        <Bot className="w-3 h-3" />
                                        {plan.ai_quota_limit} تحليل / شهر
                                      </Badge>
                                    </td>
                                    <td className="p-3.5">
                                      <div className="flex flex-wrap gap-1 max-w-sm">
                                        {plan.features?.google_sheets_export && (
                                          <Badge variant="outline" className="text-[10px] gap-1 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30">
                                            <Check className="w-2.5 h-2.5" /> تصدير Sheets
                                          </Badge>
                                        )}
                                        {plan.features?.whatsapp_reminders && (
                                          <Badge variant="outline" className="text-[10px] gap-1 bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/30">
                                            <Check className="w-2.5 h-2.5" /> تذكيرات واتساب
                                          </Badge>
                                        )}
                                        {plan.features?.ai_assistant && (
                                          <Badge variant="outline" className="text-[10px] gap-1 bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30">
                                            <Sparkles className="w-2.5 h-2.5" /> مساعد ذكي
                                          </Badge>
                                        )}
                                        {plan.features?.custom_branding && (
                                          <Badge variant="outline" className="text-[10px] gap-1 bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30">
                                            <Crown className="w-2.5 h-2.5" /> تخصيص الهوية
                                          </Badge>
                                        )}
                                        {plan.features?.max_members !== undefined && (
                                          <Badge variant="outline" className="text-[10px] gap-1 bg-muted text-muted-foreground border-border">
                                            <Users className="w-2.5 h-2.5" /> حتى {plan.features.max_members} محامين
                                          </Badge>
                                        )}
                                      </div>
                                    </td>
                                    <td className="p-3.5 text-center">
                                      <Badge variant="outline" className="font-bold gap-1">
                                        <Building2 className="w-3 h-3 text-muted-foreground" />
                                        {officeCount} {officeCount === 1 ? 'مكتب' : 'مكاتب'}
                                      </Badge>
                                    </td>
                                    <td className="p-3.5 text-center">
                                      <div className="flex items-center justify-center gap-1.5">
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          title="تعديل الباقة"
                                          onClick={() => openEditPlanModal(plan)}
                                          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                                        >
                                          <Edit2 className="w-3.5 h-3.5" />
                                        </Button>

                                        <div className="relative group inline-block">
                                          <Button
                                            variant="ghost"
                                            size="sm"
                                            disabled={isInUse}
                                            onClick={() => handleDeletePlan(plan)}
                                            className={`h-7 w-7 p-0 ${
                                              isInUse
                                                ? 'opacity-40 cursor-not-allowed text-muted-foreground'
                                                : 'text-muted-foreground hover:text-destructive'
                                            }`}
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </Button>
                                          {isInUse && (
                                            <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 hidden group-hover:block z-10 w-44 p-1.5 bg-popover border border-border text-[10px] text-popover-foreground text-center rounded shadow-md pointer-events-none">
                                              لا يمكن حذف الباقة لأن هناك {officeCount} مكتب مشترك بها حالياً.
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
              </div>
            )}

            {/* SECTION 5: PAYMENTS & INVOICES */}
            {currentSection === 'payments' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Header */}
                <div className="bg-white rounded-xl shadow-xs p-5 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border border-[#e5eeff]">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-lg bg-[#dce1ff] flex items-center justify-center text-[#00236f] shadow-xs">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-bold text-[#00236f]">
                        المدفوعات والفواتير المالية
                      </h1>
                      <p className="text-xs text-[#757682] mt-0.5">
                        سجل العمليات المالية والاشتراكات لجميع مكاتب المحاماة مع إمكانية توثيق الدفعات يدوياً
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fetchPayments()}
                      disabled={isLoadingPayments}
                      className="gap-2 text-xs border-slate-200 bg-slate-100 hover:bg-slate-200 text-[#0b1c30] rounded-xl font-semibold cursor-pointer h-10"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingPayments ? 'animate-spin' : ''}`} />
                      تحديث
                    </Button>

                    <Button
                      size="sm"
                      onClick={() => {
                        setPaymentFormData({
                          office_id: admins[0]?.id || '',
                          amount: '',
                          currency: 'SAR',
                          payment_date: new Date().toISOString().split('T')[0],
                          method: 'bank_transfer',
                          status: 'paid',
                          notes: '',
                        });
                        setIsAddPaymentModalOpen(true);
                      }}
                      className="gap-2 text-xs font-bold bg-[#00236f] hover:bg-[#15388c] text-white rounded-xl shadow-xs border-0 cursor-pointer h-10 px-4"
                    >
                      <Plus className="w-4 h-4" />
                      + تسجيل دفعة جديدة
                    </Button>
                  </div>
                </div>

                {/* 3 KPI Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white border border-[#e5eeff] p-4 rounded-xl flex items-center justify-between shadow-xs">
                    <div>
                      <p className="text-xs text-[#757682] font-medium mb-1">إجمالي المدفوعات المحصلة</p>
                      <p className="text-2xl sm:text-3xl font-bold text-emerald-600">
                        {paymentsList.filter((p) => p.status === 'paid').reduce((s, p) => s + Number(p.amount), 0).toLocaleString()} ر.س
                      </p>
                      <p className="text-[11px] text-[#757682] mt-1">
                        {paymentsList.filter((p) => p.status === 'paid').length} عملية سداد مؤكدة
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <DollarSign className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="bg-white border border-[#e5eeff] p-4 rounded-xl flex items-center justify-between shadow-xs">
                    <div>
                      <p className="text-xs text-[#757682] font-medium mb-1">دفعات قيد الانتظار</p>
                      <p className="text-2xl sm:text-3xl font-bold text-amber-600">
                        {paymentsList.filter((p) => p.status === 'pending').reduce((s, p) => s + Number(p.amount), 0).toLocaleString()} ر.س
                      </p>
                      <p className="text-[11px] text-[#757682] mt-1">
                        {paymentsList.filter((p) => p.status === 'pending').length} دفعة معلقة
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="bg-white border border-[#e5eeff] p-4 rounded-xl flex items-center justify-between shadow-xs">
                    <div>
                      <p className="text-xs text-[#757682] font-medium mb-1">دفعات متأخرة</p>
                      <p className="text-2xl sm:text-3xl font-bold text-rose-600">
                        {paymentsList.filter((p) => p.status === 'overdue').reduce((s, p) => s + Number(p.amount), 0).toLocaleString()} ر.س
                      </p>
                      <p className="text-[11px] text-[#757682] mt-1">
                        {paymentsList.filter((p) => p.status === 'overdue').length} فاتورة متأخرة
                      </p>
                    </div>
                    <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                {/* Filter & Search Bar */}
                <div className="bg-white border border-[#e5eeff] p-4 rounded-xl shadow-xs space-y-3">
                  <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-[#757682] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <Input
                        value={paymentSearchQuery}
                        onChange={(e) => setPaymentSearchQuery(e.target.value)}
                        placeholder="ابحث باسم المكتب، الملاحظات، أو المبلغ..."
                        className="pr-10 h-10 text-xs border-slate-200 rounded-lg bg-white focus:border-[#00236f]"
                      />
                    </div>

                    {/* Office Filter Dropdown */}
                    <div className="w-full md:w-56">
                      <select
                        value={paymentOfficeFilter}
                        onChange={(e) => {
                          setPaymentOfficeFilter(e.target.value);
                          fetchPayments(e.target.value, paymentStatusFilter);
                        }}
                        className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-[#0b1c30] focus:border-[#00236f]"
                      >
                        <option value="all">جميع المكاتب</option>
                        {admins.map((adm) => (
                          <option key={adm.id} value={adm.id}>
                            {adm.office_name || adm.username}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Status Filter Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                      {(['all', 'paid', 'pending', 'overdue'] as const).map((st) => (
                        <button
                          key={st}
                          onClick={() => {
                            setPaymentStatusFilter(st);
                            fetchPayments(paymentOfficeFilter, st);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            paymentStatusFilter === st
                              ? 'bg-[#00236f] text-white shadow-xs'
                              : 'bg-slate-100 text-[#444651] hover:bg-slate-200'
                          }`}
                        >
                          {st === 'all' ? 'الكل' : st === 'paid' ? 'مدفوع' : st === 'pending' ? 'قيد الانتظار' : 'متأخر'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Payments Table */}
                <div className="bg-white border border-[#e5eeff] rounded-xl overflow-hidden shadow-xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-[#eff4ff] border-b border-[#e5eeff] font-bold text-[#00236f]">
                        <tr>
                          <th className="p-3.5">#</th>
                          <th className="p-3.5">المكتب المشترك</th>
                          <th className="p-3.5">المبلغ</th>
                          <th className="p-3.5">تاريخ السداد</th>
                          <th className="p-3.5">طريقة الدفع</th>
                          <th className="p-3.5">الحالة</th>
                          <th className="p-3.5">ملاحظات</th>
                          <th className="p-3.5 text-center">الإجراءات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e5eeff] text-[#0b1c30] font-medium">
                        {isLoadingPayments ? (
                          <tr>
                            <td colSpan={8} className="text-center p-8 text-[#64748B]">
                              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2" />
                              جارٍ تحميل سجل المدفوعات...
                            </td>
                          </tr>
                        ) : paymentsList.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="text-center p-8 text-[#64748B]">
                              لا توجد سجلات مدفوعات مسجلة حالياً. اضغط "+ تسجيل دفعة جديدة" لإضافة معاملة.
                            </td>
                          </tr>
                        ) : (() => {
                          const filteredPaymentsList = paymentsList.filter((p) => {
                            if (paymentStatusFilter !== 'all' && p.status !== paymentStatusFilter) return false;
                            if (paymentOfficeFilter !== 'all' && p.office_id !== paymentOfficeFilter) return false;
                            if (paymentSearchQuery.trim()) {
                              const q = paymentSearchQuery.toLowerCase();
                              const matchOff = (p.office_name || '').toLowerCase().includes(q);
                              const matchNotes = (p.notes || '').toLowerCase().includes(q);
                              const matchAmt = String(p.amount).includes(q);
                              if (!matchOff && !matchNotes && !matchAmt) return false;
                            }
                            return true;
                          });

                          if (filteredPaymentsList.length === 0) {
                            return (
                              <tr>
                                <td colSpan={8} className="text-center p-8 text-[#64748B]">
                                  لا توجد مدفوعات تطابق معايير الفلترة المحددة.
                                </td>
                              </tr>
                            );
                          }

                          const startIndex = (paymentsPage - 1) * PAGE_SIZE;
                          return filteredPaymentsList
                            .slice(startIndex, startIndex + PAGE_SIZE)
                            .map((p, idx) => {
                              const stBadge = formatPaymentStatusBadge(p.status);
                              return (
                                <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                                  <td className="p-3.5 font-mono text-[#64748B]">{startIndex + idx + 1}</td>
                                  <td className="p-3.5 font-bold text-[#10233F]">{p.office_name || '—'}</td>
                                  <td className="p-3.5 font-bold text-sm text-[#0B2A4A]">
                                    {Number(p.amount).toLocaleString()} {p.currency || 'ر.س'}
                                  </td>
                                  <td className="p-3.5 text-[#64748B]">{formatDateDisplay(p.payment_date)}</td>
                                  <td className="p-3.5">
                                    <Badge variant="outline" className="text-[10px] border-[#D6E0EC] text-[#64748B]">
                                      {formatPaymentMethodLabel(p.method)}
                                    </Badge>
                                  </td>
                                  <td className="p-3.5">
                                    <Badge variant="outline" className={`text-[10px] ${stBadge.className}`}>
                                      {stBadge.label}
                                    </Badge>
                                  </td>
                                  <td className="p-3.5 text-[#64748B] max-w-xs truncate" title={p.notes || ''}>
                                    {p.notes || '—'}
                                  </td>
                                  <td className="p-3.5 text-center">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => {
                                        setSelectedPayment(p);
                                        setEditPaymentStatus(p.status);
                                        setEditPaymentNotes(p.notes || '');
                                        setIsEditPaymentModalOpen(true);
                                      }}
                                      className="text-xs h-7 px-2.5 font-bold border-[#D6E0EC] hover:bg-slate-100 cursor-pointer"
                                    >
                                      <Edit2 className="w-3 h-3 ml-1" />
                                      تعديل الحالة
                                    </Button>
                                  </td>
                                </tr>
                              );
                            });
                        })()}
                      </tbody>
                    </table>
                  </div>

                  {(() => {
                    const filteredCount = paymentsList.filter((p) => {
                      if (paymentStatusFilter !== 'all' && p.status !== paymentStatusFilter) return false;
                      if (paymentOfficeFilter !== 'all' && p.office_id !== paymentOfficeFilter) return false;
                      if (paymentSearchQuery.trim()) {
                        const q = paymentSearchQuery.toLowerCase();
                        const matchOff = (p.office_name || '').toLowerCase().includes(q);
                        const matchNotes = (p.notes || '').toLowerCase().includes(q);
                        const matchAmt = String(p.amount).includes(q);
                        if (!matchOff && !matchNotes && !matchAmt) return false;
                      }
                      return true;
                    }).length;

                    return (
                      <TablePagination
                        currentPage={paymentsPage}
                        totalPages={Math.ceil(filteredCount / PAGE_SIZE) || 1}
                        totalItems={filteredCount}
                        pageSize={PAGE_SIZE}
                        onPageChange={setPaymentsPage}
                        itemName="معاملة دفع"
                      />
                    );
                  })()}
                </div>
              </div>
            )}

            {/* SECTION: MESSAGES & BROADCASTS FOR LAW FIRMS */}
            {currentSection === 'messages' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Header */}
                <div className="bg-white rounded-xl shadow-xs p-5 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border border-[#e5eeff]">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-lg bg-[#dce1ff] flex items-center justify-center text-[#00236f] shadow-xs shrink-0">
                      <MessageSquareText className="w-5 h-5 text-[#00236f]" />
                    </div>
                    <div>
                      <h1 className="text-xl font-bold text-[#0b1c30]">
                        نظام التحكم بالرسائل والإشعارات للمكاتب (Offices Messaging & Broadcast)
                      </h1>
                      <p className="text-xs text-[#757682] mt-0.5">
                        إرسال الإشعارات المركزية ورسائل واتساب المباشرة للمكاتب، إدارة قوالب الترحيب والتجديد والاشتراكات، ومتابعة سجل التوصيل
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        fetchMessageTemplates();
                        fetchMessagesHistory();
                        fetchAdmins();
                      }}
                      className="text-xs h-10 px-3.5 font-bold border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl cursor-pointer gap-2"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingTemplates ? 'animate-spin' : ''}`} />
                      تحديث البيانات
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setActiveMessagesTab('dispatch')}
                      className="text-xs h-10 px-4 font-bold bg-[#00236f] hover:bg-[#15388c] text-white rounded-xl shadow-xs cursor-pointer gap-2"
                    >
                      <Send className="w-3.5 h-3.5" />
                      إرسال رسالة جديدة
                    </Button>
                  </div>
                </div>

                {/* KPI Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-xl p-5 border border-[#e5eeff] shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#757682]">إجمالي الرسائل الصادرة</span>
                      <div className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#00236f] flex items-center justify-center">
                        <Send className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="mt-3 text-2xl font-black text-[#0b1c30]">
                      {messagesHistory.length} <span className="text-xs font-medium text-[#757682]">رسالة</span>
                    </div>
                    <div className="mt-1 text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> تم التوصيل بنجاح
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-5 border border-[#e5eeff] shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#757682]">قوالب رسائل المكاتب المجهزة</span>
                      <div className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#00236f] flex items-center justify-center">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="mt-3 text-2xl font-black text-[#0b1c30]">
                      {superAdminTemplates.length}{' '}
                      <span className="text-xs font-medium text-[#757682]">قوالب معتمدة</span>
                    </div>
                    <div className="mt-1 text-[11px] text-[#757682]">
                      ترحيب، تجديد، قرب انتهاء، سداد، وذكاء اصطناعي
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-5 border border-[#e5eeff] shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#757682]">المكاتب المشتركة المستهدفة</span>
                      <div className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#00236f] flex items-center justify-center">
                        <Building2 className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="mt-3 text-2xl font-black text-[#0b1c30]">
                      {admins.length} <span className="text-xs font-medium text-[#757682]">مكتب محاماة</span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      جاهز للاستقبال عبر التطبيق والواتساب
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-5 border border-[#e5eeff] shadow-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#757682]">قنوات الإرسال المعتمدة</span>
                      <div className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#00236f] flex items-center justify-center">
                        <Radio className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="mt-3 text-sm font-bold text-[#0b1c30] flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#eff4ff] text-[#00236f] text-xs">إشعار بالنظام</span>
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-xs">واتساب ويب</span>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      دعم المتغيرات الحية والروابط الفورية
                    </div>
                  </div>
                </div>

                {/* Sub-Tabs Navigation */}
                <div className="flex items-center gap-2 border-b border-[#e5eeff] pb-3 flex-wrap">
                  <button
                    onClick={() => setActiveMessagesTab('dispatch')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                      activeMessagesTab === 'dispatch'
                        ? 'bg-[#00236f] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    إرسال رسالة فورية (Direct Dispatch)
                  </button>

                  <button
                    onClick={() => setActiveMessagesTab('templates')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                      activeMessagesTab === 'templates'
                        ? 'bg-[#00236f] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    قوالب رسائل المكاتب ({superAdminTemplates.length})
                  </button>

                  <button
                    onClick={() => setActiveMessagesTab('green_api')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 border ${
                      activeMessagesTab === 'green_api'
                        ? 'bg-emerald-700 text-white border-emerald-800 shadow-xs'
                        : greenApiSettings.connected
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100 font-bold'
                        : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100 font-bold'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>بوابة Green API (WhatsApp Gateway)</span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        greenApiSettings.connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-500'
                      }`}
                    />
                  </button>

                  <button
                    onClick={() => setActiveMessagesTab('history')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                      activeMessagesTab === 'history'
                        ? 'bg-[#00236f] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <History className="w-3.5 h-3.5" />
                    سجل الرسائل المرسلة ({messagesHistory.length})
                  </button>
                </div>

                {/* TAB 1: DISPATCH / COMPOSE MESSAGE */}
                {activeMessagesTab === 'dispatch' && (
                  <div className="space-y-4">
                    {/* Green API Integration Live Status Banner */}
                    <div
                      className={`p-3.5 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs ${
                        greenApiSettings.connected
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-amber-50 border-amber-200 text-amber-900'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            greenApiSettings.connected ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'
                          }`}
                        >
                          <Smartphone className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-bold flex items-center gap-2">
                            {greenApiSettings.connected ? (
                              <>
                                <span>بوابة Green API متصلة ومقترنة مع هاتف المنصة</span>
                                <span
                                  className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-200 text-emerald-800 font-mono"
                                  dir="ltr"
                                >
                                  {greenApiSettings.whatsappNumber || 'متصل'}
                                </span>
                              </>
                            ) : (
                              <span>بوابة Green API غير مقترنة حالياً — يلزم ربط الحساب لإرسال الواتساب الآلي</span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-600 mt-0.5">
                            {greenApiSettings.connected
                              ? 'سيتم إرسال رسائل الواتساب تلقائياً لكافة مكاتب المحاماة في الخلفية فور الضغط على زر الإرسال.'
                              : 'يمكنك مسح رمز QR Code أو ضبط بيانات الـ Instance ID والـ Token من تبويب بوابة Green API.'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setActiveMessagesTab('green_api')}
                          className="text-xs h-8 px-3 font-bold border-slate-300 hover:bg-white cursor-pointer"
                        >
                          إعدادات بوابة Green API ⚙️
                        </Button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Left: Message Composer Form (7 cols) */}
                    <div className="lg:col-span-7 bg-white rounded-xl border border-[#e5eeff] p-5 sm:p-6 shadow-xs space-y-5">
                      <div className="flex items-center justify-between pb-3 border-b border-[#e5eeff]">
                        <div className="flex items-center gap-2">
                          <Send className="w-4 h-4 text-[#00236f]" />
                          <h2 className="text-sm font-bold text-[#0b1c30]">محرر الإرسال المركزي للمكاتب</h2>
                        </div>
                        <span className="text-[11px] text-slate-500">تجهيز الإشعار وإرساله فورياً</span>
                      </div>

                      <form onSubmit={handleSendMessage} className="space-y-4">
                        {/* 1. Target Audience */}
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-[#0b1c30]">1. تحديد الفئة أو المكتب المستهدف *</label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                            {[
                              { id: 'all', label: `كافة المكاتب (${admins.length})` },
                              { id: 'active', label: `المكاتب النشطة (${admins.filter((a) => a.status !== 'suspended').length})` },
                              { id: 'expiring', label: 'قرب انتهاء الاشتراك (<14 يوم)' },
                              { id: 'expired', label: 'منتهية الصلاحية / معلقة' },
                              { id: 'specific', label: 'مكتب محدد بعينه' },
                            ].map((target) => (
                              <button
                                key={target.id}
                                type="button"
                                onClick={() => setDispatchTarget(target.id as any)}
                                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all text-right cursor-pointer ${
                                  dispatchTarget === target.id
                                    ? 'bg-[#eff4ff] border-[#00236f] text-[#00236f] font-bold shadow-xs'
                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                {target.label}
                              </button>
                            ))}
                          </div>

                          {dispatchTarget === 'specific' && (
                            <div className="pt-2 animate-in fade-in duration-150">
                              <label className="text-[11px] font-bold text-[#0b1c30]">اختر مكتب المحاماة المستهدف *</label>
                              <select
                                required
                                value={dispatchOfficeId}
                                onChange={(e) => {
                                  setDispatchOfficeId(e.target.value);
                                  setPreviewOfficeId(e.target.value);
                                }}
                                className="w-full mt-1 h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium text-[#0b1c30] focus:ring-1 focus:ring-[#00236f] focus:border-[#00236f]"
                              >
                                <option value="">-- اختر مكتب المحاماة --</option>
                                {admins.map((adm) => (
                                  <option key={adm.id} value={adm.id}>
                                    {adm.office_name || adm.username} ({adm.username}) - {adm.phone || 'بدون هاتف'}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>

                        {/* 2. Quick Template Selector */}
                        <div className="space-y-1.5 pt-2 border-t border-[#e5eeff]">
                          <label className="text-xs font-bold text-[#0b1c30]">2. اختيار القالب أو نوع الرسالة</label>
                          <select
                            value={selectedTemplateId}
                            onChange={(e) => {
                              const tId = e.target.value;
                              setSelectedTemplateId(tId);
                              const t = superAdminTemplates.find((item) => item.id === tId);
                              if (t) {
                                setMessageTitle(t.title);
                                setMessageBody(t.body);
                                setDispatchChannels(t.channels);
                              }
                            }}
                            className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium text-[#0b1c30] focus:ring-1 focus:ring-[#00236f] focus:border-[#00236f]"
                          >
                            <option value="">-- رسالة مخصصة حرة (بدون قالب) --</option>
                            {superAdminTemplates.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name} ({t.categoryArabic})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* 3. Title */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-[#0b1c30]">3. عنوان الإشعار / الرسالة *</label>
                          <Input
                            required
                            value={messageTitle}
                            onChange={(e) => setMessageTitle(e.target.value)}
                            placeholder="مثال: تنبيه هام: اقتراب موعد انتهاء الاشتراك السنوي"
                            className="text-xs h-10 border-slate-200 focus:border-[#00236f]"
                          />
                        </div>

                        {/* 4. Body */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-bold text-[#0b1c30]">4. نص الرسالة ومحتواها *</label>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {messageBody.length} حرف | {messageBody.trim() ? messageBody.trim().split(/\s+/).length : 0} كلمة
                            </span>
                          </div>
                          <Textarea
                            required
                            value={messageBody}
                            onChange={(e) => setMessageBody(e.target.value)}
                            placeholder="اكتب نص الرسالة هنا..."
                            className="text-xs min-h-[110px] border-slate-200 focus:border-[#00236f] leading-relaxed"
                          />
                        </div>

                        {/* Clickable Placeholders Bank */}
                        <div className="p-3 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] space-y-2">
                          <span className="text-[11px] font-bold text-[#0b1c30] block">
                            بنك المتغيرات الذكية (اضغط للإدراج في النص):
                          </span>
                          <div className="flex flex-wrap gap-1.5 text-xs">
                            {[
                              { tag: '{{officeName}}', label: 'اسم المكتب' },
                              { tag: '{{adminName}}', label: 'اسم المشرف' },
                              { tag: '{{planName}}', label: 'اسم الباقة' },
                              { tag: '{{expiryDate}}', label: 'تاريخ الانتهاء' },
                              { tag: '{{daysRemaining}}', label: 'الأيام المتبقية' },
                              { tag: '{{amount}}', label: 'المبلغ' },
                              { tag: '{{supportPhone}}', label: 'هاتف الدعم' },
                            ].map((ph) => (
                              <button
                                key={ph.tag}
                                type="button"
                                onClick={() => setMessageBody((prev) => prev + ` ${ph.tag} `)}
                                className="px-2 py-1 rounded-lg bg-white border border-[#dce1ff] text-[#00236f] hover:bg-[#eff4ff] text-[11px] font-mono font-semibold transition-colors cursor-pointer"
                                title={`إدراج ${ph.label}`}
                              >
                                + {ph.tag}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Optional custom fields depending on template */}
                        {selectedTemplateId === 'payment_confirmed' && (
                          <div className="grid grid-cols-2 gap-3 p-3 rounded-xl border border-[#e5eeff] bg-[#f8f9ff]">
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-[#0b1c30]">قيمة الدفعة (amount)</label>
                              <Input
                                value={customAmount}
                                onChange={(e) => setCustomAmount(e.target.value)}
                                className="text-xs h-8 font-mono bg-white border-slate-200"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-[#0b1c30]">العملة</label>
                              <Input value="ر.س" disabled className="text-xs h-8 font-mono bg-slate-100 border-slate-200" />
                            </div>
                          </div>
                        )}

                        {selectedTemplateId === 'system_announcement' && (
                          <div className="p-3 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] space-y-1">
                            <label className="text-[11px] font-bold text-[#0b1c30]">محتوى الإعلان العام (announcementContent)</label>
                            <Input
                              value={customAnnouncement}
                              onChange={(e) => setCustomAnnouncement(e.target.value)}
                              placeholder="مثال: إجراء أعمال صيانة وترقية خوادم المنصة يوم السبت القادم"
                              className="text-xs h-9 bg-white border-slate-200"
                            />
                          </div>
                        )}

                        {/* 5. Delivery Channels */}
                        <div className="space-y-2 pt-2 border-t border-[#e5eeff]">
                          <label className="text-xs font-bold text-[#0b1c30]">5. قنوات التوصيل المعتمدة:</label>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <label className="flex items-center gap-3 p-3 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] cursor-pointer hover:bg-[#eff4ff] transition-colors">
                              <input
                                type="checkbox"
                                checked={dispatchChannels.in_app}
                                onChange={(e) =>
                                  setDispatchChannels({ ...dispatchChannels, in_app: e.target.checked })
                                }
                                className="w-4 h-4 rounded border-slate-300 text-[#00236f] focus:ring-[#00236f] cursor-pointer"
                              />
                              <div>
                                <span className="text-xs font-bold text-[#0b1c30] block">إشعار داخل المنصة (In-App)</span>
                                <span className="text-[10px] text-slate-500">يظهر فوراً في جرس إشعارات لوحة تحكم المكتب</span>
                              </div>
                            </label>

                            <label className="flex items-center gap-3 p-3 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] cursor-pointer hover:bg-[#eff4ff] transition-colors">
                              <input
                                type="checkbox"
                                checked={dispatchChannels.whatsapp}
                                onChange={(e) =>
                                  setDispatchChannels({ ...dispatchChannels, whatsapp: e.target.checked })
                                }
                                className="w-4 h-4 rounded border-slate-300 text-[#00236f] focus:ring-[#00236f] cursor-pointer"
                              />
                              <div>
                                <span className="text-xs font-bold text-[#0b1c30] block">رسالة عبر واتساب (WhatsApp Web)</span>
                                <span className="text-[10px] text-slate-500">توليد رابط مراسلة فوري برقم جوال المكتب</span>
                              </div>
                            </label>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="pt-3 border-t border-[#e5eeff] flex flex-wrap items-center justify-between gap-3">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={handleWhatsAppDirectSend}
                            className="text-xs h-10 px-4 font-bold border-emerald-300 text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-xl cursor-pointer gap-2"
                            title="فتح محادثة واتساب للمكتب المحدد بالنص بعد استبدال المتغيرات"
                          >
                            <Phone className="w-3.5 h-3.5 text-emerald-600" />
                            فتح محادثة واتساب الآن 💬
                          </Button>

                          <Button
                            type="submit"
                            disabled={isSendingMessage}
                            className="text-xs h-10 px-6 font-bold bg-[#00236f] hover:bg-[#15388c] text-white rounded-xl shadow-xs cursor-pointer gap-2"
                          >
                            <Send className="w-4 h-4" />
                            {isSendingMessage ? 'جارٍ البث والإرسال...' : 'إرسال الإشعار للمكاتب المستهدفة الآن 🚀'}
                          </Button>
                        </div>
                      </form>
                    </div>

                    {/* Right: Live Interactive Simulation & Preview (5 cols) */}
                    <div className="lg:col-span-5 space-y-4">
                      {/* In-App Notification Preview */}
                      <div className="bg-white rounded-xl border border-[#e5eeff] p-5 shadow-xs space-y-3">
                        <div className="flex items-center justify-between pb-2 border-b border-[#e5eeff]">
                          <div className="flex items-center gap-2">
                            <BellRing className="w-4 h-4 text-[#00236f]" />
                            <span className="text-xs font-bold text-[#0b1c30]">معاينة حية: إشعار داخل المنصة</span>
                          </div>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                            محاكاة حقيقية
                          </span>
                        </div>

                        <div className="p-3.5 rounded-xl border border-[#dce1ff] bg-[#f8f9ff] space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-[#00236f] text-white flex items-center justify-center shrink-0">
                                <Crown className="w-3.5 h-3.5" />
                              </div>
                              <div>
                                <span className="text-[11px] font-bold text-[#0b1c30] block">
                                  إشعار من الإدارة المركزية
                                </span>
                                <span className="text-[9px] text-slate-500">رَسَند القضائي • المشرف العام</span>
                              </div>
                            </div>
                            <span className="text-[10px] text-slate-400 font-mono">الآن</span>
                          </div>

                          <div className="text-xs font-bold text-[#00236f] pt-1">
                            {messageTitle
                              ? resolvePlaceholders(
                                  messageTitle,
                                  admins.find((a) => a.id === (dispatchOfficeId || previewOfficeId)) || admins[0]
                                )
                              : 'عنوان الإشعار يظهر هنا'}
                          </div>

                          <p className="text-xs text-slate-600 leading-relaxed">
                            {messageBody
                              ? resolvePlaceholders(
                                  messageBody,
                                  admins.find((a) => a.id === (dispatchOfficeId || previewOfficeId)) || admins[0]
                                )
                              : 'نص محتوى الإشعار ورسالة المشرف ستظهر هنا مستبدلة بالبيانات الحقيقية للمكتب...'}
                          </p>
                        </div>
                      </div>

                      {/* WhatsApp Message Preview */}
                      <div className="bg-[#0b141a] rounded-2xl border border-slate-800 p-4 shadow-xl text-white space-y-3 font-sans">
                        {/* WhatsApp Header */}
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-[#00a884] text-white flex items-center justify-center font-bold text-xs">
                              ر
                            </div>
                            <div>
                              <div className="text-xs font-bold flex items-center gap-1.5">
                                منصة رَسَند القضائية
                                <CheckCircle2 className="w-3 h-3 text-[#00a884]" />
                              </div>
                              <span className="text-[10px] text-slate-400">حساب تجاري موثق • واتساب</span>
                            </div>
                          </div>
                          <Phone className="w-4 h-4 text-slate-400" />
                        </div>

                        {/* WhatsApp Message Bubble */}
                        <div className="bg-[#005c4b] text-white p-3.5 rounded-2xl rounded-tr-none text-xs leading-relaxed space-y-1.5 shadow-md">
                          <p className="whitespace-pre-wrap">
                            {messageBody
                              ? resolvePlaceholders(
                                  messageBody,
                                  admins.find((a) => a.id === (dispatchOfficeId || previewOfficeId)) || admins[0]
                                )
                              : 'محتوى الرسالة بتنسيق واتساب المباشر...'}
                          </p>
                          <div className="flex items-center justify-end gap-1 text-[10px] text-slate-300/80 pt-1">
                            <span>12:00 م</span>
                            <CheckCheck className="w-3.5 h-3.5 text-sky-400" />
                          </div>
                        </div>

                        <div className="text-center pt-1 text-[10px] text-slate-400">
                          الرسائل مشفرة تماماً بين الطرفين عبر واتساب
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                )}

                {/* TAB 2: OFFICE MESSAGE TEMPLATES */}
                {activeMessagesTab === 'templates' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-[#e5eeff]">
                      <div>
                        <h3 className="text-sm font-bold text-[#0b1c30]">
                          دليل قوالب رسائل المكاتب المعتمدة ({superAdminTemplates.length} قوالب)
                        </h3>
                        <p className="text-xs text-slate-500">
                          تعديل النصوص الافتراضية، ضبط قنوات الإرسال المسموحة، وإعادة التعيين في أي وقت
                        </p>
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={fetchMessageTemplates}
                        className="text-xs font-bold border-slate-200 text-[#00236f] hover:bg-[#eff4ff]"
                      >
                        <RefreshCw className="w-3.5 h-3.5 ml-1.5" />
                        إعادة تحميل القوالب
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {superAdminTemplates.map((template) => (
                        <div
                          key={template.id}
                          className="bg-white rounded-xl border border-[#e5eeff] p-5 shadow-xs space-y-3.5 flex flex-col justify-between hover:border-[#00236f]/40 transition-colors"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#eff4ff] text-[#00236f] border border-[#dce1ff]">
                                {template.categoryArabic}
                              </span>
                              <div className="flex items-center gap-1.5 text-[10px]">
                                {template.channels.in_app && (
                                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                                    داخل النظام ✓
                                  </span>
                                )}
                                {template.channels.whatsapp && (
                                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-semibold">
                                    واتساب ✓
                                  </span>
                                )}
                              </div>
                            </div>

                            <div>
                              <h4 className="text-sm font-bold text-[#0b1c30]">{template.name}</h4>
                              <p className="text-xs font-semibold text-[#00236f] mt-1">
                                العنوان الافتراضي: {template.title}
                              </p>
                            </div>

                            <div className="p-3 rounded-lg bg-[#f8f9ff] border border-[#e5eeff] text-xs text-slate-600 leading-relaxed font-sans">
                              {template.body}
                            </div>

                            <div className="flex flex-wrap gap-1">
                              {template.placeholders.map((ph) => (
                                <span
                                  key={ph}
                                  className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600"
                                >
                                  {`{{${ph}}}`}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="pt-3 border-t border-[#e5eeff] flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditingTemplate({ ...template });
                                setIsEditTemplateModalOpen(true);
                              }}
                              className="text-xs h-8 px-3 border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold rounded-lg cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3 ml-1" />
                              تعديل القالب
                            </Button>

                            <Button
                              type="button"
                              size="sm"
                              onClick={() => applyTemplateToDispatch(template)}
                              className="text-xs h-8 px-3.5 font-bold bg-[#00236f] hover:bg-[#15388c] text-white rounded-lg shadow-xs cursor-pointer gap-1.5"
                            >
                              <Send className="w-3 h-3" />
                              استخدام للإرسال
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB: GREEN API WHATSAPP GATEWAY */}
                {activeMessagesTab === 'green_api' && (
                  <div className="space-y-6">
                    {/* Isolation Notice Banner */}
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-4 rounded-xl text-xs flex items-start gap-3 shadow-xs">
                      <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-emerald-900">بوابة واتساب مستقلة ومعزولة كلياً للإدارة المركزية</span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-200 text-emerald-900">حساب مخصص للسوبر أدمن</span>
                        </div>
                        <p className="text-emerald-800 leading-relaxed">
                          هذا المثيل وبيانات الاتصال (Instance ID & Token) مخصصة حصرياً للسوبر أدمن لإرسال تنبيهات المكاتب القانونية، رسائل الترحيب، وإشعارات الفوترة وتجديد الاشتراكات. لن يتداخل هذا الحساب أو يؤثر بأي شكل على بوابات Green API الخاصة بالمكاتب لمراسلة موكليهم.
                        </p>
                      </div>
                    </div>

                    {/* Header & Status Card */}
                    <div className="bg-white rounded-xl border border-[#e5eeff] p-5 sm:p-6 shadow-xs space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#e5eeff]">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 flex items-center justify-center shrink-0">
                            <Smartphone className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h2 className="text-base font-bold text-[#0b1c30]">
                                بوابة Green API المركزية (خاصة بالسوبر أدمن ومستقلة عن المكاتب)
                              </h2>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                  greenApiSettings.connected
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                    : 'bg-amber-50 text-amber-800 border-amber-300'
                                }`}
                              >
                                {greenApiSettings.connected ? '🟢 متصل ومقترن (Authorized)' : '🔴 غير مقترن (Not Authorized)'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              ربط خوادم Green API مع هاتف إدارة المنصة لإرسال إشعارات وتنبيهات المكاتب والاشتراكات آلياً
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 flex-wrap">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isTestingGreenApi}
                            onClick={handleTestGreenApi}
                            className="text-xs h-9 px-3.5 font-bold border-[#00236f]/30 text-[#00236f] hover:bg-[#eff4ff] cursor-pointer gap-1.5"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${isTestingGreenApi ? 'animate-spin' : ''}`} />
                            فحص الاتصال الآن ⚡
                          </Button>

                          <Button
                            type="button"
                            size="sm"
                            onClick={handleFetchQr}
                            className="text-xs h-9 px-4 font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl shadow-xs cursor-pointer gap-1.5"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                            مسح رمز QR Code 📷
                          </Button>
                        </div>
                      </div>

                      {/* Live Diagnostic Message Banner if test run */}
                      {greenApiTestResult && (
                        <div
                          className={`p-4 rounded-xl border text-xs space-y-2 transition-all ${
                            greenApiTestResult.connected
                              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                              : 'bg-amber-50/80 border-amber-200 text-amber-900'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 font-bold text-sm">
                              {greenApiTestResult.connected ? (
                                <>
                                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                  <span>اتصال بوابة Green API يعمل بصورة ممتازة ومقترن بالواتساب ✓</span>
                                </>
                              ) : (
                                <>
                                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                                  <span>تنبيه: النسخة غير مقترنة بعد مع حساب الواتساب ✕</span>
                                </>
                              )}
                            </div>
                            {greenApiTestResult.stateInstance && (
                              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-white/70 border border-current">
                                state: {greenApiTestResult.stateInstance}
                              </span>
                            )}
                          </div>
                          <p className="text-xs leading-relaxed">{greenApiTestResult.message}</p>
                          {greenApiTestResult.phone && (
                            <div className="text-[11px] font-mono text-slate-700 pt-1 border-t border-slate-200/60">
                              رقم الهاتف المتصل: {greenApiTestResult.phone}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Main Settings & Test Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      {/* Left Column: Credentials Configuration Form or Connected State (7 cols) */}
                      {greenApiSettings.connected && !isEditingGreenApi ? (
                        <div className="lg:col-span-7 bg-white rounded-xl border border-emerald-200/90 p-6 sm:p-7 shadow-xs space-y-6 relative overflow-hidden">
                          {/* Top decorative gradient bar */}
                          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500" />

                          {/* Header with verified status */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                            <div className="flex items-center gap-3.5">
                              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-500/25">
                                <Smartphone className="w-7 h-7" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="text-base font-extrabold text-[#0b1c30]">
                                    بوابة الواتساب متصلة ومقترنة بنجاح
                                  </h3>
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                    <span>نشط ومقترن ✓</span>
                                  </span>
                                </div>
                                <p className="text-xs text-slate-500 mt-1">
                                  الحساب موثق وجاهز لإرسال كافة رسائل الترحيب وإشعارات المكاتب القانونية وتجديد الاشتراكات فورياً.
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => setIsEditingGreenApi(true)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-[#00236f] bg-slate-100 hover:bg-[#eff4ff] border border-slate-200 transition-all cursor-pointer self-start sm:self-auto shrink-0"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                              <span>تعديل بيانات الربط</span>
                            </button>
                          </div>

                          {/* Connection Details Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                            {/* Phone Number */}
                            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 flex items-center justify-between">
                              <div className="space-y-0.5 min-w-0 pr-2">
                                <span className="text-[11px] font-medium text-slate-500 block">رقم الواتساب المقترن (المرسل)</span>
                                <span className="font-mono font-bold text-slate-900 text-sm dir-ltr inline-block">
                                  {greenApiSettings.whatsappNumber ? `+${greenApiSettings.whatsappNumber.replace(/^\+/, '')}` : '—'}
                                </span>
                              </div>
                              {greenApiSettings.whatsappNumber && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(greenApiSettings.whatsappNumber);
                                    setCopiedPhone(true);
                                    setTimeout(() => setCopiedPhone(false), 2000);
                                  }}
                                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-white transition-all cursor-pointer shrink-0"
                                  title="نسخ الرقم"
                                >
                                  {copiedPhone ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                                </button>
                              )}
                            </div>

                            {/* Instance ID */}
                            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 flex items-center justify-between">
                              <div className="space-y-0.5 min-w-0 pr-2">
                                <span className="text-[11px] font-medium text-slate-500 block">معرّف النسخة (Instance ID)</span>
                                <span className="font-mono font-bold text-slate-900 text-sm dir-ltr inline-block">
                                  {greenApiSettings.instanceId || '—'}
                                </span>
                              </div>
                              {greenApiSettings.instanceId && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(greenApiSettings.instanceId);
                                    setCopiedInstanceId(true);
                                    setTimeout(() => setCopiedInstanceId(false), 2000);
                                  }}
                                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-white transition-all cursor-pointer shrink-0"
                                  title="نسخ معرّف النسخة"
                                >
                                  {copiedInstanceId ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                                </button>
                              )}
                            </div>

                            {/* API Host URL */}
                            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80">
                              <span className="text-[11px] font-medium text-slate-500 block">خادم الخدمة (Host API)</span>
                              <span className="font-mono text-slate-800 text-xs truncate dir-ltr block mt-0.5" title={greenApiSettings.apiUrl}>
                                {greenApiSettings.apiUrl || 'https://api.green-api.com'}
                              </span>
                            </div>

                            {/* Auth Token Status */}
                            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80">
                              <span className="text-[11px] font-medium text-slate-500 block">رمز المصادقة السري (Token)</span>
                              <div className="flex items-center gap-1.5 mt-0.5 text-emerald-700 font-semibold text-xs">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                                <span>محفوظ ومشفّر بتقنية AES-256</span>
                              </div>
                            </div>
                          </div>

                          {/* Action Buttons Row */}
                          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap">
                            <div className="flex items-center gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isTestingGreenApi}
                                onClick={handleTestGreenApi}
                                className="text-xs h-9 px-4 font-bold border-slate-200 hover:bg-slate-50 rounded-xl cursor-pointer gap-1.5"
                              >
                                <RefreshCw className={`w-3.5 h-3.5 ${isTestingGreenApi ? 'animate-spin' : ''}`} />
                                <span>إعادة فحص الاتصال ⚡</span>
                              </Button>

                              <Button
                                type="button"
                                size="sm"
                                onClick={handleFetchQr}
                                className="text-xs h-9 px-3.5 font-bold bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 rounded-xl shadow-2xs cursor-pointer gap-1.5"
                              >
                                <QrCode className="w-3.5 h-3.5 text-slate-600" />
                                <span>عرض رمز QR 📷</span>
                              </Button>
                            </div>

                            <button
                              type="button"
                              onClick={() => setIsEditingGreenApi(true)}
                              className="text-xs font-bold text-[#00236f] hover:underline cursor-pointer"
                            >
                              تغيير معرّف أو رمز الـ Token ◀
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="lg:col-span-7 bg-white rounded-xl border border-[#e5eeff] p-5 sm:p-6 shadow-xs space-y-5">
                          <div className="flex items-center justify-between pb-3 border-b border-[#e5eeff]">
                            <div className="flex items-center gap-2">
                              <Key className="w-4 h-4 text-[#00236f]" />
                              <h3 className="text-sm font-bold text-[#0b1c30]">بيانات اعتماد واقتران مزود Green API</h3>
                            </div>
                            {greenApiSettings.connected && (
                              <button
                                type="button"
                                onClick={() => setIsEditingGreenApi(false)}
                                className="text-xs font-bold text-slate-600 hover:text-slate-900 border border-slate-200 px-3 py-1 rounded-lg hover:bg-slate-50 transition-all cursor-pointer"
                              >
                                إلغاء والعودة للوضع المقترن ✕
                              </button>
                            )}
                          </div>

                          <form onSubmit={handleSaveGreenApi} className="space-y-4 text-xs">
                            {/* Host URL */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-[#0b1c30]">
                                رابط خادم مزود الخدمة (Green API Host URL) *
                              </label>
                              <Input
                                required
                                value={greenApiSettings.apiUrl}
                                onChange={(e) =>
                                  setGreenApiSettings({ ...greenApiSettings, apiUrl: e.target.value })
                                }
                                placeholder="https://api.green-api.com أو https://7107.api.greenapi.com"
                                className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                                dir="ltr"
                              />
                              <p className="text-[11px] text-slate-500">
                                الرابط الأساسي المقدم في لوحة تحكم حسابك على منصة Green API (الافتراضي:{' '}
                                <code className="text-[#00236f]">https://api.green-api.com</code>).
                              </p>
                            </div>

                            {/* Instance ID */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-[#0b1c30]">
                                معرّف النسخة (Instance ID) *
                              </label>
                              <Input
                                required
                                value={greenApiSettings.instanceId}
                                onChange={(e) =>
                                  setGreenApiSettings({ ...greenApiSettings, instanceId: e.target.value })
                                }
                                placeholder="مثال: 7107123456"
                                className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                                dir="ltr"
                              />
                              <p className="text-[11px] text-slate-500">
                                رقم الـ Instance الفريد المخصص لنسخة الواتساب الخاصة بك.
                              </p>
                            </div>

                            {/* API Token */}
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between">
                                <label className="text-xs font-bold text-[#0b1c30]">
                                  رمز المصادقة السري (apiTokenInstance) *
                                </label>
                                {greenApiSettings.hasToken && (
                                  <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
                                    تم حفظ الرمز مسبقاً ({greenApiSettings.tokenMasked})
                                  </span>
                                )}
                              </div>
                              <div className="relative">
                                <Input
                                  type={showGreenApiToken ? 'text' : 'password'}
                                  value={greenApiTokenInput}
                                  onChange={(e) => setGreenApiTokenInput(e.target.value)}
                                  placeholder={
                                    greenApiSettings.hasToken
                                      ? 'اتركه فارغاً للاحتفاظ بالرمز المحفوظ، أو أدخل رمزاً جديداً للتحديث'
                                      : 'أدخل رمز الـ API Token السري'
                                  }
                                  className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f] pl-10"
                                  dir="ltr"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowGreenApiToken(!showGreenApiToken)}
                                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs cursor-pointer"
                                >
                                  {showGreenApiToken ? 'إخفاء' : 'عرض'}
                                </button>
                              </div>
                              <p className="text-[11px] text-slate-500">
                                رمز التوثيق السري من لوحة Green API. يتم تشفيره تلقائياً بأعلى معايير الأمان.
                              </p>
                            </div>

                            {/* WhatsApp Phone Number */}
                            <div className="space-y-1.5">
                              <label className="text-xs font-bold text-[#0b1c30]">
                                رقم الواتساب المعتمد للمنصة (المرسل)
                              </label>
                              <Input
                                value={greenApiSettings.whatsappNumber}
                                onChange={(e) =>
                                  setGreenApiSettings({ ...greenApiSettings, whatsappNumber: e.target.value })
                                }
                                placeholder="966500000000"
                                className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                                dir="ltr"
                              />
                              <p className="text-[11px] text-slate-500">
                                الرقم المقترن الذي تظهر منه رسائل تذكيرات الجلسات وإشعارات المكاتب.
                              </p>
                            </div>

                            {/* Submit Actions */}
                            <div className="pt-3 border-t border-[#e5eeff] flex items-center justify-between gap-3">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={isTestingGreenApi}
                                onClick={handleTestGreenApi}
                                className="text-xs h-9 px-4 font-bold border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl cursor-pointer gap-1.5"
                              >
                                <RefreshCw className={`w-3.5 h-3.5 ${isTestingGreenApi ? 'animate-spin' : ''}`} />
                                فحص استجابة الخادم
                              </Button>

                              <div className="flex items-center gap-2">
                                {greenApiSettings.connected && (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setIsEditingGreenApi(false)}
                                    className="text-xs h-9 px-3 font-medium border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl cursor-pointer"
                                  >
                                    إلغاء
                                  </Button>
                                )}
                                <Button
                                  type="submit"
                                  disabled={isSavingGreenApi}
                                  className="text-xs h-9 px-6 font-bold bg-[#00236f] hover:bg-[#15388c] text-white rounded-xl shadow-xs cursor-pointer gap-1.5"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                  {isSavingGreenApi ? 'جارٍ الحفظ والتشفير...' : 'حفظ بيانات الاعتماد ✓'}
                                </Button>
                              </div>
                            </div>
                          </form>
                        </div>
                      )}

                      {/* Right Column: Test Message & Quick Guide (5 cols) */}
                      <div className="lg:col-span-5 space-y-4">
                        {/* Test WhatsApp Message Form */}
                        <div className="bg-white rounded-xl border border-[#e5eeff] p-5 shadow-xs space-y-3.5">
                          <div className="flex items-center justify-between pb-2 border-b border-[#e5eeff]">
                            <div className="flex items-center gap-2">
                              <Send className="w-4 h-4 text-emerald-600" />
                              <h3 className="text-xs font-bold text-[#0b1c30]">
                                إرسال رسالة تجريبية فورية عبر Green API
                              </h3>
                            </div>
                            <span className="text-[10px] text-slate-400">فحص حقيقي للوصول</span>
                          </div>

                          <form onSubmit={handleSendTestMessage} className="space-y-3 text-xs">
                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-[#0b1c30]">
                                رقم هاتف المستلم (مع مفتاح الدولة) *
                              </label>
                              <Input
                                required
                                value={testMsgPhone}
                                onChange={(e) => setTestMsgPhone(e.target.value)}
                                placeholder="مثال: 966500000000 أو 970500000000"
                                className="text-xs h-9 font-mono border-slate-200 focus:border-emerald-600"
                                dir="ltr"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[11px] font-bold text-[#0b1c30]">
                                نص رسالة الاختبار *
                              </label>
                              <Textarea
                                required
                                value={testMsgContent}
                                onChange={(e) => setTestMsgContent(e.target.value)}
                                className="text-xs min-h-[75px] border-slate-200 focus:border-emerald-600"
                              />
                            </div>

                            {testMsgResult && (
                              <div
                                className={`p-3 rounded-lg text-xs leading-relaxed ${
                                  testMsgResult.success
                                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                                }`}
                              >
                                {testMsgResult.message}
                              </div>
                            )}

                            <Button
                              type="submit"
                              disabled={isSendingTestMsg}
                              className="w-full text-xs h-9 font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs cursor-pointer gap-1.5"
                            >
                              <Send className="w-3.5 h-3.5" />
                              {isSendingTestMsg ? 'جارٍ الإرسال عبر Green API...' : 'إرسال رسالة اختبار الآن 🚀'}
                            </Button>
                          </form>
                        </div>

                        {/* Setup Guide Card */}
                        <div className="bg-[#eff4ff] rounded-xl border border-[#dce1ff] p-5 space-y-3 text-xs text-[#00236f]">
                          <div className="flex items-center gap-2 font-bold text-sm">
                            <ShieldCheck className="w-4 h-4 text-[#00236f]" />
                            <span>دليل الربط السريع لـ Green API:</span>
                          </div>

                          <ol className="space-y-2 list-decimal list-inside text-xs leading-relaxed text-slate-700">
                            <li>
                              سجّل الدخول إلى لوحة تحكم{' '}
                              <a
                                href="https://console.green-api.com"
                                target="_blank"
                                rel="noreferrer"
                                className="font-bold underline text-[#00236f]"
                              >
                                console.greenapi.com
                              </a>.
                            </li>
                            <li>
                              انسخ معرّف النسخة (<code className="font-mono bg-white px-1 py-0.5 rounded">Instance ID</code>) ورمز المصادقة (<code className="font-mono bg-white px-1 py-0.5 rounded">apiTokenInstance</code>).
                            </li>
                            <li>
                              اضغط على زر <strong className="text-emerald-800">«مسح رمز QR Code»</strong> أعلاه وامسح الرمز من خلال تطبيق واتساب بهاتفك (الأجهزة المرتبطة).
                            </li>
                            <li>
                              بمجرد ظهور حالة <strong className="text-emerald-800">«Authorized»</strong>، تصبح بوابة المنصة متصلة وجاهزة للبث والإرسال الآلي بدون أي تدخل يدوي!
                            </li>
                          </ol>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {activeMessagesTab === 'history' && (
                  <div className="bg-white rounded-xl border border-[#e5eeff] shadow-xs overflow-hidden">
                    <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e5eeff]">
                      <div>
                        <h3 className="text-sm font-bold text-[#0b1c30]">سجل الرسائل والإشعارات الصادرة للمكاتب</h3>
                        <p className="text-xs text-slate-500">أرشيف كامل لكافة عمليات البث المركزي والإشعارات المرسلة</p>
                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        onClick={fetchMessagesHistory}
                        className="text-xs font-bold border-slate-200 text-[#00236f] hover:bg-[#eff4ff]"
                      >
                        <RefreshCw className="w-3.5 h-3.5 ml-1.5" />
                        تحديث السجل
                      </Button>
                    </div>

                    {isLoadingHistory ? (
                      <div className="p-12 text-center text-slate-500 text-xs">
                        <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-[#00236f] mx-auto mb-2" />
                        جارٍ تحميل سجل الرسائل...
                      </div>
                    ) : messagesHistory.length === 0 ? (
                      <div className="p-12 text-center text-slate-500 text-xs space-y-3">
                        <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
                        <p className="font-bold text-slate-700">لا توجد رسائل سابقة في السجل حتى الآن.</p>
                        <Button
                          size="sm"
                          onClick={() => setActiveMessagesTab('dispatch')}
                          className="bg-[#00236f] text-white text-xs font-bold"
                        >
                          إرسال أول رسالة للمكاتب الآن
                        </Button>
                      </div>
                    ) : (
                      <>
                        <div className="overflow-x-auto">
                          <table className="w-full text-right text-xs">
                          <thead>
                            <tr className="bg-[#eff4ff] text-[#00236f] font-bold border-b border-[#e5eeff]">
                              <th className="p-3.5">تاريخ ووقت الإرسال</th>
                              <th className="p-3.5">عنوان الإشعار والرسالة</th>
                              <th className="p-3.5">الفئة المستهدفة</th>
                              <th className="p-3.5 text-center">عدد المكاتب</th>
                              <th className="p-3.5 text-center">القنوات</th>
                              <th className="p-3.5 text-center">الحالة</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#e5eeff]">
                            {messagesHistory
                              .slice((messagesPage - 1) * PAGE_SIZE, messagesPage * PAGE_SIZE)
                              .map((item) => (
                              <tr key={item.id} className="hover:bg-[#f8f9ff] transition-colors">
                                <td className="p-3.5 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                                  {new Date(item.sent_at).toLocaleString('ar-SA')}
                                </td>
                                <td className="p-3.5">
                                  <div className="font-bold text-[#0b1c30]">{item.title}</div>
                                  <div className="text-[11px] text-slate-500 line-clamp-1 max-w-md mt-0.5">
                                    {item.body}
                                  </div>
                                </td>
                                <td className="p-3.5">
                                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
                                    {item.target_office_name
                                      ? `مكتب: ${item.target_office_name}`
                                      : item.target_type === 'all'
                                      ? 'كافة المكاتب'
                                      : item.target_type === 'active'
                                      ? 'المكاتب النشطة'
                                      : item.target_type === 'expiring'
                                      ? 'قرب انتهاء الاشتراك'
                                      : item.target_type === 'expired'
                                      ? 'منتهية الصلاحية'
                                      : item.target_type}
                                  </span>
                                </td>
                                <td className="p-3.5 text-center font-bold text-[#00236f]">
                                  {item.recipients_count} مكتب
                                </td>
                                <td className="p-3.5 text-center">
                                  <div className="flex items-center justify-center gap-1 text-[10px]">
                                    {item.channels.in_app && (
                                      <span className="px-1.5 py-0.5 rounded bg-[#eff4ff] text-[#00236f] font-semibold">
                                        تطبيق
                                      </span>
                                    )}
                                    {item.channels.whatsapp && (
                                      <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">
                                        واتساب
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="p-3.5 text-center">
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                                    <CheckCircle2 className="w-3 h-3" />
                                    تم التوصيل
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <TablePagination
                        currentPage={messagesPage}
                        totalPages={Math.ceil(messagesHistory.length / PAGE_SIZE) || 1}
                        totalItems={messagesHistory.length}
                        pageSize={PAGE_SIZE}
                        onPageChange={setMessagesPage}
                        itemName="رسالة"
                      />
                    </>
                  )}
                  </div>
                )}
              </div>
            )}

            {/* SECTION: GOOGLE SHEETS CENTRAL INTEGRATION */}
            {currentSection === 'google_sheets' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Header */}
                <div className="bg-white rounded-xl shadow-xs p-5 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border border-[#e5eeff]">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-lg bg-[#dce1ff] flex items-center justify-center text-[#00236f] shadow-xs">
                      <FileSpreadsheet className="w-5 h-5 text-[#00236f]" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-bold text-[#00236f]">
                        ربط Google Sheets المركزي (جدول مخصص للسوبر أدمن)
                      </h1>
                      <p className="text-xs text-[#757682] mt-0.5">
                        مزامنة وتصدير شامل لبيانات جميع المكاتب القانونية، جهات الاتصال، باقات الاشتراك، الحصص والمدفوعات إلى جدول منفصل ومستقل كلياً عن جداول المكاتب
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    {googleSheetsSettings.spreadsheetId && (
                      <a
                        href={`https://docs.google.com/spreadsheets/d/${googleSheetsSettings.spreadsheetId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-3.5 h-10 rounded-xl bg-[#eff4ff] hover:bg-[#dce1ff] text-[#00236f] transition-all text-xs font-bold border border-[#c2d3ff]"
                      >
                        <ExternalLink className="w-4 h-4 text-[#00236f]" />
                        <span>فتح الجدول في Google ↗</span>
                      </a>
                    )}
                    <button
                      onClick={handleSyncGoogleSheets}
                      disabled={isSyncingSheets}
                      className="inline-flex items-center justify-center gap-2 px-4 h-10 rounded-xl bg-[#00236f] hover:bg-[#15388c] text-white transition-all text-xs font-bold cursor-pointer shadow-xs border-0 disabled:opacity-60"
                    >
                      <RefreshCw className={`w-4 h-4 ${isSyncingSheets ? 'animate-spin' : ''}`} />
                      <span>{isSyncingSheets ? 'جارٍ تصدير وتحديث الجدول...' : 'مزامنة وتحديث الجدول الآن ⚡'}</span>
                    </button>
                  </div>
                </div>

                {/* Isolation Notice Banner */}
                <div className="bg-[#eff4ff] border border-[#c2d3ff] text-[#00236f] p-4 rounded-xl text-xs flex items-start gap-3 shadow-xs">
                  <div className="w-8 h-8 rounded-lg bg-[#00236f] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#00236f]">جدول بيانات مركزي مستقل ومعزول كلياً عن المكاتب</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#dce1ff] text-[#00236f]">جدول مخصص للسوبر أدمن</span>
                    </div>
                    <p className="text-[#3b5998] leading-relaxed">
                      هذا الجدول مخصص حصرياً للإدارة المركزية (السوبر أدمن) لمزامنة سجلات مكاتب المحاماة، الفوترة، الاشتراكات، الحصص وبيانات الاتصال. ربط هذا الجدول وتحديثه معزول تماماً ومستقل كلياً ولا يؤثر أو يرتبط بأي شكل مع جداول القضايا والجلسات الخاصة بكل مكتب محاماة.
                    </p>
                  </div>
                </div>

                {/* Top Metrics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-xl p-4 border border-[#e5eeff] shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-[#757682]">حالة اتصال Google API</span>
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-base font-bold text-[#0b1c30]">
                        {googleSheetsSettings.hasServiceAccount ? 'حساب الخدمة نشط' : 'حساب الخدمة متصل'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#757682] mt-1 truncate" title={googleSheetsSettings.clientEmail || 'Service Account Ready'}>
                      {googleSheetsSettings.clientEmail ? googleSheetsSettings.clientEmail : 'جاهز للمزامنة'}
                    </p>
                  </div>

                  <div className="bg-white rounded-xl p-4 border border-[#e5eeff] shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-[#757682]">المكاتب المشمولة</span>
                      <div className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#00236f] flex items-center justify-center">
                        <Building2 className="w-4 h-4" />
                      </div>
                    </div>
                    <span className="text-xl font-bold text-[#00236f]">
                      {admins.length} مكتب
                    </span>
                    <p className="text-[11px] text-[#757682] mt-1">
                      سيتم تصدير سجل كل مكتب وتحديثه بالكامل
                    </p>
                  </div>

                  <div className="bg-white rounded-xl p-4 border border-[#e5eeff] shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-[#757682]">الحقول المصدرة</span>
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <FileText className="w-4 h-4" />
                      </div>
                    </div>
                    <span className="text-xl font-bold text-[#0b1c30]">
                      24 عمود تفصيلي
                    </span>
                    <p className="text-[11px] text-[#757682] mt-1">
                      تواصل + اشتراكات + حصص + مدفوعات
                    </p>
                  </div>

                  <div className="bg-white rounded-xl p-4 border border-[#e5eeff] shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-[#757682]">آخر مزامنة ناجحة</span>
                      <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                        <Clock className="w-4 h-4" />
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#0b1c30]">
                      {googleSheetsSettings.lastSyncAt
                        ? new Date(googleSheetsSettings.lastSyncAt).toLocaleString('ar-SA', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'لم تتم بعد'}
                    </span>
                    <p className="text-[11px] text-emerald-600 font-medium mt-1">
                      {googleSheetsSettings.lastSyncAt ? 'تمت الكتابة بنجاح ✓' : 'اضغط زر المزامنة الآن'}
                    </p>
                  </div>
                </div>

                {/* Main 2-Column Split: Connection Form & Step-by-Step Guide */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Right Column: Connection Settings Card or Connected Overview (7 cols) */}
                  {googleSheetsSettings.spreadsheetId && !isEditingSheets ? (
                    <div className="lg:col-span-7 bg-white rounded-xl border border-blue-200/90 p-6 sm:p-7 shadow-xs space-y-6 relative overflow-hidden flex flex-col justify-between">
                      {/* Top decorative gradient bar */}
                      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#00236f] via-blue-600 to-indigo-600" />

                      <div className="space-y-5">
                        {/* Header with verified badge */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                          <div className="flex items-center gap-3.5">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#00236f] to-[#15388c] text-white flex items-center justify-center shrink-0 shadow-sm shadow-[#00236f]/25">
                              <FileSpreadsheet className="w-7 h-7" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="text-base font-extrabold text-[#0b1c30]">
                                  جدول Google Sheets المركزي مقترن وجاهز
                                </h3>
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-[#00236f] border border-blue-200">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                                  <span>متصل ومفعّل ✓</span>
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 mt-1">
                                تم تعيين جدول مستقل للسوبر أدمن لمزامنة وتحديث كافة بيانات المكاتب والاشتراكات آلياً.
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setIsEditingSheets(true)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-[#00236f] bg-slate-100 hover:bg-[#eff4ff] border border-slate-200 transition-all cursor-pointer self-start sm:self-auto shrink-0"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                            <span>تعديل معرّف الجدول</span>
                          </button>
                        </div>

                        {/* Connected Details Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                          {/* Spreadsheet ID */}
                          <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 flex items-center justify-between">
                            <div className="space-y-0.5 min-w-0 pr-2">
                              <span className="text-[11px] font-medium text-slate-500 block">معرّف جدول البيانات (Spreadsheet ID)</span>
                              <span className="font-mono font-bold text-slate-900 text-xs dir-ltr block truncate">
                                {googleSheetsSettings.spreadsheetId}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(googleSheetsSettings.spreadsheetId);
                                setCopiedSheetId(true);
                                setTimeout(() => setCopiedSheetId(false), 2000);
                              }}
                              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-white transition-all cursor-pointer shrink-0"
                              title="نسخ معرّف الجدول"
                            >
                              {copiedSheetId ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                            </button>
                          </div>

                          {/* Sheet Tab Name */}
                          <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80">
                            <span className="text-[11px] font-medium text-slate-500 block">اسم ورقة العمل (Sheet Tab)</span>
                            <span className="font-bold text-slate-900 text-xs block mt-0.5">
                              {googleSheetsSettings.sheetName || 'مكاتب المحاماة والاشتراكات'}
                            </span>
                          </div>

                          {/* Service Account Email */}
                          <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 sm:col-span-2 flex items-center justify-between">
                            <div className="space-y-0.5 min-w-0 pr-2">
                              <span className="text-[11px] font-medium text-slate-500 block">بريد حساب الخدمة المصرح له (Service Account)</span>
                              <span className="font-mono text-slate-800 text-xs dir-ltr block truncate">
                                {googleSheetsSettings.clientEmail || 'تحميل...'}
                              </span>
                            </div>
                            {googleSheetsSettings.clientEmail && (
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(googleSheetsSettings.clientEmail);
                                  setCopiedEmail(true);
                                  setTimeout(() => setCopiedEmail(false), 2000);
                                }}
                                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-white transition-all cursor-pointer shrink-0"
                                title="نسخ بريد الخدمة"
                              >
                                {copiedEmail ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Bottom Actions Row */}
                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={handleSyncGoogleSheets}
                            disabled={isSyncingSheets}
                            className="inline-flex items-center gap-2 px-4 h-9 rounded-xl bg-[#00236f] hover:bg-[#15388c] text-white text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-60"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${isSyncingSheets ? 'animate-spin' : ''}`} />
                            <span>{isSyncingSheets ? 'جارٍ المزامنة...' : 'مزامنة وتحديث الجدول الآن ⚡'}</span>
                          </button>

                          <a
                            href={`https://docs.google.com/spreadsheets/d/${googleSheetsSettings.spreadsheetId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-[#eff4ff] hover:bg-[#dce1ff] text-[#00236f] text-xs font-bold border border-[#c2d3ff] transition-all"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>فتح في Google Sheets ↗</span>
                          </a>

                          <button
                            type="button"
                            onClick={handleTestGoogleSheetsConnection}
                            disabled={isTestingSheets}
                            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-all"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${isTestingSheets ? 'animate-spin' : ''}`} />
                            <span>فحص الاتصال</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => setIsEditingSheets(true)}
                          className="text-xs font-bold text-[#00236f] hover:underline cursor-pointer"
                        >
                          تغيير رابط أو معرّف الجدول ◀
                        </button>
                      </div>

                      {/* Results / Alerts Banner */}
                      <div className="mt-4 space-y-3">
                        {sheetsTestResult && (
                          <div
                            className={`p-4 rounded-xl border text-xs ${
                              sheetsTestResult.success
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                : 'bg-red-50 border-red-200 text-red-900'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              {sheetsTestResult.success ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              ) : (
                                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                              )}
                              <div className="space-y-1">
                                <p className="font-bold">{sheetsTestResult.message}</p>
                                {sheetsTestResult.sheets && (
                                  <p className="text-[11px] opacity-80">
                                    الأوراق الموجودة بالجدول: {sheetsTestResult.sheets.join(' ، ')}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {sheetsSyncResult && (
                          <div
                            className={`p-4 rounded-xl border text-xs ${
                              sheetsSyncResult.success
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                : 'bg-red-50 border-red-200 text-red-900'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              {sheetsSyncResult.success ? (
                                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              ) : (
                                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                              )}
                              <div className="space-y-1">
                                <p className="font-bold">{sheetsSyncResult.message}</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="lg:col-span-7 bg-white rounded-xl p-5 sm:p-6 border border-[#e5eeff] shadow-xs flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-5 pb-4 border-b border-[#e5eeff]">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#00236f] flex items-center justify-center">
                              <SlidersHorizontal className="w-4 h-4" />
                            </div>
                            <div>
                              <h2 className="text-sm font-bold text-[#00236f]">
                                إعدادات ربط جدول البيانات
                              </h2>
                              <p className="text-[11px] text-[#757682]">
                                حدد معرف الجدول أو رابطه المباشر من Google Sheets واسم ورقة العمل
                              </p>
                            </div>
                          </div>

                          {googleSheetsSettings.spreadsheetId && (
                            <button
                              type="button"
                              onClick={() => setIsEditingSheets(false)}
                              className="text-xs font-bold text-slate-600 hover:text-slate-900 border border-slate-200 px-3 py-1 rounded-lg hover:bg-slate-50 transition-all cursor-pointer"
                            >
                              إلغاء والعودة للوضع المتصل ✕
                            </button>
                          )}
                        </div>

                        <form onSubmit={handleSaveGoogleSheetsSettings} className="space-y-4">
                          <div>
                            <label className="block text-xs font-bold text-[#0b1c30] mb-1.5">
                              رابط الجدول أو معرّف الجدول (Spreadsheet ID or URL) <span className="text-red-500">*</span>
                            </label>
                            <input
                              type="text"
                              value={spreadsheetIdInput}
                              onChange={(e) => setSpreadsheetIdInput(e.target.value)}
                              placeholder="https://docs.google.com/spreadsheets/d/1BxiMVs0X.../edit أو ID مباشر"
                              className="w-full px-3.5 py-2.5 rounded-lg border border-[#c2d3ff] text-xs focus:outline-none focus:border-[#00236f] transition-all bg-[#f8f9ff] dir-ltr text-left font-mono"
                            />
                            <p className="text-[11px] text-[#757682] mt-1.5">
                              💡 يمكنك نسخ الرابط كاملاً من شريط عنوان متصفحك مباشرة، وسيقوم النظام باستخراج معرّف الجدول آلياً.
                            </p>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-[#0b1c30] mb-1.5">
                              اسم ورقة العمل (Sheet Tab Name)
                            </label>
                            <input
                              type="text"
                              value={sheetNameInput}
                              onChange={(e) => setSheetNameInput(e.target.value)}
                              placeholder="مكاتب المحاماة والاشتراكات"
                              className="w-full px-3.5 py-2.5 rounded-lg border border-[#c2d3ff] text-xs focus:outline-none focus:border-[#00236f] transition-all bg-[#f8f9ff]"
                            />
                            <p className="text-[11px] text-[#757682] mt-1.5">
                              إذا لم تكن الورقة موجودة في الجدول، سيقوم النظام بإنشائها فوراً مع تفعيل الاتجاه من اليمين إلى اليسار (RTL).
                            </p>
                          </div>

                          {/* Optional Custom Google Service Account JSON */}
                          <div className="pt-1 border-t border-[#e5eeff]/70">
                            <button
                              type="button"
                              onClick={() => setShowCustomSa(!showCustomSa)}
                              className="text-[11px] font-bold text-[#00236f] hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              <span>{showCustomSa ? '▼ إخفاء تخصيص حساب الخدمة (Service Account)' : '◀ تخصيص حساب خدمة مستقل للسوبر أدمن (JSON اختياري)'}</span>
                            </button>

                            {showCustomSa && (
                              <div className="mt-2.5 p-3 rounded-xl bg-[#f0f4ff] border border-[#c2d3ff] space-y-1.5">
                                <label className="block text-[11px] font-bold text-[#0b1c30]">
                                  ملف حساب الخدمة الخاص بالسوبر أدمن (Google Service Account JSON):
                                </label>
                                <textarea
                                  rows={4}
                                  value={customServiceAccountInput}
                                  onChange={(e) => setCustomServiceAccountInput(e.target.value)}
                                  placeholder='{"type": "service_account", "project_id": "...", "client_email": "...", "private_key": "..."}'
                                  className="w-full px-3 py-2 rounded-lg border border-[#c2d3ff] text-[11px] font-mono dir-ltr text-left bg-white focus:outline-none focus:border-[#00236f]"
                                />
                                <p className="text-[10px] text-[#757682]">
                                  💡 اتركه فارغاً للاعتماد على حساب خدمة Google الافتراضي للنظام. إذا أردت عزل مشروع Google Cloud بالكامل للسوبر أدمن، الصق ملف JSON هنا.
                                </p>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-3 pt-3 flex-wrap">
                            <button
                              type="submit"
                              disabled={isSavingSheetsSettings}
                              className="inline-flex items-center justify-center gap-2 px-5 h-10 rounded-xl bg-[#00236f] hover:bg-[#15388c] text-white transition-all text-xs font-bold cursor-pointer shadow-xs disabled:opacity-60"
                            >
                              <Check className="w-4 h-4" />
                              <span>{isSavingSheetsSettings ? 'جارٍ الحفظ...' : 'حفظ الإعدادات'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={handleTestGoogleSheetsConnection}
                              disabled={isTestingSheets}
                              className="inline-flex items-center justify-center gap-2 px-4 h-10 rounded-xl bg-[#eff4ff] hover:bg-[#dce1ff] text-[#00236f] transition-all text-xs font-bold cursor-pointer border border-[#c2d3ff] disabled:opacity-60"
                            >
                              <RefreshCw className={`w-4 h-4 ${isTestingSheets ? 'animate-spin' : ''}`} />
                              <span>{isTestingSheets ? 'جارٍ فحص الاتصال...' : 'فحص الاتصال والربط'}</span>
                            </button>

                            {googleSheetsSettings.spreadsheetId && (
                              <button
                                type="button"
                                onClick={() => setIsEditingSheets(false)}
                                className="inline-flex items-center justify-center px-4 h-10 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all text-xs font-medium cursor-pointer"
                              >
                                إلغاء
                              </button>
                            )}
                          </div>
                        </form>
                      </div>

                      {/* Results / Alerts Banner */}
                      <div className="mt-5 space-y-3">
                        {sheetsTestResult && (
                          <div
                            className={`p-4 rounded-xl border text-xs ${
                              sheetsTestResult.success
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                : 'bg-red-50 border-red-200 text-red-900'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              {sheetsTestResult.success ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              ) : (
                                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                              )}
                              <div className="space-y-1">
                                <p className="font-bold">{sheetsTestResult.message}</p>
                                {sheetsTestResult.sheets && (
                                  <p className="text-[11px] opacity-80">
                                    الأوراق الموجودة بالجدول: {sheetsTestResult.sheets.join(' ، ')}
                                  </p>
                                )}
                                {sheetsTestResult.url && (
                                  <a
                                    href={sheetsTestResult.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 font-bold underline hover:opacity-80 text-[11px] mt-1"
                                  >
                                    <span>فتح الجدول في Google Sheets</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {sheetsSyncResult && (
                          <div
                            className={`p-4 rounded-xl border text-xs ${
                              sheetsSyncResult.success
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                                : 'bg-red-50 border-red-200 text-red-900'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              {sheetsSyncResult.success ? (
                                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              ) : (
                                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                              )}
                              <div className="space-y-1">
                                <p className="font-bold">{sheetsSyncResult.message}</p>
                                {sheetsSyncResult.sheetUrl && (
                                  <a
                                    href={sheetsSyncResult.sheetUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 font-bold underline hover:opacity-80 text-[11px] mt-1"
                                  >
                                    <span>معاينة البيانات في Google Sheets الآن</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Left Column: Step-by-Step Connection Guide (5 cols) */}
                  <div className="lg:col-span-5 bg-gradient-to-br from-[#00236f] to-[#15388c] text-white rounded-xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-white/15">
                        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                          <Link2 className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <h2 className="text-sm font-bold text-white">
                            طريقة الربط خطوة بخطوة
                          </h2>
                          <p className="text-[11px] text-white/70">
                            مشاركة الجدول مع بريد الخدمة لتمكين المزامنة الفورية
                          </p>
                        </div>
                      </div>

                      {/* Service Account Email Box */}
                      <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3.5 border border-white/15 mb-4">
                        <span className="block text-[11px] font-bold text-white/80 mb-1.5">
                          البريد الإلكتروني لحساب الخدمة (Google Service Account):
                        </span>
                        <div className="flex items-center justify-between gap-2 bg-[#00184e]/70 rounded-lg p-2 border border-white/10">
                          <span className="text-[11px] font-mono text-emerald-300 truncate dir-ltr select-all">
                            {googleSheetsSettings.clientEmail || 'تحميل بريد الخدمة...'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (googleSheetsSettings.clientEmail) {
                                navigator.clipboard.writeText(googleSheetsSettings.clientEmail);
                                setCopiedEmail(true);
                                setTimeout(() => setCopiedEmail(false), 2000);
                              }
                            }}
                            className="px-2.5 py-1 rounded bg-white text-[#00236f] hover:bg-slate-100 text-[11px] font-bold shrink-0 flex items-center gap-1 transition-all"
                          >
                            {copiedEmail ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                            <span>{copiedEmail ? 'تم النسخ!' : 'نسخ البريد'}</span>
                          </button>
                        </div>
                      </div>

                      {/* Steps List */}
                      <ol className="space-y-3 text-xs text-white/90">
                        <li className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-white/20 text-white font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                            1
                          </span>
                          <div>
                            <span className="font-bold">تجهيز الجدول:</span> افتح جدول Google Sheets جديد أو افتح جدولك المعتمد.
                          </div>
                        </li>

                        <li className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-white/20 text-white font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                            2
                          </span>
                          <div>
                            <span className="font-bold">زر المشاركة:</span> اضغط على زر <span className="font-bold underline">مشاركة (Share)</span> الموجود في أعلى الزاوية بجدول Google.
                          </div>
                        </li>

                        <li className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-white/20 text-white font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                            3
                          </span>
                          <div>
                            <span className="font-bold">إضافة البريد:</span> الصق بريد حساب الخدمة المنسوخ أعلاه في خانة الإضافة.
                          </div>
                        </li>

                        <li className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-white/20 text-white font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                            4
                          </span>
                          <div>
                            <span className="font-bold">منح صلاحية محرر (Editor):</span> اختر الصلاحية كـ <span className="text-amber-300 font-bold">محرر (Editor)</span> لتمكين الخادم من الكتابة، ثم اضغط حفظ/إرسال.
                          </div>
                        </li>

                        <li className="flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-white/20 text-white font-bold flex items-center justify-center text-[10px] shrink-0 mt-0.5">
                            5
                          </span>
                          <div>
                            <span className="font-bold">الفحص والمزامنة:</span> الصق الرابط في الحقل المجاور واضغط <span className="font-bold text-emerald-300">مزامنة وتحديث الجدول الآن ⚡</span> لنقل كافة البيانات دون تكرار!
                          </div>
                        </li>
                      </ol>
                    </div>

                    <div className="pt-4 mt-4 border-t border-white/15 text-[11px] text-white/70 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>اتصال آمن ومشفّر يتم مباشرة بين خادم النظام ومستودع جداول Google Sheets.</span>
                    </div>
                  </div>
                </div>

                {/* Exported Schema Badges (The 24 Fields) */}
                <div className="bg-white rounded-xl p-5 sm:p-6 border border-[#e5eeff] shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#e5eeff] flex-wrap gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#eff4ff] text-[#00236f] flex items-center justify-center">
                        <Layers className="w-4 h-4" />
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-[#00236f]">
                          هيكلية الحقول الـ 24 المصدّرة للجدول (Data Schema)
                        </h2>
                        <p className="text-[11px] text-[#757682]">
                          يتم تصدير الأعمدة التالية مرتبة ومنسقة مع عناوين عربية وإنجليزية واضحة
                        </p>
                      </div>
                    </div>
                    <span className="text-xs bg-[#eff4ff] text-[#00236f] font-bold px-3 py-1 rounded-full">
                      24 حقل بيانات
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-[#f8f9ff] border border-[#e5eeff] space-y-2">
                      <div className="font-bold text-[#00236f] flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>بيانات المكتب والمشرف (8 حقول)</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {['معرّف المكتب (Office ID)', 'اسم مكتب المحاماة', 'اسم المشرف', 'اسم المستخدم', 'البريد الإلكتروني', 'رقم الهاتف / الواتساب', 'رقم السجل التجاري', 'عنوان المقر'].map((c) => (
                          <span key={c} className="text-[10px] bg-white px-2 py-0.5 rounded border border-[#e5eeff] text-[#0b1c30]">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-[#f8f9ff] border border-[#e5eeff] space-y-2">
                      <div className="font-bold text-[#00236f] flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" />
                        <span>بيانات الفوترة والتواصل (3 حقول)</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {['اسم مسؤول الفوترة', 'هاتف الفوترة', 'بريد الفوترة'].map((c) => (
                          <span key={c} className="text-[10px] bg-white px-2 py-0.5 rounded border border-[#e5eeff] text-[#0b1c30]">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-[#f8f9ff] border border-[#e5eeff] space-y-2">
                      <div className="font-bold text-[#00236f] flex items-center gap-1.5">
                        <Crown className="w-3.5 h-3.5 text-amber-500" />
                        <span>الاشتراك والباقة (6 حقول)</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {['باقة الاشتراك', 'دورة الفوترة (شهري/سنوي)', 'سعر الباقة', 'تاريخ الانتهاء', 'الأيام المتبقية', 'حالة الاشتراك'].map((c) => (
                          <span key={c} className="text-[10px] bg-white px-2 py-0.5 rounded border border-[#e5eeff] text-[#0b1c30]">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-[#f8f9ff] border border-[#e5eeff] space-y-2">
                      <div className="font-bold text-[#00236f] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                        <span>الذكاء الاصطناعي (حقلان)</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {['حصة الذكاء الاصطناعي (Limit)', 'استهلاك الذكاء الاصطناعي (Used)'].map((c) => (
                          <span key={c} className="text-[10px] bg-white px-2 py-0.5 rounded border border-[#e5eeff] text-[#0b1c30]">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-[#f8f9ff] border border-[#e5eeff] space-y-2">
                      <div className="font-bold text-[#00236f] flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                        <span>المالية والمدفوعات (حقلان)</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {['إجمالي المدفوعات المسجلة (ر.س)', 'عدد الدفعات'].map((c) => (
                          <span key={c} className="text-[10px] bg-white px-2 py-0.5 rounded border border-[#e5eeff] text-[#0b1c30]">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-[#f8f9ff] border border-[#e5eeff] space-y-2">
                      <div className="font-bold text-[#00236f] flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-blue-600" />
                        <span>الكادر والمزامنة (3 حقول)</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {['عدد موظفي المكتب', 'تاريخ إنشاء المكتب', 'آخر مزامنة وتحديث'].map((c) => (
                          <span key={c} className="text-[10px] bg-white px-2 py-0.5 rounded border border-[#e5eeff] text-[#0b1c30]">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Offices Preview Table Ready to Sync */}
                <div className="bg-white rounded-xl border border-[#e5eeff] shadow-xs overflow-hidden">
                  <div className="p-4 sm:p-5 flex items-center justify-between border-b border-[#e5eeff] bg-[#f8f9ff]">
                    <div>
                      <h2 className="text-sm font-bold text-[#00236f]">
                        معاينة بيانات المكاتب الجاهزة للتصدير ({admins.length} مكتب)
                      </h2>
                      <p className="text-[11px] text-[#757682]">
                        هذه هي السجلات الفعلية التي سيتم كتابتها وتحديثها في Google Sheets فور تشغيل المزامنة
                      </p>
                    </div>
                    <button
                      onClick={handleSyncGoogleSheets}
                      disabled={isSyncingSheets}
                      className="px-3.5 py-1.5 rounded-lg bg-[#00236f] hover:bg-[#15388c] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 disabled:opacity-60"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSyncingSheets ? 'animate-spin' : ''}`} />
                      <span>تحديث الآن</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-[#f8f9ff] text-[#757682] border-b border-[#e5eeff]">
                        <tr>
                          <th className="p-3 font-semibold">المكتب</th>
                          <th className="p-3 font-semibold">المشرف المسؤول</th>
                          <th className="p-3 font-semibold">بيانات الاتصال</th>
                          <th className="p-3 font-semibold">الباقة والاشتراك</th>
                          <th className="p-3 font-semibold">الحالة</th>
                          <th className="p-3 font-semibold">حصة الذكاء الاصطناعي</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e5eeff]">
                        {admins
                          .slice((sheetsPage - 1) * PAGE_SIZE, sheetsPage * PAGE_SIZE)
                          .map((admin) => {
                          const sub = getSubscriptionInfo(admin);
                          return (
                            <tr key={admin.id} className="hover:bg-[#f8f9ff] transition-colors">
                              <td className="p-3 font-bold text-[#0b1c30]">
                                <div className="flex items-center gap-2">
                                  <div className="w-7 h-7 rounded-lg bg-[#eff4ff] text-[#00236f] flex items-center justify-center shrink-0 font-bold text-xs">
                                    {(admin.office_name || admin.display_name || 'م')[0]}
                                  </div>
                                  <div>
                                    <span>{admin.office_name || admin.display_name || 'مكتب غير مسمى'}</span>
                                    {admin.commercial_registration_number && (
                                      <span className="block text-[10px] text-[#757682] font-mono">
                                        سجل: {admin.commercial_registration_number}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="p-3 text-[#444651]">
                                <div>{admin.display_name || admin.username}</div>
                                <div className="text-[10px] text-[#757682] font-mono">@{admin.username}</div>
                              </td>
                              <td className="p-3 text-[#757682]">
                                {admin.phone && <div className="text-[11px] text-[#0b1c30] dir-ltr text-right">{admin.phone}</div>}
                                {admin.email && <div className="text-[10px] text-[#757682]">{admin.email}</div>}
                              </td>
                              <td className="p-3">
                                <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-[#eff4ff] text-[#00236f]">
                                  {admin.plan?.name || (admin.plan_tier ? `باقة ${admin.plan_tier}` : 'افتراضية')}
                                </span>
                                <span className="block text-[10px] text-[#757682] mt-0.5">
                                  {admin.subscription_end_date ? `ينتهي: ${admin.subscription_end_date}` : 'غير محدد'}
                                </span>
                              </td>
                              <td className="p-3">
                                {admin.status === 'suspended' ? (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                                    موقوف
                                  </span>
                                ) : sub.isExpired ? (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                                    منتهي
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                                    نشط ✓
                                  </span>
                                )}
                              </td>
                              <td className="p-3 text-[#444651]">
                                <div className="font-mono text-[11px]">
                                  {admin.ai_usage_count || 0} / {admin.ai_quota_limit ?? 100}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <TablePagination
                    currentPage={sheetsPage}
                    totalPages={Math.ceil(admins.length / PAGE_SIZE) || 1}
                    totalItems={admins.length}
                    pageSize={PAGE_SIZE}
                    onPageChange={setSheetsPage}
                    itemName="مكتب"
                  />
                </div>
              </div>
            )}

            {/* SECTION 6: GENERAL REPORTS */}
            {currentSection === 'reports' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Header */}
                <div className="bg-white rounded-xl shadow-xs p-5 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border border-[#e5eeff]">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-lg bg-[#dce1ff] flex items-center justify-center text-[#00236f] shadow-xs">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-bold text-[#00236f]">
                        التقارير العامة والتحليلات
                      </h1>
                      <p className="text-xs text-[#757682] mt-0.5">
                        تحليلات مالية ومؤشرات النمو وتوزيع الاشتراكات على مستوى المنصة
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={fetchReports}
                    disabled={isLoadingReports}
                    className="gap-2 text-xs border-slate-200 bg-slate-100 hover:bg-slate-200 text-[#0b1c30] rounded-xl font-semibold cursor-pointer h-10"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingReports ? 'animate-spin' : ''}`} />
                    تحديث التقارير
                  </Button>
                </div>

                {/* 4 Top KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white border border-[#e5eeff] p-4 rounded-xl shadow-xs flex flex-col justify-between">
                    <p className="text-xs text-[#757682] font-medium mb-1">إجمالي الإيرادات المحققة</p>
                    <p className="text-2xl sm:text-3xl font-bold text-[#0b1c30]">
                      {(reportsData?.totalRevenue ?? 0).toLocaleString()} ر.س
                    </p>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-2 w-fit">
                      ↑ {reportsData?.revenueMonthOverMonthChange ?? 0}% عن الشهر الماضي
                    </span>
                  </div>

                  <div className="bg-white border border-[#e5eeff] p-4 rounded-xl shadow-xs flex flex-col justify-between">
                    <p className="text-xs text-[#757682] font-medium mb-1">الاشتراكات النشطة</p>
                    <p className="text-2xl sm:text-3xl font-bold text-emerald-600">
                      {reportsData?.activeSubscriptions ?? 0}
                    </p>
                    <p className="text-[11px] text-[#757682] mt-2">اشتراكات مفعّلة حالياً</p>
                  </div>

                  <div className="bg-white border border-[#e5eeff] p-4 rounded-xl shadow-xs flex flex-col justify-between">
                    <p className="text-xs text-[#757682] font-medium mb-1">إجمالي مستخدمي المنظومة</p>
                    <p className="text-2xl sm:text-3xl font-bold text-[#00236f]">
                      {reportsData?.totalUsers ?? 0}
                    </p>
                    <p className="text-[11px] text-[#757682] mt-2">محامين، مدراء، وموظفين</p>
                  </div>

                  <div className="bg-white border border-[#e5eeff] p-4 rounded-xl shadow-xs flex flex-col justify-between">
                    <p className="text-xs text-[#757682] font-medium mb-1">إجمالي مكاتب المحاماة</p>
                    <p className="text-2xl sm:text-3xl font-bold text-[#0b1c30]">
                      {reportsData?.totalOffices ?? 0}
                    </p>
                    <p className="text-[11px] text-[#757682] mt-2">مكتب ومؤسسة معتمدة</p>
                  </div>
                </div>

                {/* 2 Big Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-7 bg-white border border-[#e5eeff] rounded-xl p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-sm font-bold text-[#00236f]">منحنى نمو الإيرادات (6 أشهر)</h3>
                        <p className="text-[11px] text-[#757682]">إجمالي المبالغ المحصلة شهرياً بالريال السعودي</p>
                      </div>
                      <Badge variant="outline" className="text-[10px] font-bold border-[#e5eeff] text-[#00236f] bg-[#eff4ff]">
                        آخر 6 أشهر
                      </Badge>
                    </div>

                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={reportsData?.monthlyRevenueTrend || []}
                          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="reportsRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#00236f" stopOpacity={0.25} />
                              <stop offset="95%" stopColor="#00236f" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                          <XAxis dataKey="month" stroke="#757682" fontSize={11} tickLine={false} axisLine={false} />
                          <YAxis stroke="#757682" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}`} />
                          <RechartsTooltip content={<ChartCustomTooltip />} />
                          <Area
                            type="monotone"
                            dataKey="amount"
                            name="الإيرادات (ر.س)"
                            stroke="#00236f"
                            strokeWidth={2.5}
                            fill="url(#reportsRevenueGrad)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-white border border-[#e5eeff] rounded-xl p-5 shadow-xs flex flex-col justify-between">
                    <div className="mb-2">
                      <h3 className="text-sm font-bold text-[#00236f]">توزيع الباقات والاشتراكات</h3>
                      <p className="text-[11px] text-[#757682]">نسبة المكاتب المشتركة بكل باقة</p>
                    </div>

                    <div className="relative h-48 w-full flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={reportsData?.subscriptionDistribution || []}
                            dataKey="count"
                            nameKey="plan_name"
                            cx="50%"
                            cy="50%"
                            innerRadius={55}
                            outerRadius={80}
                            paddingAngle={3}
                          >
                            {(reportsData?.subscriptionDistribution || []).map((_, idx) => (
                              <Cell key={`rep-cell-${idx}`} fill={CHART_PALETTE[idx % CHART_PALETTE.length]} />
                            ))}
                          </Pie>
                          <RechartsTooltip content={<ChartCustomTooltip />} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="space-y-1.5 pt-3 border-t border-[#e5eeff]">
                      {(reportsData?.subscriptionDistribution || []).map((dist, idx) => (
                        <div key={dist.plan_id || idx} className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                              style={{ backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length] }}
                            />
                            <span className="font-semibold text-[#0b1c30]">{dist.plan_name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[#757682]">{dist.count} مكتب</span>
                            <Badge variant="outline" className="text-[10px] py-0 px-1.5 font-mono bg-slate-50 border-slate-200">
                              {dist.percentage}%
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Plans Performance Table */}
                <div className="bg-white border border-[#e5eeff] rounded-xl overflow-hidden shadow-xs">
                  <div className="p-4 border-b border-[#e5eeff] bg-white">
                    <h3 className="text-sm font-bold text-[#00236f]">تفاصيل أداء باقات الاشتراك</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-[#eff4ff] border-b border-[#e5eeff] font-bold text-[#00236f]">
                        <tr>
                          <th className="p-3.5">اسم الباقة</th>
                          <th className="p-3.5">المعرف (Slug)</th>
                          <th className="p-3.5">سعر الباقة</th>
                          <th className="p-3.5">المكاتب المشتركة</th>
                          <th className="p-3.5">حصة الذكاء الاصطناعي</th>
                          <th className="p-3.5">نسبة الانتشار</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e5eeff] text-[#0b1c30]">
                        {plans.map((p) => {
                          const dist = (reportsData?.subscriptionDistribution || []).find((d) => d.plan_id === p.id);
                          return (
                            <tr key={p.id} className="hover:bg-[#f8f9ff] transition-colors">
                              <td className="p-3.5 font-bold">{p.name}</td>
                              <td className="p-3.5 font-mono text-[#757682]">{p.slug}</td>
                              <td className="p-3.5 font-bold text-[#00236f]">{p.price ? `${p.price} ر.س` : 'مخصص'}</td>
                              <td className="p-3.5">{p.office_count ?? 0} مكتب</td>
                              <td className="p-3.5">
                                <Badge variant="outline" className="text-[10px] border-slate-200 bg-slate-50 text-[#444651]">
                                  {p.ai_quota_limit} تحليل / شهر
                                </Badge>
                              </td>
                              <td className="p-3.5">
                                <Badge variant="outline" className="text-[10px] bg-[#eff4ff] text-[#00236f] border-[#dce1ff]">
                                  {dist?.percentage ?? 0}%
                                </Badge>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 7: AUDIT LOG */}
            {currentSection === 'audit' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Header */}
                <div className="bg-white rounded-xl shadow-xs p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-[#e5eeff]">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-lg bg-[#dce1ff] flex items-center justify-center text-[#00236f] shadow-xs">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-bold text-[#00236f]">
                        سجل أحداث المنصة (Audit Log)
                      </h1>
                      <p className="text-xs text-[#757682] mt-0.5">
                        تتبع وتدقيق العمليات الإدارية الحساسة، التعديلات على الاشتراكات، وحركات المكاتب
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    {/* Office filter selector */}
                    <div className="flex items-center gap-2 flex-1 sm:flex-initial">
                      <Filter className="w-4 h-4 text-[#757682] shrink-0" />
                      <select
                        value={auditOfficeFilter}
                        onChange={(e) => {
                          const val = e.target.value;
                          setAuditOfficeFilter(val);
                          fetchAuditLogs(1, val);
                        }}
                        className="text-xs border border-slate-200 rounded-lg bg-white p-2 focus:border-[#00236f] w-full sm:w-56"
                      >
                        <option value="all">جميع المكاتب (الكل)</option>
                        {admins.map((adm) => (
                          <option key={adm.id} value={adm.id}>
                            {adm.office_name || adm.username}
                          </option>
                        ))}
                      </select>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fetchAuditLogs(auditPage, auditOfficeFilter)}
                      disabled={isLoadingAudit}
                      className="gap-2 text-xs border-slate-200 bg-slate-100 hover:bg-slate-200 text-[#0b1c30] rounded-xl font-semibold cursor-pointer h-10 shrink-0"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingAudit ? 'animate-spin' : ''}`} />
                      تحديث
                    </Button>
                  </div>
                </div>

                {/* Audit Table */}
                <div className="bg-white border border-[#e5eeff] rounded-xl shadow-xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-[#eff4ff] border-b border-[#e5eeff] font-bold text-[#00236f]">
                        <tr>
                          <th className="p-3.5">الفاعل (المشرف)</th>
                          <th className="p-3.5">نوع الإجراء</th>
                          <th className="p-3.5">المكتب المعني</th>
                          <th className="p-3.5">تفاصيل الحدث</th>
                          <th className="p-3.5">التاريخ والوقت</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e5eeff] font-medium text-[#0b1c30]">
                        {isLoadingAudit ? (
                          <tr>
                            <td colSpan={5} className="text-center p-8 text-[#757682]">
                              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#00236f] mx-auto mb-2" />
                              جارٍ تحميل سجل الأحداث...
                            </td>
                          </tr>
                        ) : auditLogs.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="text-center p-8 text-[#757682]">
                              لا توجد أحداث مسجلة في هذا النطاق حالياً.
                            </td>
                          </tr>
                        ) : (
                          auditLogs.map((log) => {
                            const act = formatAuditAction(log.action);
                            const matchedOffice = log.target_office_id
                              ? admins.find((a) => a.id === log.target_office_id)
                              : null;

                            return (
                              <tr key={log.id} className="hover:bg-[#f8f9ff] transition-colors">
                                <td className="p-3.5">
                                  <div className="font-bold text-[#0b1c30]">
                                    {log.actor_username || 'مشرف المنصة'}
                                  </div>
                                  <div className="text-[10px] text-[#757682] font-mono">
                                    {log.actor_id}
                                  </div>
                                </td>

                                <td className="p-3.5">
                                  <Badge variant="outline" className={`font-bold text-[10px] ${act.badgeClass}`}>
                                    {act.label}
                                  </Badge>
                                </td>

                                <td className="p-3.5">
                                  {matchedOffice ? (
                                    <div>
                                      <div className="font-bold text-[#0b1c30]">
                                        {matchedOffice.office_name}
                                      </div>
                                      <div className="text-[10px] text-[#757682] font-mono">
                                        {matchedOffice.username}
                                      </div>
                                    </div>
                                  ) : log.target_office_id ? (
                                    <span className="font-mono text-[10px] text-[#757682]">
                                      {log.target_office_id}
                                    </span>
                                  ) : (
                                    <span className="text-[#757682]">—</span>
                                  )}
                                </td>

                                <td className="p-3.5 text-[#444651] max-w-xs truncate">
                                  {renderAuditDetails(log.details)}
                                </td>

                                <td className="p-3.5 text-[#757682] text-[11px] whitespace-nowrap">
                                  {formatDateTimeDisplay(log.created_at)}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Controls */}
                  {auditTotalPages > 1 && (
                    <div className="p-3.5 border-t border-[#e5eeff] flex items-center justify-between text-xs text-[#757682] bg-white">
                      <span>
                        صفحة {auditPage} من {auditTotalPages} (إجمالي {auditTotal} حدث)
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={auditPage <= 1 || isLoadingAudit}
                          onClick={() => fetchAuditLogs(auditPage - 1, auditOfficeFilter)}
                          className="h-8 text-xs gap-1 border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                          السابق
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={auditPage >= auditTotalPages || isLoadingAudit}
                          onClick={() => fetchAuditLogs(auditPage + 1, auditOfficeFilter)}
                          className="h-8 text-xs gap-1 border-slate-200 bg-slate-50 hover:bg-slate-100 cursor-pointer"
                        >
                          التالي
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SECTION 4: SETTINGS */}
            {currentSection === 'settings' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white border border-[#e5eeff] p-5 rounded-xl shadow-xs">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-[#eff4ff] border border-[#dce1ff] flex items-center justify-center text-[#00236f]">
                      <SlidersHorizontal className="w-6 h-6" />
                    </div>
                    <div>
                      <h1 className="text-xl sm:text-2xl font-bold text-[#0b1c30]">
                        إعدادات المنصة العامة (Platform Settings)
                      </h1>
                      <p className="text-xs text-slate-500 mt-0.5">
                        تهيئة الخصائص التشغيلية، روابط التفعيل، والتواصل المؤسسي للدعم الفني
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={fetchSettings}
                    disabled={isLoadingSettings}
                    className="gap-2 text-xs border-[#dce1ff] text-[#00236f] hover:bg-[#eff4ff] font-semibold"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isLoadingSettings ? 'animate-spin' : ''}`} />
                    إعادة تحميل
                  </Button>
                </div>

                {/* Database Connection Test Card */}
                <div className="bg-white border border-[#e5eeff] rounded-xl p-6 shadow-xs max-w-2xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#eff4ff] text-[#00236f] flex items-center justify-center shrink-0">
                        <Database className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#0b1c30]">فحص اتصال قاعدة البيانات (Database Check)</h3>
                        <p className="text-xs text-slate-500">
                          التحقق الفوري من سلامة الربط بقاعدة بيانات Supabase PostgreSQL وزمن الاستجابة
                        </p>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isTestingDb}
                      onClick={handleTestDbConnection}
                      className="gap-2 text-xs font-bold border-[#00236f]/30 text-[#00236f] hover:bg-[#eff4ff] shrink-0"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isTestingDb ? 'animate-spin' : ''}`} />
                      <span>{isTestingDb ? 'جارٍ الفحص...' : 'فحص الاتصال الآن ⚡'}</span>
                    </Button>
                  </div>

                  {dbTestResult && (
                    <div
                      className={`p-4 rounded-xl border text-xs space-y-2.5 transition-all ${
                        dbTestResult.connected
                          ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                          : 'bg-rose-50/80 border-rose-200 text-rose-800'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 font-bold text-sm">
                          {dbTestResult.connected ? (
                            <>
                              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                              <span>قاعدة البيانات متصلة وتعمل بصورة ممتازة ✓</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="w-5 h-5 text-rose-600" />
                              <span>تعذر الاتصال بقاعدة البيانات ✕</span>
                            </>
                          )}
                        </div>
                        {dbTestResult.latencyMs !== undefined && (
                          <Badge
                            variant="outline"
                            className={`text-[11px] font-mono ${
                              dbTestResult.connected
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                : 'bg-rose-100 text-rose-800 border-rose-300'
                            }`}
                          >
                            {dbTestResult.latencyMs} ms
                          </Badge>
                        )}
                      </div>

                      <p className="text-xs leading-relaxed">
                        {dbTestResult.message || dbTestResult.error}
                      </p>

                      {dbTestResult.host && (
                        <div className="pt-2 border-t border-slate-200/60 flex items-center gap-4 text-[11px] text-slate-500 font-mono">
                          <span>الخادم: {dbTestResult.host}</span>
                          {dbTestResult.tableName && <span>الجدول الأساسي: {dbTestResult.tableName}</span>}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Form Card */}
                <div className="bg-white border border-[#e5eeff] rounded-xl p-6 shadow-xs max-w-2xl">
                  <form onSubmit={handleSaveSettings} className="space-y-5">
                    {/* Expiry hours */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-[#0b1c30]">
                        صلاحية روابط تفعيل حسابات المحامين (بالساعات) *
                      </Label>
                      <Input
                        type="number"
                        min={1}
                        max={720}
                        required
                        value={settingsForm.activation_link_expiry_hours}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            activation_link_expiry_hours: Math.max(1, Number(e.target.value) || 48),
                          })
                        }
                        className="text-xs h-9 font-mono max-w-xs border-slate-200 focus:border-[#00236f]"
                      />
                      <p className="text-[11px] text-slate-500">
                        المدة الزمنية المتاحة للأعضاء الجدد لتأكيد وتفعيل حساباتهم بعد إرسال دعوة التفعيل عبر البريد الإلكتروني (الافتراضي: 48 ساعة).
                      </p>
                    </div>

                    {/* Registration toggle */}
                    <div className="p-3.5 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] space-y-1">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settingsForm.new_office_registration_enabled}
                          onChange={(e) =>
                            setSettingsForm({
                              ...settingsForm,
                              new_office_registration_enabled: e.target.checked,
                            })
                          }
                          className="w-4 h-4 rounded border-slate-300 text-[#00236f] focus:ring-[#00236f]"
                        />
                        <span className="text-xs font-bold text-[#0b1c30]">
                          السماح بالتسجيل الذاتي للمكاتب الجديدة
                        </span>
                      </label>
                      <p className="text-[11px] text-slate-500 pr-7">
                        عند التعطيل، يقتصر إنشاء مكاتب المحاماة الجديدة على المشرف العام حصراً من خلال هذه البوابة.
                      </p>
                    </div>

                    {/* Support Contact Email */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-[#0b1c30]">
                        البريد الإلكتروني للدعم الفني للمنصة
                      </Label>
                      <Input
                        type="email"
                        placeholder="support@example.com"
                        value={settingsForm.support_contact_email}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            support_contact_email: e.target.value,
                          })
                        }
                        className="text-xs h-9 border-slate-200 focus:border-[#00236f]"
                      />
                      <p className="text-[11px] text-slate-500">
                        البريد الذي يظهر لمكاتب المحاماة عند طلب المساعدة الفنية أو الاستفسارات.
                      </p>
                    </div>

                    {/* Support Contact Phone */}
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-[#0b1c30]">
                        رقم هاتف / واتساب الدعم الفني للمنصة
                      </Label>
                      <Input
                        type="text"
                        placeholder="+966500000000"
                        value={settingsForm.support_contact_phone}
                        onChange={(e) =>
                          setSettingsForm({
                            ...settingsForm,
                            support_contact_phone: e.target.value,
                          })
                        }
                        className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                      />
                      <p className="text-[11px] text-slate-500">
                        قناة التواصل السريع لحل المشكلات الطارئة والاستفسارات العاجلة.
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#e5eeff] flex items-center justify-end">
                      <Button
                        type="submit"
                        disabled={isSavingSettings}
                        className="gap-2 text-xs font-bold bg-[#00236f] hover:bg-[#15388c] text-white rounded-xl shadow-xs px-5 h-10"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {isSavingSettings ? 'جارٍ الحفظ...' : 'حفظ إعدادات المنصة'}
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            )}

          </div>
        </main>
      </div>

      {/* Add Office Admin Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-[#e5eeff] rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#e5eeff] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#eff4ff] text-[#00236f] flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#00236f]">إضافة مكتب محاماة واشتراك جديد</h3>
                  <p className="text-[11px] text-slate-500">إنشاء حساب مسؤول جديد وربطه بباقة اشتراك</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-4 text-xs">
              <div className="space-y-1">
                <Label className="text-xs font-bold text-[#0b1c30]">اسم مكتب المحاماة *</Label>
                <Input
                  required
                  placeholder="مثال: مكتب النور للمحاماة والاستشارات"
                  value={formData.office_name}
                  onChange={(e) => setFormData({ ...formData, office_name: e.target.value })}
                  className="text-xs h-9 border-slate-200 focus:border-[#00236f]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">اسم المستخدم للأدمن *</Label>
                  <Input
                    required
                    placeholder="admin_office"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">كلمة المرور *</Label>
                  <Input
                    required
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">اسم المشرف المسؤول</Label>
                  <Input
                    placeholder="أ. محمد أحمد"
                    value={formData.display_name}
                    onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                    className="text-xs h-9 border-slate-200 focus:border-[#00236f]"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">البريد الإلكتروني</Label>
                  <Input
                    type="email"
                    placeholder="office@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="text-xs h-9 border-slate-200 focus:border-[#00236f]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">باقة الاشتراك *</Label>
                  <select
                    value={formData.plan_id}
                    onChange={(e) => handlePlanChange(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg bg-white p-2 focus:ring-1 focus:ring-[#00236f] focus:border-[#00236f]"
                  >
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.price ? `${p.price} - ` : ''}{p.ai_quota_limit} تحليل)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">دورة الفوترة</Label>
                  <select
                    value={formData.billing_cycle}
                    onChange={(e) => setFormData({ ...formData, billing_cycle: e.target.value as any })}
                    className="w-full text-xs border border-slate-200 rounded-lg bg-white p-2 focus:ring-1 focus:ring-[#00236f] focus:border-[#00236f]"
                  >
                    <option value="annual">سنوية (سنة كاملة)</option>
                    <option value="monthly">شهرية</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">تاريخ انتهاء الاشتراك *</Label>
                  <Input
                    type="date"
                    required
                    value={formData.subscription_end_date}
                    onChange={(e) => setFormData({ ...formData, subscription_end_date: e.target.value })}
                    className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">رقم الهاتف للتواصل</Label>
                  <Input
                    placeholder="+966500000000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                  />
                </div>
              </div>

              {/* Custom AI Quota Override toggle */}
              <div className="p-3 bg-[#f8f9ff] rounded-xl border border-[#e5eeff] space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#0b1c30]">تخصيص حصة الذكاء الاصطناعي لهذا المكتب</span>
                    <p className="text-[10px] text-slate-500">
                      تجاوز الحصة الافتراضية للباقة ({plans.find((p) => p.id === formData.plan_id)?.ai_quota_limit ?? 100} تحليل)
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.isCustomQuota}
                    onChange={(e) => handleCustomQuotaToggle(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#00236f] focus:ring-[#00236f] cursor-pointer"
                  />
                </div>

                {formData.isCustomQuota && (
                  <div className="pt-2 border-t border-[#e5eeff]">
                    <Label className="text-xs font-bold text-[#0b1c30]">حصة التحليلات الشهرية المخصصة *</Label>
                    <Input
                      type="number"
                      min={0}
                      placeholder="مثال: 300"
                      value={formData.ai_quota_limit_override}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          ai_quota_limit_override: e.target.value,
                          ai_quota_limit: Number(e.target.value) || 0,
                        })
                      }
                      className="text-xs h-8 font-mono mt-1 border-slate-200 focus:border-[#00236f]"
                    />
                  </div>
                )}
              </div>

              {/* Legal & Billing Details */}
              <div className="p-3 bg-[#f8f9ff] rounded-xl border border-[#e5eeff] space-y-3">
                <div className="font-bold text-[#0b1c30] text-xs">بيانات السجل التجاري والفوترة للمكتب</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-[#0b1c30]">رقم السجل التجاري</Label>
                    <Input
                      placeholder="1010XXXXXX"
                      value={formData.commercial_registration_number}
                      onChange={(e) => setFormData({ ...formData, commercial_registration_number: e.target.value })}
                      className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                      dir="ltr"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-[#0b1c30]">عنوان المكتب / المقر</Label>
                    <Input
                      placeholder="الرياض - حي العليا - طريق الملك فهد"
                      value={formData.office_address}
                      onChange={(e) => setFormData({ ...formData, office_address: e.target.value })}
                      className="text-xs h-9 border-slate-200 focus:border-[#00236f]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-[#0b1c30]">اسم مسؤول الفوترة</Label>
                    <Input
                      placeholder="أ. عبد الله المحاسب"
                      value={formData.billing_contact_name}
                      onChange={(e) => setFormData({ ...formData, billing_contact_name: e.target.value })}
                      className="text-xs h-9 border-slate-200 focus:border-[#00236f]"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-[#0b1c30]">هاتف الفوترة</Label>
                    <Input
                      placeholder="05XXXXXXXX"
                      value={formData.billing_contact_phone}
                      onChange={(e) => setFormData({ ...formData, billing_contact_phone: e.target.value })}
                      className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                      dir="ltr"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-[#0b1c30]">بريد الفوترة</Label>
                    <Input
                      type="email"
                      placeholder="billing@lawfirm.sa"
                      value={formData.billing_contact_email}
                      onChange={(e) => setFormData({ ...formData, billing_contact_email: e.target.value })}
                      className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-bold text-[#0b1c30]">ملاحظات الاشتراك / العقد</Label>
                <Textarea
                  placeholder="أي شروط خاصة أو ملاحظات إدارية..."
                  value={formData.subscription_notes}
                  onChange={(e) => setFormData({ ...formData, subscription_notes: e.target.value })}
                  className="text-xs min-h-[60px] border-slate-200 focus:border-[#00236f]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#e5eeff]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddModalOpen(false)}
                  className="text-xs border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl font-semibold px-4 h-9 cursor-pointer"
                >
                  إلغاء
                </Button>
                <Button type="submit" className="text-xs font-bold gap-1.5 bg-[#00236f] hover:bg-[#15388c] text-white rounded-xl shadow-xs px-5 h-9 cursor-pointer">
                  <UserPlus className="w-4 h-4" />
                  إنشاء الحساب وتفعيل الاشتراك
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Office Admin Modal */}
      {isEditModalOpen && selectedAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-[#e5eeff] rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#e5eeff] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#eff4ff] text-[#00236f] flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#00236f]">
                    تعديل مكتب: {selectedAdmin.office_name} ({selectedAdmin.username})
                  </h3>
                  <p className="text-[11px] text-slate-500">تحديث بيانات المكتب وحصة الاستخدام وحالة الاشتراك</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateAdmin} className="space-y-4 text-xs">
              <div className="space-y-1">
                <Label className="text-xs font-bold text-[#0b1c30]">اسم مكتب المحاماة *</Label>
                <Input
                  required
                  value={formData.office_name}
                  onChange={(e) => setFormData({ ...formData, office_name: e.target.value })}
                  className="text-xs h-9 border-slate-200 focus:border-[#00236f]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">اسم المشرف المسؤول</Label>
                  <Input
                    value={formData.display_name}
                    onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                    className="text-xs h-9 border-slate-200 focus:border-[#00236f]"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">تغيير كلمة المرور (اختياري)</Label>
                  <Input
                    type="password"
                    placeholder="اتركه فارغاً دون تغيير"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">باقة الاشتراك</Label>
                  <select
                    value={formData.plan_id}
                    onChange={(e) => handlePlanChange(e.target.value)}
                    className="w-full text-xs border border-slate-200 rounded-lg bg-white p-2 focus:ring-1 focus:ring-[#00236f] focus:border-[#00236f]"
                  >
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.price ? `${p.price} - ` : ''}{p.ai_quota_limit} تحليل)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">دورة الفوترة</Label>
                  <select
                    value={formData.billing_cycle}
                    onChange={(e) => setFormData({ ...formData, billing_cycle: e.target.value as any })}
                    className="w-full text-xs border border-slate-200 rounded-lg bg-white p-2 focus:ring-1 focus:ring-[#00236f] focus:border-[#00236f]"
                  >
                    <option value="annual">سنوية</option>
                    <option value="monthly">شهرية</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">تاريخ انتهاء الاشتراك</Label>
                  <Input
                    type="date"
                    value={formData.subscription_end_date}
                    onChange={(e) => setFormData({ ...formData, subscription_end_date: e.target.value })}
                    className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">الهاتف</Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                  />
                </div>
              </div>

              {/* Custom Quota Override */}
              <div className="p-3 bg-[#f8f9ff] rounded-xl border border-[#e5eeff] space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#0b1c30]">تخصيص حصة الذكاء الاصطناعي لهذا المكتب</span>
                    <p className="text-[10px] text-slate-500">
                      تجاوز الحصة الافتراضية للباقة ({plans.find((p) => p.id === formData.plan_id)?.ai_quota_limit ?? 100} تحليل)
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.isCustomQuota}
                    onChange={(e) => handleCustomQuotaToggle(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#00236f] focus:ring-[#00236f] cursor-pointer"
                  />
                </div>

                {formData.isCustomQuota && (
                  <div className="pt-2 border-t border-[#e5eeff]">
                    <Label className="text-xs font-bold text-[#0b1c30]">حصة التحليلات الشهرية المخصصة *</Label>
                    <Input
                      type="number"
                      min={0}
                      placeholder="مثال: 300"
                      value={formData.ai_quota_limit_override}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          ai_quota_limit_override: e.target.value,
                          ai_quota_limit: Number(e.target.value) || 0,
                        })
                      }
                      className="text-xs h-8 font-mono mt-1 border-slate-200 focus:border-[#00236f]"
                    />
                  </div>
                )}
              </div>

              {/* Legal & Billing Details */}
              <div className="p-3 bg-[#f8f9ff] rounded-xl border border-[#e5eeff] space-y-3">
                <div className="font-bold text-[#0b1c30] text-xs">بيانات السجل التجاري والفوترة للمكتب</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-[#0b1c30]">رقم السجل التجاري</Label>
                    <Input
                      placeholder="1010XXXXXX"
                      value={formData.commercial_registration_number}
                      onChange={(e) => setFormData({ ...formData, commercial_registration_number: e.target.value })}
                      className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                      dir="ltr"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-[#0b1c30]">عنوان المكتب / المقر</Label>
                    <Input
                      placeholder="الرياض - حي العليا - طريق الملك فهد"
                      value={formData.office_address}
                      onChange={(e) => setFormData({ ...formData, office_address: e.target.value })}
                      className="text-xs h-9 border-slate-200 focus:border-[#00236f]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-[#0b1c30]">اسم مسؤول الفوترة</Label>
                    <Input
                      placeholder="أ. عبد الله المحاسب"
                      value={formData.billing_contact_name}
                      onChange={(e) => setFormData({ ...formData, billing_contact_name: e.target.value })}
                      className="text-xs h-9 border-slate-200 focus:border-[#00236f]"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-[#0b1c30]">هاتف الفوترة</Label>
                    <Input
                      placeholder="05XXXXXXXX"
                      value={formData.billing_contact_phone}
                      onChange={(e) => setFormData({ ...formData, billing_contact_phone: e.target.value })}
                      className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                      dir="ltr"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs font-bold text-[#0b1c30]">بريد الفوترة</Label>
                    <Input
                      type="email"
                      placeholder="billing@lawfirm.sa"
                      value={formData.billing_contact_email}
                      onChange={(e) => setFormData({ ...formData, billing_contact_email: e.target.value })}
                      className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-bold text-[#0b1c30]">ملاحظات الاشتراك</Label>
                <Textarea
                  value={formData.subscription_notes}
                  onChange={(e) => setFormData({ ...formData, subscription_notes: e.target.value })}
                  className="text-xs min-h-[60px] border-slate-200 focus:border-[#00236f]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#e5eeff]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditModalOpen(false)}
                  className="text-xs border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl font-semibold px-4 h-9 cursor-pointer"
                >
                  إلغاء
                </Button>
                <Button type="submit" className="text-xs font-bold gap-1.5 bg-[#00236f] hover:bg-[#15388c] text-white rounded-xl shadow-xs px-5 h-9 cursor-pointer">
                  <CheckCircle2 className="w-4 h-4" />
                  حفظ التعديلات
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Subscription Plan Modal */}
      {isAddPlanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-[#e5eeff] rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#e5eeff] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#eff4ff] text-[#00236f] flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#00236f]">إنشاء باقة اشتراك جديدة</h3>
                  <p className="text-[11px] text-slate-500">تحديد معايير التسعير، حصة التحليلات والميزات</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddPlanModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePlan} className="space-y-4 text-xs">
              <div className="space-y-1">
                <Label className="text-xs font-bold text-[#0b1c30]">اسم الباقة (بالعربية) *</Label>
                <Input
                  required
                  placeholder="مثال: الباقة الفضية / الأساسية"
                  value={planFormData.name}
                  onChange={(e) => setPlanFormData({ ...planFormData, name: e.target.value })}
                  className="text-xs h-9 border-slate-200 focus:border-[#00236f]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">معرّف الباقة الإنجليزي (Slug) *</Label>
                  <Input
                    required
                    placeholder="basic / silver / enterprise"
                    value={planFormData.slug}
                    onChange={(e) => setPlanFormData({ ...planFormData, slug: e.target.value })}
                    className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">السعر للعرض (ر.س)</Label>
                  <Input
                    placeholder="199"
                    value={planFormData.price}
                    onChange={(e) => setPlanFormData({ ...planFormData, price: e.target.value })}
                    className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-bold text-[#0b1c30]">حصة تحليلات الذكاء الاصطناعي الافتراضية *</Label>
                <Input
                  type="number"
                  required
                  min={0}
                  placeholder="100"
                  value={planFormData.ai_quota_limit}
                  onChange={(e) => setPlanFormData({ ...planFormData, ai_quota_limit: Number(e.target.value) })}
                  className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-[#e5eeff]">
                <Label className="text-xs font-bold text-[#0b1c30]">ميزات وخصائص الباقة:</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] cursor-pointer hover:bg-[#eff4ff] transition-colors">
                    <input
                      type="checkbox"
                      checked={planFormData.features.google_sheets_export ?? true}
                      onChange={(e) =>
                        setPlanFormData({
                          ...planFormData,
                          features: { ...planFormData.features, google_sheets_export: e.target.checked },
                        })
                      }
                      className="rounded border-slate-300 text-[#00236f] focus:ring-[#00236f] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-[#0b1c30]">تصدير Google Sheets المباشر</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] cursor-pointer hover:bg-[#eff4ff] transition-colors">
                    <input
                      type="checkbox"
                      checked={planFormData.features.whatsapp_reminders ?? false}
                      onChange={(e) =>
                        setPlanFormData({
                          ...planFormData,
                          features: { ...planFormData.features, whatsapp_reminders: e.target.checked },
                        })
                      }
                      className="rounded border-slate-300 text-[#00236f] focus:ring-[#00236f] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-[#0b1c30]">تذكيرات ورسائل واتساب</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] cursor-pointer hover:bg-[#eff4ff] transition-colors">
                    <input
                      type="checkbox"
                      checked={planFormData.features.ai_assistant ?? true}
                      onChange={(e) =>
                        setPlanFormData({
                          ...planFormData,
                          features: { ...planFormData.features, ai_assistant: e.target.checked },
                        })
                      }
                      className="rounded border-slate-300 text-[#00236f] focus:ring-[#00236f] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-[#0b1c30]">المساعد القانوني الذكي</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] cursor-pointer hover:bg-[#eff4ff] transition-colors">
                    <input
                      type="checkbox"
                      checked={planFormData.features.court_session_analytics ?? false}
                      onChange={(e) =>
                        setPlanFormData({
                          ...planFormData,
                          features: { ...planFormData.features, court_session_analytics: e.target.checked },
                        })
                      }
                      className="rounded border-slate-300 text-[#00236f] focus:ring-[#00236f] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-[#0b1c30]">إحصائيات وتحليلات الجلسات</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] cursor-pointer hover:bg-[#eff4ff] transition-colors">
                    <input
                      type="checkbox"
                      checked={planFormData.features.custom_branding ?? false}
                      onChange={(e) =>
                        setPlanFormData({
                          ...planFormData,
                          features: { ...planFormData.features, custom_branding: e.target.checked },
                        })
                      }
                      className="rounded border-slate-300 text-[#00236f] focus:ring-[#00236f] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-[#0b1c30]">تخصيص الهوية والشعار</span>
                  </label>

                  <div className="space-y-1 p-2 rounded-xl border border-[#e5eeff] bg-[#f8f9ff]">
                    <Label className="text-[11px] font-semibold text-[#0b1c30]">الحد الأقصى للمستخدمين</Label>
                    <Input
                      type="number"
                      min={1}
                      placeholder="10"
                      value={planFormData.features.max_members ?? 10}
                      onChange={(e) =>
                        setPlanFormData({
                          ...planFormData,
                          features: { ...planFormData.features, max_members: Number(e.target.value) },
                        })
                      }
                      className="text-xs h-7 font-mono border-slate-200 focus:border-[#00236f]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#e5eeff]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddPlanModalOpen(false)}
                  className="text-xs border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl font-semibold px-4 h-9 cursor-pointer"
                >
                  إلغاء
                </Button>
                <Button type="submit" className="text-xs font-bold gap-1.5 bg-[#00236f] hover:bg-[#15388c] text-white rounded-xl shadow-xs px-5 h-9 cursor-pointer">
                  <Plus className="w-4 h-4" />
                  إنشاء الباقة
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Subscription Plan Modal */}
      {isEditPlanModalOpen && selectedPlanForEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-[#e5eeff] rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#e5eeff] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#eff4ff] text-[#00236f] flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#00236f]">
                    تعديل باقة: {selectedPlanForEdit.name}
                  </h3>
                  <p className="text-[11px] text-slate-500">تحديث أسعار الباقة والميزات المرتبطة بها</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditPlanModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdatePlan} className="space-y-4 text-xs">
              <div className="space-y-1">
                <Label className="text-xs font-bold text-[#0b1c30]">اسم الباقة (بالعربية) *</Label>
                <Input
                  required
                  value={planFormData.name}
                  onChange={(e) => setPlanFormData({ ...planFormData, name: e.target.value })}
                  className="text-xs h-9 border-slate-200 focus:border-[#00236f]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">معرّف الباقة (Slug - للقراءة فقط)</Label>
                  <Input
                    disabled
                    value={planFormData.slug}
                    className="text-xs h-9 font-mono bg-slate-100 border-slate-200 text-slate-500"
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs font-bold text-[#0b1c30]">السعر للعرض (ر.س)</Label>
                  <Input
                    placeholder="199"
                    value={planFormData.price}
                    onChange={(e) => setPlanFormData({ ...planFormData, price: e.target.value })}
                    className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-bold text-[#0b1c30]">حصة تحليلات الذكاء الاصطناعي الافتراضية *</Label>
                <Input
                  type="number"
                  required
                  min={0}
                  value={planFormData.ai_quota_limit}
                  onChange={(e) => setPlanFormData({ ...planFormData, ai_quota_limit: Number(e.target.value) })}
                  className="text-xs h-9 font-mono border-slate-200 focus:border-[#00236f]"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-[#e5eeff]">
                <Label className="text-xs font-bold text-[#0b1c30]">ميزات وخصائص الباقة:</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] cursor-pointer hover:bg-[#eff4ff] transition-colors">
                    <input
                      type="checkbox"
                      checked={planFormData.features.google_sheets_export ?? true}
                      onChange={(e) =>
                        setPlanFormData({
                          ...planFormData,
                          features: { ...planFormData.features, google_sheets_export: e.target.checked },
                        })
                      }
                      className="rounded border-slate-300 text-[#00236f] focus:ring-[#00236f] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-[#0b1c30]">تصدير Google Sheets المباشر</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] cursor-pointer hover:bg-[#eff4ff] transition-colors">
                    <input
                      type="checkbox"
                      checked={planFormData.features.whatsapp_reminders ?? false}
                      onChange={(e) =>
                        setPlanFormData({
                          ...planFormData,
                          features: { ...planFormData.features, whatsapp_reminders: e.target.checked },
                        })
                      }
                      className="rounded border-slate-300 text-[#00236f] focus:ring-[#00236f] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-[#0b1c30]">تذكيرات ورسائل واتساب</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] cursor-pointer hover:bg-[#eff4ff] transition-colors">
                    <input
                      type="checkbox"
                      checked={planFormData.features.ai_assistant ?? false}
                      onChange={(e) =>
                        setPlanFormData({
                          ...planFormData,
                          features: { ...planFormData.features, ai_assistant: e.target.checked },
                        })
                      }
                      className="rounded border-slate-300 text-[#00236f] focus:ring-[#00236f] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-[#0b1c30]">المساعد القانوني الذكي</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] cursor-pointer hover:bg-[#eff4ff] transition-colors">
                    <input
                      type="checkbox"
                      checked={planFormData.features.court_session_analytics ?? false}
                      onChange={(e) =>
                        setPlanFormData({
                          ...planFormData,
                          features: { ...planFormData.features, court_session_analytics: e.target.checked },
                        })
                      }
                      className="rounded border-slate-300 text-[#00236f] focus:ring-[#00236f] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-[#0b1c30]">إحصائيات وتحليلات الجلسات</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] cursor-pointer hover:bg-[#eff4ff] transition-colors">
                    <input
                      type="checkbox"
                      checked={planFormData.features.custom_branding ?? false}
                      onChange={(e) =>
                        setPlanFormData({
                          ...planFormData,
                          features: { ...planFormData.features, custom_branding: e.target.checked },
                        })
                      }
                      className="rounded border-slate-300 text-[#00236f] focus:ring-[#00236f] w-4 h-4 cursor-pointer"
                    />
                    <span className="text-[11px] font-semibold text-[#0b1c30]">تخصيص الهوية والشعار</span>
                  </label>

                  <div className="space-y-1 p-2 rounded-xl border border-[#e5eeff] bg-[#f8f9ff]">
                    <Label className="text-[11px] font-semibold text-[#0b1c30]">الحد الأقصى للمستخدمين</Label>
                    <Input
                      type="number"
                      min={1}
                      placeholder="10"
                      value={planFormData.features.max_members ?? 10}
                      onChange={(e) =>
                        setPlanFormData({
                          ...planFormData,
                          features: { ...planFormData.features, max_members: Number(e.target.value) },
                        })
                      }
                      className="text-xs h-7 font-mono border-slate-200 focus:border-[#00236f]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#e5eeff]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditPlanModalOpen(false)}
                  className="text-xs border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl font-semibold px-4 h-9 cursor-pointer"
                >
                  إلغاء
                </Button>
                <Button type="submit" className="text-xs font-bold gap-1.5 bg-[#00236f] hover:bg-[#15388c] text-white rounded-xl shadow-xs px-5 h-9 cursor-pointer">
                  <CheckCircle2 className="w-4 h-4" />
                  حفظ التعديلات
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Payment Modal */}
      {isAddPaymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-[#e5eeff] rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#e5eeff]">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#eff4ff] text-[#00236f] flex items-center justify-center">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#00236f]">تسجيل دفعة جديدة</h3>
                  <p className="text-xs text-slate-500">توثيق معاملة مالية وسداد اشتراك لمكتب محاماة</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddPaymentModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreatePayment} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-[#0b1c30]">مكتب المحاماة المشترك *</Label>
                <select
                  required
                  value={paymentFormData.office_id}
                  onChange={(e) => setPaymentFormData({ ...paymentFormData, office_id: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium text-[#0b1c30] focus:ring-1 focus:ring-[#00236f] focus:border-[#00236f]"
                >
                  <option value="">-- اختر المكتب --</option>
                  {admins.map((adm) => (
                    <option key={adm.id} value={adm.id}>
                      {adm.office_name || adm.username} ({adm.username})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-[#0b1c30]">المبلغ *</Label>
                  <Input
                    type="number"
                    required
                    min={1}
                    step="any"
                    placeholder="مثال: 1500"
                    value={paymentFormData.amount}
                    onChange={(e) => setPaymentFormData({ ...paymentFormData, amount: e.target.value })}
                    className="text-xs h-10 font-mono border-slate-200 focus:border-[#00236f]"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-[#0b1c30]">العملة</Label>
                  <Input
                    value={paymentFormData.currency}
                    onChange={(e) => setPaymentFormData({ ...paymentFormData, currency: e.target.value })}
                    className="text-xs h-10 font-mono border-slate-200 focus:border-[#00236f]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-[#0b1c30]">تاريخ السداد *</Label>
                  <Input
                    type="date"
                    required
                    value={paymentFormData.payment_date}
                    onChange={(e) => setPaymentFormData({ ...paymentFormData, payment_date: e.target.value })}
                    className="text-xs h-10 font-mono border-slate-200 focus:border-[#00236f]"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-bold text-[#0b1c30]">طريقة الدفع *</Label>
                  <select
                    value={paymentFormData.method}
                    onChange={(e) => setPaymentFormData({ ...paymentFormData, method: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium text-[#0b1c30] focus:ring-1 focus:ring-[#00236f] focus:border-[#00236f]"
                  >
                    <option value="bank_transfer">تحويل بنكي</option>
                    <option value="cash">نقدي</option>
                    <option value="credit_card">بطاقة ائتمانية</option>
                    <option value="check">شيك مصدق</option>
                    <option value="other">أخرى</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-[#0b1c30]">حالة السداد *</Label>
                <select
                  value={paymentFormData.status}
                  onChange={(e) => setPaymentFormData({ ...paymentFormData, status: e.target.value as any })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium text-[#0b1c30] focus:ring-1 focus:ring-[#00236f] focus:border-[#00236f]"
                >
                  <option value="paid">مدفوع ومؤكد</option>
                  <option value="pending">قيد الانتظار / معلق</option>
                  <option value="overdue">متأخر</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-[#0b1c30]">ملاحظات / رقم المرجع</Label>
                <Textarea
                  placeholder="رقم الحوالة البنكية، رقم الإيصال، أو تفاصيل أخرى..."
                  value={paymentFormData.notes}
                  onChange={(e) => setPaymentFormData({ ...paymentFormData, notes: e.target.value })}
                  className="text-xs min-h-[70px] resize-none border-slate-200 focus:border-[#00236f]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#e5eeff]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddPaymentModalOpen(false)}
                  className="text-xs border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl font-semibold px-4 h-9 cursor-pointer"
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmittingPayment}
                  className="text-xs font-bold bg-[#00236f] hover:bg-[#15388c] text-white rounded-xl shadow-xs px-5 h-9 cursor-pointer"
                >
                  {isSubmittingPayment ? 'جارٍ التسجيل...' : 'تسجيل الدفعة'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Payment Status Modal */}
      {isEditPaymentModalOpen && selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-[#e5eeff] rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#e5eeff]">
              <div>
                <h3 className="text-base font-bold text-[#00236f]">تعديل حالة الدفعة</h3>
                <p className="text-xs text-slate-500">
                  المكتب: {selectedPayment.office_name} ({Number(selectedPayment.amount).toLocaleString()} {selectedPayment.currency})
                </p>
              </div>
              <button
                onClick={() => setIsEditPaymentModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdatePayment} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-[#0b1c30]">حالة السداد *</Label>
                <select
                  value={editPaymentStatus}
                  onChange={(e) => setEditPaymentStatus(e.target.value as any)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs font-medium text-[#0b1c30] focus:ring-1 focus:ring-[#00236f] focus:border-[#00236f]"
                >
                  <option value="paid">مدفوع ومؤكد</option>
                  <option value="pending">قيد الانتظار / معلق</option>
                  <option value="overdue">متأخر</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-[#0b1c30]">ملاحظات</Label>
                <Textarea
                  value={editPaymentNotes}
                  onChange={(e) => setEditPaymentNotes(e.target.value)}
                  placeholder="ملاحظات حول المعاملة أو التحديث..."
                  className="text-xs min-h-[80px] border-slate-200 focus:border-[#00236f]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#e5eeff]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditPaymentModalOpen(false)}
                  className="text-xs border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl font-semibold px-4 h-9 cursor-pointer"
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmittingPayment}
                  className="text-xs font-bold bg-[#00236f] hover:bg-[#15388c] text-white rounded-xl shadow-xs px-5 h-9 cursor-pointer"
                >
                  {isSubmittingPayment ? 'جارٍ الحفظ...' : 'حفظ التغييرات'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Message Template Modal */}
      {isEditTemplateModalOpen && editingTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-[#e5eeff] rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#e5eeff]">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#eff4ff] text-[#00236f] flex items-center justify-center">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#00236f]">تعديل قالب رسالة</h3>
                  <p className="text-xs text-slate-500">
                    {editingTemplate.name} ({editingTemplate.categoryArabic})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEditTemplateModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditedTemplate} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#0b1c30]">عنوان القالب الافتراضي *</label>
                <Input
                  required
                  value={editingTemplate.title}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, title: e.target.value })}
                  className="text-xs h-9 border-slate-200 focus:border-[#00236f]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#0b1c30]">نص القالب ومحتواه الافتراضي *</label>
                <Textarea
                  required
                  value={editingTemplate.body}
                  onChange={(e) => setEditingTemplate({ ...editingTemplate, body: e.target.value })}
                  className="text-xs min-h-[120px] border-slate-200 focus:border-[#00236f] leading-relaxed"
                />
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-bold text-[#0b1c30] block">المتغيرات المتاحة لهذا القالب:</span>
                <div className="flex flex-wrap gap-1">
                  {editingTemplate.placeholders.map((ph) => (
                    <span key={ph} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {`{{${ph}}}`}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#e5eeff]">
                <label className="text-xs font-bold text-[#0b1c30]">قنوات الإرسال المفعلة افتراضياً:</label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingTemplate.channels.in_app}
                      onChange={(e) =>
                        setEditingTemplate({
                          ...editingTemplate,
                          channels: { ...editingTemplate.channels, in_app: e.target.checked },
                        })
                      }
                      className="w-4 h-4 rounded border-slate-300 text-[#00236f] focus:ring-[#00236f]"
                    />
                    <span className="text-xs font-semibold text-[#0b1c30]">إشعار بالنظام</span>
                  </label>

                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#e5eeff] bg-[#f8f9ff] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingTemplate.channels.whatsapp}
                      onChange={(e) =>
                        setEditingTemplate({
                          ...editingTemplate,
                          channels: { ...editingTemplate.channels, whatsapp: e.target.checked },
                        })
                      }
                      className="w-4 h-4 rounded border-slate-300 text-[#00236f] focus:ring-[#00236f]"
                    />
                    <span className="text-xs font-semibold text-[#0b1c30]">واتساب</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#e5eeff]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditTemplateModalOpen(false)}
                  className="text-xs border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl font-semibold px-4 h-9 cursor-pointer"
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={isSavingTemplate}
                  className="text-xs font-bold bg-[#00236f] hover:bg-[#15388c] text-white rounded-xl shadow-xs px-5 h-9 cursor-pointer"
                >
                  {isSavingTemplate ? 'جارٍ الحفظ...' : 'حفظ تعديلات القالب'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Green API QR Code Scanner Modal */}
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-[#e5eeff] rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#e5eeff]">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0b1c30]">مسح رمز الاستجابة السريعة (QR Code)</h3>
                  <p className="text-xs text-slate-500">ربط نسخة الواتساب عبر Green API</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsQrModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-center">
              {isLoadingQr ? (
                <div className="p-12 space-y-3">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto" />
                  <p className="text-xs text-slate-600">جارٍ جلب رمز QR من خوادم Green API...</p>
                </div>
              ) : qrData?.type === 'alreadyLogged' ? (
                <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3 text-emerald-900">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h4 className="text-sm font-bold">الحساب مقترن ومتصل بالفعل! ✓</h4>
                  <p className="text-xs leading-relaxed">
                    نسخة Green API مقترنة وتعمل بدون انقطاع مع رقم الواتساب:
                    <br />
                    <strong className="text-sm font-mono mt-1 inline-block" dir="ltr">
                      {qrData.phone || greenApiSettings.whatsappNumber || 'مسجل'}
                    </strong>
                  </p>
                </div>
              ) : qrData?.type === 'qrCode' || qrData?.message ? (
                <div className="space-y-4">
                  <div className="p-4 bg-white border-2 border-dashed border-slate-300 rounded-2xl inline-block shadow-inner">
                    {qrData?.message && (qrData.message.startsWith('data:image') || qrData.message.length > 100) ? (
                      <img
                        src={
                          qrData.message.startsWith('data:image')
                            ? qrData.message
                            : `data:image/png;base64,${qrData.message}`
                        }
                        alt="WhatsApp QR Code"
                        className="w-56 h-56 mx-auto rounded-lg object-contain"
                      />
                    ) : (
                      <div className="w-56 h-56 flex flex-col items-center justify-center text-xs text-slate-500 space-y-2 p-2">
                        <QrCode className="w-12 h-12 text-slate-400" />
                        <p>{qrData?.message || 'جارٍ توليد الرمز...'}</p>
                      </div>
                    )}
                  </div>

                  <div className="bg-[#f8f9ff] p-3 rounded-xl border border-[#e5eeff] text-right text-xs space-y-1.5 text-slate-600">
                    <p className="font-bold text-[#00236f]">خطوات الربط من هاتفك:</p>
                    <p>1. افتح تطبيق واتساب على هاتفك.</p>
                    <p>2. اضغط على «الأجهزة المرتبطة (Linked Devices)». </p>
                    <p>3. اضغط «ربط جهاز» ووجّه الكاميرا نحو الرمز أعلاه.</p>
                  </div>
                </div>
              ) : (
                <div className="p-6 bg-rose-50 border border-rose-200 rounded-xl text-rose-900 text-xs space-y-2">
                  <AlertTriangle className="w-8 h-8 text-rose-600 mx-auto" />
                  <p className="font-bold">تعذر استلام رمز QR من مزود الخدمة</p>
                  <p className="text-[11px] text-slate-600">
                    تأكد من صحة الـ Instance ID والـ Token، أو أن النسخة ليست محظورة.
                  </p>
                </div>
              )}

              <div className="pt-2 flex items-center justify-between border-t border-[#e5eeff]">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleFetchQr}
                  disabled={isLoadingQr}
                  className="text-xs border-slate-200 text-[#00236f] hover:bg-[#eff4ff] cursor-pointer gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingQr ? 'animate-spin' : ''}`} />
                  تحديث الرمز
                </Button>

                <Button
                  type="button"
                  onClick={() => setIsQrModalOpen(false)}
                  className="text-xs font-bold bg-[#00236f] text-white rounded-xl shadow-xs px-5 h-9 cursor-pointer"
                >
                  إغلاق
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
