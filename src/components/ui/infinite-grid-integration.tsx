import { useState, useRef, useEffect, useLayoutEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionTemplate,
  useAnimationFrame,
  type MotionValue,
} from 'framer-motion';
import {
  Sun,
  Moon,
  Bell,
  LayoutGrid,
  Layers,
  Users,
  Wallet,
  BarChart3,
  Calendar,
  MessageSquare,
  Handshake,
  Search,
  User,
  Sparkles,
  SlidersHorizontal,
  X,
  ChevronRight,
  ArrowRight,
  LogOut,
  CheckCircle2,
  PauseCircle,
  FileText,
  AlertCircle,
  Plus,
  Map,
  FolderOpen,
  GitCompareArrows,
  List,
  Flame,
  Snowflake,
  Inbox,
  Tags,
  Truck,
  Columns3,
  FileSignature,
  CalendarCheck,
  Calculator,
  XCircle,
  Receipt,
  Coins,
  ArrowDownToLine,
  TrendingDown,
  FileSpreadsheet,
  TrendingUp,
  Activity,
  PieChart,
  CalendarDays,
  CalendarClock,
  ListChecks,
  RefreshCw,
  Send,
  MessagesSquare,
  Megaphone,
  CalendarRange,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlassDock, GlassDockVertical, GlassFilter, type DockIcon } from '@/components/ui/liquid-glass';
import { DashboardHome } from '@/components/ui/dashboard-home';

const ListingsPage = lazy(() =>
  import('@/components/pages/listings').then((m) => ({ default: m.ListingsPage })),
);
const CustomersPage = lazy(() =>
  import('@/components/pages/customers').then((m) => ({ default: m.CustomersPage })),
);
const FinancePage = lazy(() =>
  import('@/components/pages/finance').then((m) => ({ default: m.FinancePage })),
);
const ReportsPage = lazy(() =>
  import('@/components/pages/reports').then((m) => ({ default: m.ReportsPage })),
);
const CalendarPage = lazy(() =>
  import('@/components/pages/calendar').then((m) => ({ default: m.CalendarPage })),
);
const MessagesPage = lazy(() =>
  import('@/components/pages/messages').then((m) => ({ default: m.MessagesPage })),
);
const SearchPage = lazy(() =>
  import('@/components/pages/search').then((m) => ({ default: m.SearchPage })),
);
const ProfilePage = lazy(() =>
  import('@/components/pages/profile').then((m) => ({ default: m.ProfilePage })),
);
import { DashboardHomeSkeleton } from '@/components/pages/skeletons/dashboard-home-skeleton';
import { ListingsSkeleton } from '@/components/pages/skeletons/listings-skeleton';
import { CustomersSkeleton } from '@/components/pages/skeletons/customers-skeleton';
import { FinanceSkeleton } from '@/components/pages/skeletons/finance-skeleton';
import { ReportsSkeleton } from '@/components/pages/skeletons/reports-skeleton';
import { CalendarSkeleton } from '@/components/pages/skeletons/calendar-skeleton';
import { MessagesSkeleton } from '@/components/pages/skeletons/messages-skeleton';
import { SearchSkeleton } from '@/components/pages/skeletons/search-skeleton';
import { ProfileSkeleton } from '@/components/pages/skeletons/profile-skeleton';
import { AssistantModal } from '@/components/ui/assistant/assistant-modal';
import { ModuleSummary } from '@/components/ui/module-summary/module-summary';
import { SUMMARY_ENTRIES } from '@/components/ui/module-summary/summary-config';
import type {
  DeepLink,
  SummaryEntryId,
  ListingsDeepLink,
  CustomersDeepLink,
  FinanceDeepLink,
  ReportsDeepLink,
  ProfileDeepLink,
} from '@/components/ui/module-summary/types';
import { useStore } from '@/lib/store';
import { answerQuery, type AiAnswer } from '@/lib/assistant/ai-answer';
import {
  Dialog,
  buttonGhost,
  buttonDanger,
} from '@/components/ui/dialog';

const GridPattern = ({
  offsetX,
  offsetY,
  size,
}: {
  offsetX: MotionValue<number>;
  offsetY: MotionValue<number>;
  size: number;
}) => {
  return (
    <svg className="w-full h-full">
      <defs>
        <motion.pattern
          id="grid-pattern"
          width={size}
          height={size}
          patternUnits="userSpaceOnUse"
          x={offsetX}
          y={offsetY}
        >
          <path
            d={`M ${size} 0 L 0 0 0 ${size}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            className="text-muted-foreground"
          />
        </motion.pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid-pattern)" />
    </svg>
  );
};

type SubNavItem = {
  key: string;
  label: string;
  icon: React.ReactNode;
  target: string;
  deepLink?: DeepLink;
};

const dockPages: { key: string; alt: string; icon: React.ReactNode }[] = [
  { key: 'overview', alt: 'Gösterge', icon: <LayoutGrid className="w-5 h-5" /> },
  { key: 'listings', alt: 'İlanlar', icon: <Layers className="w-5 h-5" /> },
  { key: 'customers', alt: 'Müşteriler', icon: <Users className="w-5 h-5" /> },
  { key: 'sales', alt: 'Satış', icon: <Handshake className="w-5 h-5" /> },
  { key: 'finance', alt: 'Finans', icon: <Wallet className="w-5 h-5" /> },
  { key: 'reports', alt: 'Raporlar', icon: <BarChart3 className="w-5 h-5" /> },
  { key: 'calendar', alt: 'Takvim', icon: <Calendar className="w-5 h-5" /> },
  { key: 'messages', alt: 'Mesajlar', icon: <MessageSquare className="w-5 h-5" /> },
  { key: 'search', alt: 'Ara', icon: <Search className="w-5 h-5" /> },
  { key: 'profile', alt: 'Profil', icon: <User className="w-5 h-5" /> },
];

const NAV_PAGE_KEYS = new Set([
  'overview',
  'listings',
  'customers',
  'sales',
  'finance',
  'reports',
]);

const DOCK_ICON_KEYS = new Set([
  'overview',
  'listings',
  'customers',
  'finance',
  'calendar',
  'messages',
]);

const navPages = dockPages.filter((p) => NAV_PAGE_KEYS.has(p.key));

const subNav: Record<string, SubNavItem[]> = {
  overview: [
    { key: 'today', label: 'Bugün', icon: <Sun className="w-5 h-5" />, target: 'overview' },
    { key: 'this-week', label: 'Bu hafta', icon: <CalendarRange className="w-5 h-5" />, target: 'overview' },
    { key: 'hot-leads', label: 'Sıcak adaylar', icon: <Flame className="w-5 h-5" />, target: 'customers', deepLink: { filter: 'Sıcak' } },
    { key: 'pending', label: 'Bekleyenler', icon: <AlertCircle className="w-5 h-5" />, target: 'overview' },
    { key: 'team', label: 'Ekip karnesi', icon: <Users className="w-5 h-5" />, target: 'reports', deepLink: { tab: 'Performans' } },
  ],
  listings: [
    { key: 'all', label: 'Tüm arsalar', icon: <List className="w-5 h-5" />, target: 'listings', deepLink: { filter: 'Tümü' } },
    { key: 'active', label: 'Aktif', icon: <CheckCircle2 className="w-5 h-5" />, target: 'listings', deepLink: { filter: 'Aktif' } },
    { key: 'passive', label: 'Pasif', icon: <PauseCircle className="w-5 h-5" />, target: 'listings', deepLink: { filter: 'Pasif' } },
    { key: 'draft', label: 'Taslak', icon: <FileText className="w-5 h-5" />, target: 'listings', deepLink: { filter: 'Taslak' } },
    { key: 'new', label: 'Yeni ilan', icon: <Plus className="w-5 h-5" />, target: 'listings' },
    { key: 'map', label: 'Harita', icon: <Map className="w-5 h-5" />, target: 'listings', deepLink: { view: 'map' } },
    { key: 'docs', label: 'Belge dolabı', icon: <FolderOpen className="w-5 h-5" />, target: 'listings' },
    { key: 'compare', label: 'Karşılaştır', icon: <GitCompareArrows className="w-5 h-5" />, target: 'listings' },
  ],
  customers: [
    { key: 'leads', label: 'Adaylar', icon: <Inbox className="w-5 h-5" />, target: 'customers', deepLink: { filter: 'Tümü' } },
    { key: 'hot', label: 'Sıcak', icon: <Flame className="w-5 h-5" />, target: 'customers', deepLink: { filter: 'Sıcak' } },
    { key: 'warm', label: 'Ilık', icon: <Activity className="w-5 h-5" />, target: 'customers', deepLink: { filter: 'Ilık' } },
    { key: 'cold', label: 'Soğuk', icon: <Snowflake className="w-5 h-5" />, target: 'customers', deepLink: { filter: 'Soğuk' } },
    { key: 'requests', label: 'Talep havuzu', icon: <ListChecks className="w-5 h-5" />, target: 'customers' },
    { key: 'segments', label: 'Segmentler', icon: <Tags className="w-5 h-5" />, target: 'customers' },
    { key: 'suppliers', label: 'Tedarikçiler', icon: <Truck className="w-5 h-5" />, target: 'customers' },
  ],
  sales: [
    { key: 'kanban', label: 'Pano', icon: <Columns3 className="w-5 h-5" />, target: 'sales' },
    { key: 'offers', label: 'Teklifler', icon: <Handshake className="w-5 h-5" />, target: 'sales' },
    { key: 'contracts', label: 'Sözleşmeler', icon: <FileSignature className="w-5 h-5" />, target: 'sales' },
    { key: 'deed', label: 'Tapu randevuları', icon: <CalendarCheck className="w-5 h-5" />, target: 'sales' },
    { key: 'commission', label: 'Komisyon', icon: <Calculator className="w-5 h-5" />, target: 'sales' },
    { key: 'lost', label: 'Kayıp satışlar', icon: <XCircle className="w-5 h-5" />, target: 'sales' },
  ],
  finance: [
    { key: 'overview', label: 'Cari hesap', icon: <Wallet className="w-5 h-5" />, target: 'finance' },
    { key: 'collections', label: 'Tahsilat', icon: <ArrowDownToLine className="w-5 h-5" />, target: 'finance', deepLink: { status: 'Kaparo' } },
    { key: 'commission', label: 'Komisyon', icon: <Coins className="w-5 h-5" />, target: 'finance' },
    { key: 'expenses', label: 'Giderler', icon: <TrendingDown className="w-5 h-5" />, target: 'finance' },
    { key: 'pending', label: 'Bekleyen ödeme', icon: <Receipt className="w-5 h-5" />, target: 'finance', deepLink: { status: 'Teklif' } },
    { key: 'tax', label: 'Vergi/KDV', icon: <FileSpreadsheet className="w-5 h-5" />, target: 'finance' },
  ],
  reports: [
    { key: 'region', label: 'Bölge analizi', icon: <Map className="w-5 h-5" />, target: 'reports', deepLink: { tab: 'Bölge' } },
    { key: 'performance', label: 'İlan performansı', icon: <TrendingUp className="w-5 h-5" />, target: 'reports', deepLink: { tab: 'Performans' } },
    { key: 'sales', label: 'Satış raporu', icon: <BarChart3 className="w-5 h-5" />, target: 'reports', deepLink: { tab: 'Satış' } },
    { key: 'team', label: 'Ekip', icon: <Users className="w-5 h-5" />, target: 'reports', deepLink: { tab: 'Performans' } },
    { key: 'customer', label: 'Müşteri kaynağı', icon: <PieChart className="w-5 h-5" />, target: 'reports', deepLink: { tab: 'Müşteri' } },
    { key: 'export', label: 'Dışa aktar', icon: <FileSpreadsheet className="w-5 h-5" />, target: 'reports' },
  ],
  calendar: [
    { key: 'visits', label: 'Yer gösterimi', icon: <Map className="w-5 h-5" />, target: 'calendar' },
    { key: 'deed', label: 'Tapu randevuları', icon: <CalendarCheck className="w-5 h-5" />, target: 'calendar' },
    { key: 'tasks', label: 'Görevler', icon: <ListChecks className="w-5 h-5" />, target: 'calendar' },
    { key: 'team', label: 'Ekip ajandası', icon: <CalendarDays className="w-5 h-5" />, target: 'calendar' },
    { key: 'reminders', label: 'Hatırlatmalar', icon: <Bell className="w-5 h-5" />, target: 'calendar' },
    { key: 'sync', label: 'Senkron', icon: <RefreshCw className="w-5 h-5" />, target: 'calendar' },
  ],
  messages: [
    { key: 'inbox', label: 'Gelen kutusu', icon: <Inbox className="w-5 h-5" />, target: 'messages' },
    { key: 'active', label: 'Aktif sohbetler', icon: <MessagesSquare className="w-5 h-5" />, target: 'messages' },
    { key: 'templates', label: 'Şablonlar', icon: <FileText className="w-5 h-5" />, target: 'messages' },
    { key: 'auto', label: 'Otomatik yanıt', icon: <CalendarClock className="w-5 h-5" />, target: 'messages' },
    { key: 'broadcast', label: 'Yayın gönder', icon: <Megaphone className="w-5 h-5" />, target: 'messages' },
    { key: 'send', label: 'Yeni mesaj', icon: <Send className="w-5 h-5" />, target: 'messages' },
  ],
};

function MiniBars({
  title,
  data,
}: {
  title: string;
  data: Array<{ label: string; value: number; suffix?: string }>;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="rounded-lg border border-border/40 bg-background/40 p-3">
      <div className="mb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
        {title}
      </div>
      <div className="flex flex-col gap-1.5">
        {data.map((d) => (
          <div key={d.label} className="flex items-center gap-2.5">
            <div className="w-24 truncate text-[11px] text-foreground/75">{d.label}</div>
            <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/[0.06]">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-foreground/45"
                style={{ width: `${(d.value / max) * 100}%` }}
              />
            </div>
            <div className="w-16 text-right text-[11px] tabular-nums text-foreground/85">
              {d.value.toLocaleString('tr-TR')}
              {d.suffix ?? ''}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

type AiSuggestion = {
  label: string;
  icon: React.ReactNode;
  target?: string;
  deepLink?: DeepLink;
};

const AI_STAGES = [
  'Sorgun anlaşılıyor…',
  'Portföy verisi taranıyor…',
  'Sonuç hazırlanıyor…',
];

const AI_SUGGESTIONS: AiSuggestion[] = [
  { label: 'Çanakkale · deniz manzaralı', icon: <Map className="h-3 w-3" />, target: 'listings' },
  { label: '2.000 m² üstü villa imarlı', icon: <Layers className="h-3 w-3" />, target: 'listings' },
  { label: 'Ayvalık zeytinlik · 6.1M altı', icon: <Sparkles className="h-3 w-3" />, target: 'listings' },
  { label: 'Bu hafta eklenen', icon: <Sparkles className="h-3 w-3" />, target: 'listings', deepLink: { filter: 'Aktif' } },
];

const InfiniteGrid = ({
  isDark,
  onToggleTheme,
}: {
  isDark: boolean;
  onToggleTheme: () => void;
}) => {
  const gridSize = 24;
  const speed = 0.35;
  const revealRadius = 240;
  const [accountOpen, setAccountOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());
  const [activeDock, setActiveDock] = useState<string>('overview');
  const [activeSummary, setActiveSummary] = useState<SummaryEntryId | null>(null);
  const [pageDeepLink, setPageDeepLink] = useState<DeepLink | null>(null);
  const [mobileDockOpen, setMobileDockOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [pillHover, setPillHover] = useState(false);
  const [canHover, setCanHover] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const [selectedNav, setSelectedNav] = useState<string | null>(null);
  const [aiSearchExpanded, setAiSearchExpanded] = useState(false);
  const [aiSearchValue, setAiSearchValue] = useState('');
  const aiSearchRef = useRef<HTMLTextAreaElement>(null);
  const statusContentRef = useRef<HTMLSpanElement>(null);
  const [statusContentWidth, setStatusContentWidth] = useState(0);
  const [isMacOs] = useState(() => {
    if (typeof navigator === 'undefined') return false;
    const uaDataPlatform = (navigator as Navigator & { userAgentData?: { platform?: string } })
      .userAgentData?.platform;
    const platform = uaDataPlatform || navigator.platform || navigator.userAgent;
    return /Mac|iPhone|iPad|iPod/i.test(platform);
  });
  const [aiResult, setAiResult] = useState<AiAnswer | null>(null);
  const [aiThinking, setAiThinking] = useState(false);
  const [aiStage, setAiStage] = useState(0);
  const [pageReady, setPageReady] = useState<Record<string, boolean>>({
    overview: true,
  });

  useEffect(() => {
    if (pageDeepLink === null) return;
    const t = setTimeout(() => setPageDeepLink(null), 0);
    return () => clearTimeout(t);
  }, [pageDeepLink]);

  useEffect(() => {
    if (pageReady[activeDock]) return;
    let id2 = 0;
    const id1 = requestAnimationFrame(() => {
      id2 = requestAnimationFrame(() => {
        setPageReady((p) => ({ ...p, [activeDock]: true }));
      });
    });
    return () => {
      cancelAnimationFrame(id1);
      cancelAnimationFrame(id2);
    };
  }, [activeDock, pageReady]);

  const { conversations, resetStore, listings, customers, transactions } = useStore();
  const unreadCount = conversations.filter((c) => c.unread).length;
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const closeNav = useCallback(() => {
    setNavOpen(false);
    setSelectedNav(null);
    setAiSearchExpanded(false);
    setAiSearchValue('');
    setAiResult(null);
    setAiThinking(false);
  }, []);

  const submitAiQuery = useCallback(
    (query: string) => {
      const q = query.trim();
      if (!q) return;
      setAiThinking(true);
      setAiResult(null);
      setAiStage(0);
      const s1 = window.setTimeout(() => setAiStage(1), 480);
      const s2 = window.setTimeout(() => setAiStage(2), 960);
      const done = window.setTimeout(() => {
        setAiResult(answerQuery(q, { listings, customers, transactions }));
        setAiThinking(false);
      }, 1500);
      return () => {
        window.clearTimeout(s1);
        window.clearTimeout(s2);
        window.clearTimeout(done);
      };
    },
    [listings, customers, transactions],
  );

  useEffect(() => {
    const el = aiSearchRef.current;
    if (!el) return;
    if (aiSearchExpanded && aiSearchValue) {
      const prevHeight = el.offsetHeight;
      el.style.height = 'auto';
      const targetHeight = Math.min(el.scrollHeight, 160);
      el.style.height = `${prevHeight}px`;
      void el.offsetHeight;
      el.style.height = `${targetHeight}px`;
    } else {
      el.style.height = '';
    }
  }, [aiSearchExpanded, aiSearchValue]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key?.toLowerCase() !== 'k') return;
      const usingMeta = e.metaKey && !e.ctrlKey && !e.altKey;
      const usingCtrl = e.ctrlKey && !e.metaKey && !e.altKey;
      if (!usingMeta && !usingCtrl) return;
      if (usingMeta && !isMacOs) return;
      if (usingCtrl && isMacOs) return;
      e.preventDefault();
      e.stopPropagation();
      setNotifOpen(false);
      setNavOpen(true);
      setAiSearchExpanded(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const el = aiSearchRef.current;
          if (!el) return;
          el.focus();
          el.select();
        });
      });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMacOs]);

  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedNav) setSelectedNav(null);
        else closeNav();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navOpen, selectedNav, closeNav]);

  useEffect(() => {
    if (!notifOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [notifOpen]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const apply = () => {
      setCanHover(mq.matches);
      if (!mq.matches) setPillHover(false);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  const [signoutOpen, setSignoutOpen] = useState(false);

  const goToProfile = () => {
    setActiveDock('profile');
    setAccountOpen(false);
  };

  const timeLabel = now.toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top } = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - left);
    mouseY.set(e.clientY - top);
  };

  const gridOffsetX = useMotionValue(0);
  const gridOffsetY = useMotionValue(0);

  useAnimationFrame(() => {
    const currentX = gridOffsetX.get();
    const currentY = gridOffsetY.get();
    gridOffsetX.set((currentX + speed) % gridSize);
    gridOffsetY.set((currentY + speed) % gridSize);
  });

  const maskImage = useMotionTemplate`radial-gradient(${revealRadius}px circle at ${mouseX}px ${mouseY}px, black, transparent)`;

  const activePageLabel =
    dockPages.find((p) => p.key === activeDock)?.alt ?? 'Gösterge';

  useLayoutEffect(() => {
    const el = statusContentRef.current;
    if (!el) return;
    const w = el.offsetWidth;
    if (w > 0) setStatusContentWidth(w);
  }, [activePageLabel, timeLabel]);

  useEffect(() => {
    const el = statusContentRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.offsetWidth;
      if (w > 0) setStatusContentWidth((prev) => (prev === w ? prev : w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const dockIcons: DockIcon[] = useMemo(
    () =>
      dockPages
        .filter((p) => DOCK_ICON_KEYS.has(p.key))
        .map((p) => ({
          alt: p.alt,
          label: p.alt,
          icon: p.icon,
          active: activeDock === p.key,
          onClick: () => setActiveDock(p.key),
        })),
    [activeDock],
  );

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className={cn(
        'relative w-full h-screen overflow-hidden bg-background'
      )}
    >
      <GlassFilter />
      <div className="absolute inset-0 z-0 opacity-[0.05]">
        <GridPattern offsetX={gridOffsetX} offsetY={gridOffsetY} size={gridSize} />
      </div>

      <motion.div
        className="absolute inset-0 z-0 opacity-40"
        style={{ maskImage, WebkitMaskImage: maskImage }}
      >
        <GridPattern offsetX={gridOffsetX} offsetY={gridOffsetY} size={gridSize} />
      </motion.div>

      <div className="absolute bottom-6 left-6 z-30 pointer-events-auto flex flex-col items-start gap-3">
        <AnimatePresence>
          {accountOpen && (
            <>
              <motion.div
                key="account-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                onClick={() => setAccountOpen(false)}
                className="fixed inset-0 z-[-1]"
                aria-hidden="true"
              />
              <motion.div
                key="account-menu"
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                role="menu"
                aria-label="Atölye kısayolları"
                className="origin-bottom-left w-[300px] overflow-hidden rounded-xl border border-border bg-background/85 backdrop-blur-xl shadow-2xl"
              >
                <div className="px-4 py-3 border-b border-border/60">
                  <div className="text-sm text-foreground">
                    Seçenekler
                  </div>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  onClick={goToProfile}
                  className="group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-foreground/[0.06] border-b border-border/60"
                >
                  <div className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-stone-700/10 text-sm font-semibold text-stone-800 dark:bg-stone-200/10 dark:text-stone-200">
                    T
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">Hesabım</p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      Tuna Yıldız · Atölye Yöneticisi
                    </p>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 flex-none text-muted-foreground/60 transition-transform group-hover:translate-x-0.5" />
                </button>

                <nav className="p-2 grid grid-cols-1 gap-1.5">
                  <button
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={isDark}
                    onClick={onToggleTheme}
                    className="group flex items-start gap-3 rounded-lg p-2.5 text-left transition-colors hover:bg-foreground/[0.06]"
                  >
                    <div className="flex h-8 w-8 flex-none items-center justify-center rounded-md bg-stone-700/10 text-stone-800 dark:bg-stone-200/10 dark:text-stone-200">
                      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">Ayarlar</p>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {isDark ? 'Açık temaya geç' : 'Koyu temaya geç'}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'mt-1 flex h-4 w-7 flex-none items-center rounded-full border border-border/70 px-0.5 transition-colors',
                        isDark ? 'bg-foreground/80 justify-end' : 'bg-background/40 justify-start'
                      )}
                    >
                      <span
                        className={cn(
                          'h-3 w-3 rounded-full transition-colors',
                          isDark ? 'bg-background' : 'bg-foreground/70'
                        )}
                      />
                    </span>
                  </button>
                </nav>

                <div className="border-t border-border/60" />

                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    setSignoutOpen(true);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-700 dark:text-red-300 hover:bg-red-600/[0.08] transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="flex-1 text-left">Çıkış yap</span>
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        <motion.button
          onClick={() => setAccountOpen((v) => !v)}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          aria-label={accountOpen ? 'Kısayolları kapat' : 'Kısayolları aç'}
          aria-expanded={accountOpen}
          aria-haspopup="menu"
          className="w-11 h-11 rounded-full bg-background/80 backdrop-blur-md border border-border shadow-lg flex items-center justify-center text-foreground hover:bg-background transition-colors"
        >
          <AnimatePresence mode="wait" initial={false}>
            {accountOpen ? (
              <motion.span
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex"
              >
                <X className="w-4 h-4" />
              </motion.span>
            ) : (
              <motion.span
                key="open"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* SVG filter defs — Apple liquid glass refraction */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        style={{ position: 'absolute', pointerEvents: 'none' }}
      >
        <defs>
          <filter
            id="nav-glass-refraction"
            x="-10%"
            y="-10%"
            width="120%"
            height="120%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012 0.018"
              numOctaves={2}
              seed={7}
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="2.5" result="blurredNoise" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="blurredNoise"
              scale="14"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <AnimatePresence>
        {navOpen && (
          <motion.div
            key="nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeNav}
            className="fixed inset-0 z-30 bg-foreground/20 backdrop-blur-sm"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <motion.div
        transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
        animate={{
          borderRadius: navOpen ? 28 : 999,
          opacity: notifOpen ? 0 : 1,
          scale: notifOpen ? 0.92 : 1,
        }}
        className={cn(
          'fixed top-4 left-1/2 z-40 overflow-hidden',
          navOpen
            ? 'glass-panel'
            : 'border border-border/70 bg-background/80 shadow-[0_8px_24px_rgba(80,60,40,0.1),0_0_16px_rgba(80,60,40,0.05)] dark:bg-stone-900/70 dark:shadow-[0_8px_24px_rgba(20,14,10,0.45),0_0_24px_rgba(20,14,10,0.22)]',
          notifOpen ? 'pointer-events-none' : 'pointer-events-auto',
        )}
        style={{
          x: '-50%',
          width: navOpen
            ? 'min(94vw, 580px)'
            : !canHover
              ? 'min(94vw, 500px)'
              : pillHover
                ? 'min(92vw, 500px)'
                : 'min(86vw, 260px)',
          maxHeight: navOpen ? 'calc(100dvh - 2rem)' : undefined,
          transition: 'width 600ms cubic-bezier(0.32, 0.72, 0, 1)',
          ...(!navOpen && {
            backdropFilter: 'blur(14px) saturate(180%)',
            WebkitBackdropFilter: 'blur(14px) saturate(180%)',
          }),
        }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {!navOpen ? (
            <motion.div
              key="pill"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              role="button"
              tabIndex={0}
              aria-label="Hızlı gezinme"
              aria-haspopup="dialog"
              aria-expanded={navOpen}
              onClick={() => setNavOpen(true)}
              onHoverStart={() => {
                if (canHover) setPillHover(true);
              }}
              onHoverEnd={() => {
                if (canHover) setPillHover(false);
              }}
              onFocus={() => {
                if (canHover) setPillHover(true);
              }}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setPillHover(false);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setNavOpen(true);
                }
              }}
              className="flex items-center justify-between gap-2 w-full px-3 sm:px-5 py-2 cursor-pointer hover:bg-foreground/[0.04] focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 transition-colors"
            >
              <div className="flex items-center gap-2.5 flex-none">
                <Sparkles className="w-6 h-6 flex-none" />
                <span className="text-sm font-semibold tracking-tight">sahibinden</span>
              </div>

              <div
                className={cn(
                  'flex items-center overflow-hidden',
                  !canHover && 'flex-1 min-w-0 justify-end',
                )}
                style={
                  canHover
                    ? {
                        width: pillHover ? `${statusContentWidth}px` : '0px',
                        opacity: pillHover ? 1 : 0,
                        transition: pillHover
                          ? 'width 600ms cubic-bezier(0.32, 0.72, 0, 1), opacity 180ms cubic-bezier(0.32, 0.72, 0, 1) 420ms'
                          : 'width 600ms cubic-bezier(0.32, 0.72, 0, 1), opacity 160ms cubic-bezier(0.32, 0.72, 0, 1)',
                      }
                    : undefined
                }
                aria-hidden={canHover && !pillHover}
              >
                <span
                  ref={statusContentRef}
                  aria-label={`Şu an: ${activePageLabel}`}
                  className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/30 pl-2.5 pr-3 py-1.5 backdrop-blur-md whitespace-nowrap"
                >
                  <span className="relative flex h-1.5 w-1.5 flex-none">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60 animate-ping" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                  </span>
                  <span className="text-xs leading-none">
                    <span className="text-muted-foreground">Şu an: </span>
                    <span className="font-medium text-foreground">{activePageLabel}</span>
                  </span>
                  <span className="h-3 w-px bg-border/70 flex-none" aria-hidden="true" />
                  <span className="font-mono text-xs tabular-nums tracking-wider text-muted-foreground">
                    {timeLabel}
                  </span>
                </span>
              </div>

              <button
                type="button"
                aria-label="Bildirimler"
                onClick={(e) => {
                  e.stopPropagation();
                  setNotifOpen(true);
                }}
                className="relative flex flex-none items-center justify-center w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-background/30 hover:bg-background/60 active:bg-background/70 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 font-mono text-[9px] font-medium tabular-nums text-white dark:bg-red-400 dark:text-stone-900"
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="body"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.55, delay: 0.15, ease: [0.32, 0.72, 0, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label="Hızlı gezinme"
              className="flex flex-col max-h-[calc(100dvh-2rem)]"
            >
              <div className="flex-none flex items-center justify-between gap-3 px-5 pt-4 pb-3 border-b border-border/60">
                <div className="flex flex-col gap-1 min-w-0">
                  <h2 className="text-base font-semibold text-foreground leading-none">
                    Nereye gitmek istersin?
                  </h2>
                  <span
                    className="flex items-center gap-1.5 text-[11px] leading-none text-muted-foreground"
                    aria-label={`Şu an: ${activePageLabel}`}
                  >
                    <span className="relative flex h-1.5 w-1.5 flex-none">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60 animate-ping" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                    </span>
                    <span className="truncate">
                      Şu an: <span className="font-medium text-foreground">{activePageLabel}</span>
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    closeNav();
                  }}
                  aria-label="Kapat"
                  className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-background/40 text-muted-foreground transition-all hover:bg-foreground/[0.08] hover:text-foreground hover:rotate-90"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-3 lg-edge-y">
              <AnimatePresence mode="wait" initial={false}>
                {selectedNav === null ? (
                  <motion.div
                    key="cards-grid"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                    className="grid grid-cols-2 sm:grid-cols-3 gap-2"
                  >
                    {navPages.map((p) => {
                      const isActive = activeDock === p.key;
                      return (
                        <button
                          key={p.key}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedNav(p.key);
                          }}
                          className={cn(
                            'group relative flex flex-col items-center justify-center gap-2 rounded-2xl px-3 py-4 text-center glass-item',
                            isActive && 'shadow-inner',
                          )}
                        >
                          <span
                            className={cn(
                              'flex h-9 w-9 items-center justify-center rounded-xl transition-colors',
                              isActive
                                ? 'bg-foreground/10 text-foreground'
                                : 'bg-stone-700/10 text-stone-800 dark:bg-stone-200/10 dark:text-stone-200 group-hover:bg-foreground/10',
                            )}
                          >
                            {p.icon}
                          </span>
                          <span className="text-sm font-medium leading-none">{p.alt}</span>
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shadow-[0_0_8px_currentColor]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                ) : (
                  <motion.div
                    key="stacked"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                    className="flex flex-col gap-3"
                  >
                    {/* Peek stack — 5 non-selected kart üst üste */}
                    <div className="peek-stack" tabIndex={0} aria-label="Diğer kategoriler">
                      {navPages
                        .filter((p) => p.key !== selectedNav)
                        .map((p) => {
                          const isActive = activeDock === p.key;
                          return (
                            <button
                              key={p.key}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedNav(p.key);
                              }}
                              aria-label={p.alt}
                              className="peek-stack-item glass-peek flex items-center gap-2.5 rounded-2xl px-3.5 cursor-pointer"
                            >
                              <span className="flex h-6 w-6 flex-none items-center justify-center rounded-lg bg-foreground/10 text-foreground/90">
                                {p.icon}
                              </span>
                              <span className="text-sm font-medium leading-none text-foreground">
                                {p.alt}
                              </span>
                              {isActive && (
                                <span
                                  aria-hidden="true"
                                  className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shadow-[0_0_8px_currentColor]"
                                />
                              )}
                            </button>
                          );
                        })}
                    </div>

                    {/* Active card — seçili kategori + sub-items */}
                    {(() => {
                      const selected = navPages.find((p) => p.key === selectedNav);
                      const isActive = activeDock === selectedNav;
                      if (!selected) return null;
                      return (
                        <motion.div
                          key={`active-${selectedNav}`}
                          initial={{ opacity: 0, y: 8, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.42, ease: [0.32, 0.72, 0, 1] }}
                          className="glass-card shrink-0 flex flex-col gap-3 rounded-2xl p-4"
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-foreground/10 text-foreground">
                              {selected.icon}
                            </span>
                            <h3 className="text-base font-medium tracking-tight text-foreground">
                              {selected.alt}
                            </h3>
                            {isActive && (
                              <span
                                aria-hidden="true"
                                className="ml-auto h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400 shadow-[0_0_10px_currentColor]"
                              />
                            )}
                          </div>
                          <div className="h-px bg-foreground/10" />
                          <motion.div
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.36, delay: 0.18, ease: [0.32, 0.72, 0, 1] }}
                            className="grid grid-cols-2 sm:grid-cols-3 gap-2"
                          >
                            {(subNav[selectedNav] ?? []).map((s, i) => (
                              <motion.button
                                key={s.key}
                                type="button"
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  duration: 0.28,
                                  delay: 0.22 + i * 0.04,
                                  ease: [0.32, 0.72, 0, 1],
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveDock(s.target);
                                  if (s.deepLink) setPageDeepLink(s.deepLink);
                                  closeNav();
                                }}
                                className="group relative flex flex-col items-center justify-center gap-2 rounded-xl px-3 py-3 text-center glass-item"
                              >
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-700/10 text-stone-800 dark:bg-stone-200/10 dark:text-stone-200 group-hover:bg-foreground/10">
                                  {s.icon}
                                </span>
                                <span className="text-[13px] font-medium leading-none">
                                  {s.label}
                                </span>
                              </motion.button>
                            ))}
                          </motion.div>
                        </motion.div>
                      );
                    })()}
                  </motion.div>
                )}
              </AnimatePresence>
              </div>

              <div className="flex-none border-t border-border/60 px-5 pt-3 pb-4 bg-background/40">
                <motion.div
                  animate={
                    aiThinking
                      ? {
                          boxShadow: [
                            '0 0 0 0 rgba(99,102,241,0)',
                            '0 0 0 6px rgba(99,102,241,0.18), 0 0 24px 2px rgba(99,102,241,0.25)',
                            '0 0 0 0 rgba(99,102,241,0)',
                          ],
                        }
                      : { boxShadow: '0 0 0 0 rgba(0,0,0,0)' }
                  }
                  transition={{ duration: 1.6, repeat: aiThinking ? Infinity : 0, ease: 'easeInOut' }}
                  className={cn(
                    'relative overflow-hidden rounded-xl border bg-background/40 transition-colors duration-200',
                    aiThinking
                      ? 'border-indigo-400/60 dark:border-indigo-300/60'
                      : aiSearchExpanded
                        ? 'border-foreground/50 bg-background/60'
                        : 'border-border/60',
                  )}
                >
                  {aiThinking && (
                    <motion.div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -z-0 rounded-xl"
                      style={{
                        background:
                          'conic-gradient(from 0deg, transparent 0deg, rgba(129,140,248,0.45) 60deg, transparent 140deg, rgba(168,85,247,0.4) 220deg, transparent 320deg)',
                      }}
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                    />
                  )}
                  <div className="relative z-10 flex items-start gap-2 px-3 py-2">
                    <motion.span
                      className="mt-0.5 flex h-4 w-4 flex-none items-center justify-center"
                      animate={
                        aiThinking
                          ? { rotate: 360, scale: [1, 1.2, 1] }
                          : { rotate: 0, scale: 1 }
                      }
                      transition={
                        aiThinking
                          ? {
                              rotate: { duration: 1.8, repeat: Infinity, ease: 'linear' },
                              scale: { duration: 0.9, repeat: Infinity, ease: 'easeInOut' },
                            }
                          : { duration: 0.2 }
                      }
                    >
                      <Sparkles
                        className={cn(
                          'h-4 w-4 transition-colors',
                          aiThinking ? 'text-indigo-400 drop-shadow-[0_0_4px_rgba(129,140,248,0.7)]' : 'text-muted-foreground',
                        )}
                      />
                    </motion.span>
                    <textarea
                      ref={aiSearchRef}
                      value={aiSearchValue}
                      onChange={(e) => setAiSearchValue(e.target.value)}
                      onFocus={() => setAiSearchExpanded(true)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                          e.stopPropagation();
                          if (aiSearchExpanded) {
                            setAiSearchExpanded(false);
                            (e.target as HTMLTextAreaElement).blur();
                          }
                        } else if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          submitAiQuery(aiSearchValue);
                        }
                      }}
                      placeholder="Ne arıyorsun?... örn. 'Çanakkale'de deniz manzaralı'"
                      rows={aiSearchExpanded ? 2 : 1}
                      className="flex-1 min-w-0 resize-none overflow-hidden border-0 bg-transparent text-sm leading-snug placeholder:text-muted-foreground/80 focus:outline-none focus:ring-0 transition-[height] duration-300 ease-in-out"
                    />
                    {aiSearchExpanded && (
                      <>
                        <kbd
                          aria-label={isMacOs ? 'Kısayol: Command + K' : 'Kısayol: Ctrl + K'}
                          className="hidden sm:inline-flex h-6 items-center gap-1 rounded-md border border-border/60 bg-background/60 px-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground"
                        >
                          {isMacOs ? '⌘' : 'Ctrl'} K
                        </kbd>
                        <button
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => submitAiQuery(aiSearchValue)}
                          aria-label="Gönder"
                          className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-foreground text-background transition-opacity hover:opacity-85 disabled:opacity-40"
                          disabled={!aiSearchValue.trim() || aiThinking}
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                  <AnimatePresence initial={false} mode="wait">
                    {aiSearchExpanded && (aiResult || aiThinking) ? (
                      <motion.div
                        key="ai-result"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-border/40 px-3 py-3">
                          {aiThinking ? (
                            <div className="flex flex-col gap-3">
                              <div className="flex items-center gap-2.5">
                                <span className="relative flex h-5 w-5 flex-none items-center justify-center">
                                  <span className="absolute inset-0 animate-ping rounded-full bg-indigo-400/40" />
                                  <span className="relative h-2 w-2 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.9)]" />
                                </span>
                                <AnimatePresence mode="wait">
                                  <motion.span
                                    key={aiStage}
                                    initial={{ opacity: 0, y: 4 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -4 }}
                                    transition={{ duration: 0.2 }}
                                    className="text-[12px] font-medium tracking-tight text-foreground/90"
                                  >
                                    {AI_STAGES[aiStage]}
                                  </motion.span>
                                </AnimatePresence>
                              </div>
                              <div className="relative h-1 overflow-hidden rounded-full bg-foreground/[0.06]">
                                <motion.div
                                  className="absolute inset-y-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-indigo-400 to-transparent"
                                  animate={{ x: ['-110%', '320%'] }}
                                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                                />
                              </div>
                              <div className="flex flex-col gap-1.5">
                                {[68, 92, 78, 56].map((w, i) => (
                                  <div
                                    key={i}
                                    className="relative h-2 overflow-hidden rounded-full bg-foreground/[0.05]"
                                    style={{ width: `${w}%` }}
                                  >
                                    <motion.div
                                      className="absolute inset-0 bg-gradient-to-r from-transparent via-foreground/15 to-transparent"
                                      animate={{ x: ['-100%', '200%'] }}
                                      transition={{
                                        duration: 1.6,
                                        repeat: Infinity,
                                        ease: 'easeInOut',
                                        delay: i * 0.18,
                                      }}
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          ) : aiResult ? (
                            <div className="flex flex-col gap-3">
                              <p className="text-[13px] leading-relaxed text-foreground/90">{aiResult.text}</p>
                              {aiResult.chart && <MiniBars title={aiResult.chart.title} data={aiResult.chart.data} />}
                              <div className="flex justify-end">
                                <button
                                  type="button"
                                  onMouseDown={(e) => e.preventDefault()}
                                  onClick={() => {
                                    setAiResult(null);
                                    setAiSearchValue('');
                                    aiSearchRef.current?.focus();
                                  }}
                                  className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
                                >
                                  Yeni soru
                                </button>
                              </div>
                            </div>
                          ) : null}
                        </div>
                      </motion.div>
                    ) : aiSearchExpanded ? (
                      <motion.div
                        key="ai-suggestions"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="flex flex-nowrap gap-1.5 overflow-x-auto px-3 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                          {AI_SUGGESTIONS.map((s) => (
                            <button
                              key={s.label}
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setAiSearchValue(s.label);
                                submitAiQuery(s.label);
                              }}
                              className="group inline-flex flex-none items-center gap-1.5 rounded-full border border-border/40 bg-transparent px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-foreground/45 transition-colors hover:border-foreground/40 hover:bg-foreground/[0.05] hover:text-foreground/85"
                            >
                              <span className="opacity-70 group-hover:opacity-100">
                                {s.icon}
                              </span>
                              <span className="whitespace-nowrap">{s.label}</span>
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="dock-reveal group absolute bottom-0 left-1/2 z-30 hidden h-24 w-[460px] max-w-[92vw] -translate-x-1/2 items-end justify-center pointer-events-none md:flex">
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-1/2 h-9 w-[160px] -translate-x-1/2 pointer-events-auto"
        />

        <span
          aria-hidden="true"
          className="dock-hint absolute bottom-0 left-1/2 h-[24px] w-[140px] rounded-t-2xl bg-foreground/55"
        />

        <div className="dock-stage relative mb-3 origin-bottom translate-y-[calc(100%+60px)] scale-90 transition-all duration-[600ms] ease-[cubic-bezier(0.34,1.15,0.5,1)] pointer-events-none group-hover:translate-y-0 group-hover:scale-100 group-hover:pointer-events-auto">
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{
              backdropFilter: "blur(14px) saturate(180%)",
              WebkitBackdropFilter: "blur(14px) saturate(180%)",
              background: "var(--glass-tint)",
              boxShadow:
                "inset 2px 2px 1px 0 var(--glass-highlight), inset -1px -1px 1px 1px var(--glass-highlight-soft)",
            }}
          />
          <div className="relative opacity-0 group-hover:opacity-100 transition-opacity duration-[600ms] ease-[cubic-bezier(0.34,1.15,0.5,1)]">
            <GlassDock icons={dockIcons} decorations={false} />
          </div>
        </div>
      </div>

      {/* Mobile vertical dock hint — right edge, tap-to-toggle */}
      <button
        type="button"
        aria-label={mobileDockOpen ? 'Modülleri kapat' : 'Modülleri aç'}
        aria-expanded={mobileDockOpen}
        onClick={() => setMobileDockOpen((v) => !v)}
        className="dock-hint-v fixed right-0 top-1/2 z-30 h-[140px] w-[24px] rounded-l-2xl bg-foreground/55 md:hidden"
      />

      {/* Mobile vertical dock stage */}
      <div
        className={`fixed right-3 top-1/2 z-30 origin-right transition-all duration-[500ms] ease-[cubic-bezier(0.34,1.15,0.5,1)] md:hidden ${mobileDockOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
          }`}
        style={{
          transform: mobileDockOpen
            ? 'translate(0, -50%) scale(1)'
            : 'translate(calc(100% + 40px), -50%) scale(0.9)',
        }}
      >
        <GlassDockVertical icons={dockIcons} onIconClick={() => setMobileDockOpen(false)} />
      </div>

      {/* Tap-outside overlay to dismiss mobile dock */}
      {mobileDockOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileDockOpen(false)}
          className="fixed inset-0 z-20 md:hidden"
        />
      )}

      <AnimatePresence>
        {notifOpen && (
          <motion.div
            key="notif-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setNotifOpen(false)}
            className="fixed inset-0 z-30 bg-foreground/20 backdrop-blur-sm"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {notifOpen && (
          <motion.div
            key="notif-modal"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.42, ease: [0.32, 0.72, 0, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Bildirimler"
            className="fixed left-1/2 top-4 z-40 w-[min(94vw,580px)] overflow-hidden rounded-[28px] border border-border/70 bg-background/80 shadow-[0_8px_24px_rgba(80,60,40,0.1),0_0_16px_rgba(80,60,40,0.05)] dark:bg-stone-900/70 dark:shadow-[0_8px_24px_rgba(20,14,10,0.45),0_0_24px_rgba(20,14,10,0.22)]"
            style={{
              x: '-50%',
              transformOrigin: 'top right',
              backdropFilter: 'blur(14px) saturate(180%)',
              WebkitBackdropFilter: 'blur(14px) saturate(180%)',
            }}
          >
            <div className="flex flex-col px-5 py-4 gap-3">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-border/60">
                <div className="flex items-center gap-2 min-w-0">
                  <h2 className="text-base font-semibold text-foreground leading-none">
                    Bildirimler
                  </h2>
                  {unreadCount > 0 && (
                    <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1.5 font-mono text-[10px] font-medium tabular-nums text-white dark:bg-red-400 dark:text-stone-900">
                      {unreadCount}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  aria-label="Kapat"
                  className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-background/40 text-muted-foreground transition-all hover:bg-foreground/[0.08] hover:text-foreground hover:rotate-90"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex max-h-[60vh] flex-col gap-1 overflow-y-auto pr-1">
                {conversations.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
                    <Bell className="h-8 w-8 text-muted-foreground/60" />
                    <p className="text-sm text-muted-foreground">Henüz bildirim yok</p>
                  </div>
                ) : (
                  [...conversations]
                    .sort((a, b) => Number(b.unread) - Number(a.unread))
                    .slice(0, 10)
                    .map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          setActiveDock('messages');
                        }}
                        className={cn(
                          'group flex items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-all hover:-translate-y-0.5',
                          c.unread
                            ? 'border-foreground/20 bg-foreground/[0.04] hover:bg-foreground/[0.07]'
                            : 'border-transparent hover:border-border/60 hover:bg-foreground/[0.03]',
                        )}
                      >
                        <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-stone-700/10 text-[12px] font-semibold uppercase text-stone-700 dark:bg-stone-200/10 dark:text-stone-200">
                          {c.name
                            .split(' ')
                            .map((s) => s[0])
                            .slice(0, 2)
                            .join('')}
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-medium text-foreground">
                              {c.name}
                            </span>
                            <span className="flex flex-none items-center gap-1.5 text-[11px] tabular-nums text-muted-foreground">
                              {c.time}
                              {c.unread && (
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shadow-[0_0_6px_currentColor]" />
                              )}
                            </span>
                          </div>
                          <span className={cn(
                            'truncate text-[12px] leading-snug',
                            c.unread ? 'text-foreground/85' : 'text-muted-foreground',
                          )}>
                            {c.last}
                          </span>
                        </div>
                      </button>
                    ))
                )}
              </div>
              {conversations.length > 0 && (
                <div className="border-t border-border/60 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      setActiveDock('messages');
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.04] hover:text-foreground"
                  >
                    Tüm mesajları aç
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AssistantModal
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        onPickModule={(entryId) => setActiveSummary(entryId)}
      />

      {activeSummary && (
        <ModuleSummary
          entryId={activeSummary}
          onCardClick={(deepLink) => {
            const entry = SUMMARY_ENTRIES[activeSummary];
            setActiveSummary(null);
            setPageDeepLink(deepLink);
            setActiveDock(entry.target);
          }}
          onPrimary={() => {
            const entry = SUMMARY_ENTRIES[activeSummary];
            setActiveSummary(null);
            setActiveDock(entry.target);
          }}
          onClose={() => {
            setActiveSummary(null);
            setAssistantOpen(true);
          }}
        />
      )}

      <Dialog
        open={signoutOpen}
        onClose={() => setSignoutOpen(false)}
        size="sm"
        title="Çıkış yap"
        description="Hesaptan çıkmak üzeresin. Yerel demo verisi de sıfırlanır."
        footer={
          <>
            <button
              type="button"
              onClick={() => setSignoutOpen(false)}
              className={buttonGhost}
            >
              Vazgeç
            </button>
            <button
              type="button"
              onClick={() => {
                resetStore();
                setSignoutOpen(false);
                setActiveDock('overview');
              }}
              className={buttonDanger}
            >
              <LogOut className="h-3.5 w-3.5" />
              Çıkış yap
            </button>
          </>
        }
      >
        <p className="text-sm text-muted-foreground">
          Bu cihazdaki oturumun sonlandırılır ve atölye verisi başlangıç hâline döner.
        </p>
      </Dialog>

      <div className="absolute inset-0 z-10 overflow-y-auto overflow-x-hidden">
        {!pageReady[activeDock] && (
          <>
            {activeDock === 'overview' && <DashboardHomeSkeleton />}
            {activeDock === 'listings' && <ListingsSkeleton />}
            {activeDock === 'customers' && <CustomersSkeleton />}
            {activeDock === 'finance' && <FinanceSkeleton />}
            {activeDock === 'reports' && <ReportsSkeleton />}
            {activeDock === 'calendar' && <CalendarSkeleton />}
            {activeDock === 'messages' && <MessagesSkeleton />}
            {activeDock === 'search' && <SearchSkeleton />}
            {activeDock === 'profile' && <ProfileSkeleton />}
          </>
        )}
        {pageReady[activeDock] && (
          <motion.div
            key={activeDock}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
          >
            {activeDock === 'overview' && <DashboardHome onNavigate={setActiveDock} />}
            {activeDock === 'listings' && (
              <Suspense fallback={<ListingsSkeleton />}>
                <ListingsPage
                  key={pageDeepLink ? `listings-${JSON.stringify(pageDeepLink)}` : 'listings-default'}
                  initial={pageDeepLink as ListingsDeepLink | null}
                />
              </Suspense>
            )}
            {activeDock === 'customers' && (
              <Suspense fallback={<CustomersSkeleton />}>
                <CustomersPage
                  key={pageDeepLink ? `customers-${JSON.stringify(pageDeepLink)}` : 'customers-default'}
                  initial={pageDeepLink as CustomersDeepLink | null}
                />
              </Suspense>
            )}
            {activeDock === 'finance' && (
              <Suspense fallback={<FinanceSkeleton />}>
                <FinancePage
                  key={pageDeepLink ? `finance-${JSON.stringify(pageDeepLink)}` : 'finance-default'}
                  initial={pageDeepLink as FinanceDeepLink | null}
                />
              </Suspense>
            )}
            {activeDock === 'reports' && (
              <Suspense fallback={<ReportsSkeleton />}>
                <ReportsPage
                  key={pageDeepLink ? `reports-${JSON.stringify(pageDeepLink)}` : 'reports-default'}
                  initial={pageDeepLink as ReportsDeepLink | null}
                />
              </Suspense>
            )}
            {activeDock === 'sales' && (
              <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-center">
                <Handshake className="h-10 w-10 text-muted-foreground" />
                <h2 className="text-xl font-semibold">Satış Süreci</h2>
                <p className="max-w-md text-sm text-muted-foreground">
                  Teklifler, görüşme aşamaları ve sözleşme takibi bu modülde olacak. Yakında.
                </p>
              </div>
            )}
            {activeDock === 'calendar' && (
              <Suspense fallback={<CalendarSkeleton />}>
                <CalendarPage />
              </Suspense>
            )}
            {activeDock === 'messages' && (
              <Suspense fallback={<MessagesSkeleton />}>
                <MessagesPage />
              </Suspense>
            )}
            {activeDock === 'search' && (
              <Suspense fallback={<SearchSkeleton />}>
                <SearchPage />
              </Suspense>
            )}
            {activeDock === 'profile' && (
              <Suspense fallback={<ProfileSkeleton />}>
                <ProfilePage
                  key={pageDeepLink ? `profile-${JSON.stringify(pageDeepLink)}` : 'profile-default'}
                  initial={pageDeepLink as ProfileDeepLink | null}
                />
              </Suspense>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      const saved = window.localStorage.getItem('atelier-theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      /* noop */
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('atelier-theme', isDark ? 'dark' : 'light');
    } catch {
      /* noop */
    }
  }, [isDark]);

  return (
    <div className="w-full relative min-h-screen">
      <main>
        <InfiniteGrid isDark={isDark} onToggleTheme={() => setIsDark((v) => !v)} />
      </main>

    </div>
  );
};

export default App;
