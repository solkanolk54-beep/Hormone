import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  CheckSquare,
  Square,
  Pill,
  TrendingUp,
  ShoppingBag,
  Cloud,
  AlertTriangle,
  Loader2,
  LogIn,
  LogOut,
  Calendar,
  MessageCircle,
} from 'lucide-react';
import {
  HABITS_CONFIG,
  SUPPLEMENTS_CONFIG,
  DEFAULT_HABITS_STATE,
  DEFAULT_SUPPLEMENTS_STATE,
  calculateTScore,
  getHormoneStatus,
  getTodayIsoDate,
  buildWhatsAppOrderUrl,
  ORDER_STATUS_LABELS,
  type HabitsState,
  type SupplementsState,
  type HabitKey,
  type SupplementKey,
  type MealCode,
  type QuickMealOrderRecord,
} from './hormoneLogic';
import { HormoneSummaryReports } from './HormoneSummaryReports';
import {
  auth,
  signInWithGoogle,
  signOutUser,
  upsertHormoneLogFirestore,
  fetchHormoneLogsFirestore,
} from '../../lib/firebase';
import { onAuthStateChanged, type User } from 'firebase/auth';

interface WeeklyPoint {
  log_date: string;
  daily_score: number;
}

interface HormoneOptimizationTabProps {
  userId: string;
  recentOrders: QuickMealOrderRecord[];
  onOpenOrderModal: (mealCode: MealCode) => void;
  onUserIdChange: (nextUserId: string) => void;
}

type SyncState = 'idle' | 'loading' | 'saving' | 'saved' | 'error';

export const HormoneOptimizationTab: React.FC<HormoneOptimizationTabProps> = ({
  userId,
  recentOrders,
  onOpenOrderModal,
  onUserIdChange,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayIsoDate());
  const [habits, setHabits] = useState<HabitsState>({ ...DEFAULT_HABITS_STATE });
  const [supplements, setSupplements] = useState<SupplementsState>({
    ...DEFAULT_SUPPLEMENTS_STATE,
  });
  const [weeklyTrend, setWeeklyTrend] = useState<WeeklyPoint[]>([]);
  const [weeklyAverage, setWeeklyAverage] = useState<number>(0);
  const [syncState, setSyncState] = useState<SyncState>('loading');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncVersion, setSyncVersion] = useState<number>(0);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(auth.currentUser);
  const [authBusy, setAuthBusy] = useState(false);

  const isFirstLoadRef = useRef(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
      if (u && u.emailVerified) {
        onUserIdChange(u.uid);
      } else {
        onUserIdChange('demo-mila-athlete');
      }
    });
    return unsub;
  }, [onUserIdChange]);

  const loadDayData = useCallback(async () => {
    setSyncState('loading');
    setSyncError(null);
    isFirstLoadRef.current = true;
    try {
      const res = await fetch(
        `/api/hormones/${encodeURIComponent(userId)}?date=${encodeURIComponent(selectedDate)}`
      );
      if (!res.ok) {
        throw new Error('تعذر جلب سجل اليوم من الخادم.');
      }
      const data = await res.json();
      setHabits({ ...DEFAULT_HABITS_STATE, ...(data.log?.habits_state || {}) });
      setSupplements({
        ...DEFAULT_SUPPLEMENTS_STATE,
        ...(data.log?.supplements_state || {}),
      });
      setWeeklyTrend(Array.isArray(data.weeklyTrend) ? data.weeklyTrend : []);
      setWeeklyAverage(typeof data.weeklyAverage === 'number' ? data.weeklyAverage : 0);

      if (auth.currentUser && auth.currentUser.emailVerified) {
        try {
          const fsLogs = await fetchHormoneLogsFirestore(auth.currentUser.uid);
          const match = fsLogs.find((item) => item.log_date === selectedDate);
          if (match) {
            setHabits({
              ...DEFAULT_HABITS_STATE,
              ...(match.habits_state as Partial<HabitsState>),
            });
            setSupplements({
              ...DEFAULT_SUPPLEMENTS_STATE,
              ...(match.supplements_state as Partial<SupplementsState>),
            });
          }
        } catch (fsErr) {
          console.error('Firestore read fallback:', fsErr);
        }
      }

      setSyncState('saved');
    } catch (err) {
      setSyncState('error');
      setSyncError(err instanceof Error ? err.message : 'فشل تحميل البيانات.');
    } finally {
      window.setTimeout(() => {
        isFirstLoadRef.current = false;
      }, 60);
    }
  }, [userId, selectedDate]);

  useEffect(() => {
    loadDayData();
  }, [loadDayData]);

  const persistSync = useCallback(
    async (nextHabits: HabitsState, nextSupplements: SupplementsState) => {
      const nextScore = calculateTScore(nextHabits);
      setSyncState('saving');
      setSyncError(null);
      try {
        const res = await fetch('/api/hormones/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: userId,
            log_date: selectedDate,
            daily_score: nextScore,
            habits_state: nextHabits,
            supplements_state: nextSupplements,
          }),
        });
        if (!res.ok) {
          throw new Error('تعذر حفظ التغييرات على الخادم.');
        }
        const data = await res.json();
        if (Array.isArray(data.weeklyTrend)) {
          setWeeklyTrend(data.weeklyTrend);
        }
        if (typeof data.weeklyAverage === 'number') {
          setWeeklyAverage(data.weeklyAverage);
        }

        if (auth.currentUser && auth.currentUser.emailVerified) {
          await upsertHormoneLogFirestore({
            uid: auth.currentUser.uid,
            logDate: selectedDate,
            dailyScore: nextScore,
            habitsState: nextHabits,
            supplementsState: nextSupplements,
          });
        }
        setSyncState('saved');
        setSyncVersion((v) => v + 1);
      } catch (err) {
        setSyncState('error');
        setSyncError(err instanceof Error ? err.message : 'خطأ أثناء المزامنة.');
      }
    },
    [userId, selectedDate]
  );

  const toggleHabit = (key: HabitKey) => {
    const nextHabits: HabitsState = { ...habits, [key]: !habits[key] };
    setHabits(nextHabits);
    persistSync(nextHabits, supplements);
  };

  const toggleSupplement = (key: SupplementKey) => {
    const nextSupplements: SupplementsState = {
      ...supplements,
      [key]: !supplements[key],
    };
    setSupplements(nextSupplements);
    persistSync(habits, nextSupplements);
  };

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setSyncError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'تعذر تسجيل الدخول عبر Google.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOutUser();
    } finally {
      setAuthBusy(false);
    }
  };

  const dailyScore = calculateTScore(habits);
  const statusInfo = getHormoneStatus(dailyScore);

  const radius = 74;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (dailyScore / 100) * circumference;

  const toneRingClass =
    statusInfo.tone === 'emerald'
      ? 'stroke-emerald-400'
      : statusInfo.tone === 'amber'
        ? 'stroke-amber-400'
        : 'stroke-rose-400';

  const toneTextClass =
    statusInfo.tone === 'emerald'
      ? 'text-emerald-400'
      : statusInfo.tone === 'amber'
        ? 'text-amber-400'
        : 'text-rose-400';

  return (
    <div className="pt-24 pb-20 bg-[#0B1210] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Workspace Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#1F3A30]">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              لوحة التوازن الهرموني ومؤشر التستوستيرون
            </h1>
            <p className="mt-1 text-sm text-emerald-100/70">
              متابعة يومية وأسبوعية مرتبطة بوجبات{' '}
              <span dir="ltr" className="inline-block">Healthy_Brunchy Sol+</span>{' '}
              الخالية من البلاستيك
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-[#0D1915] border border-[#1F3A30] rounded-lg px-3 py-2">
              <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
              <label htmlFor="hormone-log-date" className="sr-only">
                تاريخ السجل اليومي
              </label>
              <input
                id="hormone-log-date"
                type="date"
                dir="ltr"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-xs font-mono text-white focus:outline-none"
              />
            </div>

            {/* Accessible Sync Status (text + icon, no pulsing dot) */}
            <div
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-2 px-3 py-2 bg-[#0D1915] border border-[#1F3A30] rounded-lg text-xs"
            >
              {syncState === 'loading' || syncState === 'saving' ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                  <span className="text-amber-200">
                    {syncState === 'loading' ? 'جاري التحميل...' : 'جاري المزامنة...'}
                  </span>
                </>
              ) : syncState === 'error' ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                  <span className="text-rose-300">خطأ في المزامنة</span>
                </>
              ) : (
                <>
                  <Cloud className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-200">تم الحفظ والمزامنة</span>
                </>
              )}
            </div>

            {firebaseUser ? (
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authBusy}
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#132620] hover:bg-[#19332B] border border-[#1F3A30] text-xs font-medium text-emerald-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5 text-amber-400" />
                <span>خروج ({firebaseUser.displayName || 'متدرب'})</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={authBusy}
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#132620] hover:bg-[#19332B] border border-[#1F3A30] text-xs font-medium text-emerald-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5 text-amber-400" />
                <span>مزامنة سحابية (Google)</span>
              </button>
            )}
          </div>
        </div>

        {syncError && (
          <div className="flex items-center justify-between gap-4 bg-rose-950/40 border border-rose-800/60 text-rose-200 text-sm rounded-xl px-4 py-3">
            <span>{syncError}</span>
            <button
              type="button"
              onClick={loadDayData}
              className="text-xs font-bold underline hover:text-white shrink-0"
            >
              إعادة المحاولة
            </button>
          </div>
        )}

        {/* Top Grid: T-Score Circular Gauge + Weekly Trend */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* T-Score Gauge Card */}
          <div className="lg:col-span-5 bg-[#0D1915] border border-[#1F3A30] rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-white">
                مؤشر الأداء اليومي (T-Score)
              </h2>
              <span className={`text-xs font-bold ${toneTextClass}`}>
                {statusInfo.label}
              </span>
            </div>

            <div className="my-6 flex flex-col items-center justify-center">
              <div className="relative w-44 h-44 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 176 176">
                  <circle
                    cx="88"
                    cy="88"
                    r={radius}
                    fill="none"
                    stroke="#132620"
                    strokeWidth="12"
                  />
                  <circle
                    cx="88"
                    cy="88"
                    r={radius}
                    fill="none"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className={`${toneRingClass} transition-all duration-300`}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span
                    data-testid="t-score-value"
                    className="font-mono text-4xl font-bold text-white tabular-nums"
                  >
                    {dailyScore}%
                  </span>
                  <span className="text-xs text-emerald-100/65 mt-1">مؤشر اليوم</span>
                </div>
              </div>
              <p className="mt-4 text-center text-sm text-emerald-100/80 leading-relaxed max-w-xs">
                {statusInfo.guidance}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onOpenOrderModal('HB_ALPHA_BEEF_850')}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-amber-500 hover:bg-amber-400 text-[#0B1210] font-display font-bold text-sm rounded-xl transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>اطلب طبق الألفا لدعم نقاط اليوم (+35%)</span>
            </button>
          </div>

          {/* 7-Day Weekly Hormone Trend */}
          <div className="lg:col-span-7 bg-[#0D1915] border border-[#1F3A30] rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#1F3A30]">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-400">
                  <TrendingUp className="w-4 h-4" />
                  <span>Weekly Hormone Trend</span>
                </div>
                <h2 className="font-display text-xl font-bold text-white mt-1">
                  منحنى الأداء الأسبوعي (آخر 7 أيام)
                </h2>
              </div>
              <div className="text-left">
                <div className="text-xs text-emerald-100/65">المتوسط الأسبوعي</div>
                <div
                  data-testid="weekly-average"
                  className="font-mono text-2xl font-bold text-emerald-400 tabular-nums"
                >
                  {weeklyAverage}%
                </div>
              </div>
            </div>

            {weeklyTrend.length === 0 ? (
              <div className="py-12 text-center text-sm text-emerald-100/60">
                لا توجد بيانات أسبوعية مسجلة بعد. ابدأ بتحديد عادات اليوم لحساب المنحنى.
              </div>
            ) : (
              <div className="my-6">
                <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-44 pt-4">
                  {weeklyTrend.map((point) => {
                    const heightPct = Math.max(8, point.daily_score);
                    const isSelected = point.log_date === selectedDate;
                    const barColor =
                      point.daily_score >= 80
                        ? 'bg-emerald-500'
                        : point.daily_score >= 50
                          ? 'bg-amber-500'
                          : 'bg-rose-500/80';
                    return (
                      <button
                        key={point.log_date}
                        type="button"
                        onClick={() => setSelectedDate(point.log_date)}
                        className="group flex flex-col items-center justify-end h-full gap-2 focus:outline-none"
                        aria-label={`عرض سجل ${point.log_date} بنتيجة ${point.daily_score}%`}
                      >
                        <span className="font-mono text-[11px] text-emerald-100/85 tabular-nums">
                          {point.daily_score}%
                        </span>
                        <div className="w-full max-w-[36px] h-28 bg-[#132620] rounded-lg flex items-end overflow-hidden border border-[#1F3A30] group-hover:border-amber-400/60 transition-colors">
                          <div
                            style={{ height: `${heightPct}%` }}
                            className={`w-full ${barColor} ${isSelected ? 'ring-2 ring-amber-300' : ''} transition-all duration-300`}
                          />
                        </div>
                        <span
                          dir="ltr"
                          className={`font-mono text-[10px] tabular-nums ${
                            isSelected ? 'text-amber-400 font-bold' : 'text-emerald-100/60'
                          }`}
                        >
                          {point.log_date.slice(5)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#1F3A30] flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-100/70">
              <span>الهدف الأسبوعي الموصى به: +75% للاستقرار الهرموني</span>
              <span>اضغط على أي عمود يوم لاستعراض أو تعديل سجلّه</span>
            </div>
          </div>
        </div>

        {/* Bottom Grid: Weighted Daily Habits + Interactive Supplement Tracker */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Weighted Habits Checklist */}
          <div className="lg:col-span-7 bg-[#0D1915] border border-[#1F3A30] rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#1F3A30]">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  قائمة التحقق اليومية الموزونة (100%)
                </h2>
                <p className="text-xs text-emerald-100/65 mt-0.5">
                  تُحسب النتيجة تلقائياً وتُحفظ مباشرة عند كل تحديث
                </p>
              </div>
              <span className="font-mono text-sm font-bold text-amber-400 tabular-nums">
                {dailyScore} / 100
              </span>
            </div>

            <div className="space-y-3">
              {HABITS_CONFIG.map((habit) => {
                const checked = habits[habit.key];
                return (
                  <button
                    key={habit.key}
                    type="button"
                    onClick={() => toggleHabit(habit.key)}
                    aria-pressed={checked}
                    className={`w-full text-right p-4 rounded-xl border transition-colors flex items-start justify-between gap-4 ${
                      checked
                        ? 'bg-[#132620] border-emerald-500/60'
                        : 'bg-[#0B1210] border-[#1F3A30] hover:border-emerald-800'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {checked ? (
                        <CheckSquare className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
                      ) : (
                        <Square className="w-5 h-5 text-emerald-100/40 mt-0.5 shrink-0" />
                      )}
                      <div>
                        <div className="font-display font-bold text-sm sm:text-base text-white">
                          {habit.titleAr}
                        </div>
                        <div className="text-xs text-emerald-100/70 mt-1 leading-relaxed">
                          {habit.detailAr}
                        </div>
                      </div>
                    </div>
                    <span
                      dir="ltr"
                      className={`font-mono text-xs font-bold tabular-nums shrink-0 ${
                        checked ? 'text-emerald-300' : 'text-amber-400/90'
                      }`}
                    >
                      +{habit.weight}%
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Supplements & Recent Orders */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#0D1915] border border-[#1F3A30] rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#1F3A30]">
                <div className="flex items-center gap-2">
                  <Pill className="w-5 h-5 text-amber-400" />
                  <h2 className="font-display text-lg font-bold text-white">
                    متتبع المكملات الداعمة
                  </h2>
                </div>
                <span className="font-mono text-xs text-emerald-200 tabular-nums">
                  {Object.values(supplements).filter(Boolean).length} / 4
                </span>
              </div>

              <div className="space-y-3">
                {SUPPLEMENTS_CONFIG.map((sup) => {
                  const taken = supplements[sup.key];
                  return (
                    <button
                      key={sup.key}
                      type="button"
                      onClick={() => toggleSupplement(sup.key)}
                      aria-pressed={taken}
                      className={`w-full text-right p-3.5 rounded-xl border transition-colors flex items-start justify-between gap-3 ${
                        taken
                          ? 'bg-[#132620] border-amber-500/60'
                          : 'bg-[#0B1210] border-[#1F3A30] hover:border-emerald-800'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {taken ? (
                          <CheckSquare className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
                        ) : (
                          <Square className="w-5 h-5 text-emerald-100/40 mt-0.5 shrink-0" />
                        )}
                        <div>
                          <div dir="ltr" className="font-mono text-sm font-bold text-white text-right">
                            {sup.name}
                          </div>
                          <div className="text-xs text-amber-300/90 mt-0.5">{sup.doseAr}</div>
                          <div className="text-xs text-emerald-100/65 mt-0.5">{sup.roleAr}</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recent Meal Orders Confirmation Table */}
            <div className="bg-[#0D1915] border border-[#1F3A30] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#1F3A30]">
                <h3 className="font-display text-base font-bold text-white">
                  أحدث طلبات طبق الألفا
                </h3>
                <span className="font-mono text-xs text-emerald-200/70 tabular-nums">
                  {recentOrders.length} طلب
                </span>
              </div>
              {recentOrders.length === 0 ? (
                <p className="text-xs text-emerald-100/60 leading-relaxed">
                  لم تسجل أي طلب وجبة بعد اليوم. اضغط على زر طلب طبق الألفا لحجز وجبتك بعبوة خالية من البلاستيك.
                </p>
              ) : (
                <div className="divide-y divide-[#1F3A30]">
                  {recentOrders.slice(0, 4).map((ord) => (
                    <div key={ord.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <div className="font-semibold text-white truncate">{ord.meal_name}</div>
                        <div className="text-emerald-100/60 mt-0.5">
                          <span className="font-mono">{ord.id}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{ord.packaging}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <a
                          href={buildWhatsAppOrderUrl(ord)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`إرسال الطلب ${ord.id} عبر واتساب`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-medium rounded-lg transition-colors whitespace-nowrap"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>واتساب</span>
                        </a>
                        <div className="text-left">
                          <div className="font-mono font-bold text-amber-400 tabular-nums">
                            {ord.total_dzd} دج
                          </div>
                          <div className="text-[11px] text-emerald-300">
                            {ORDER_STATUS_LABELS[ord.status]}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 7-Day / 30-Day Periodic Reports */}
        <HormoneSummaryReports
          userId={userId}
          selectedDate={selectedDate}
          refreshVersion={syncVersion}
          onOpenOrderModal={onOpenOrderModal}
        />
      </div>
    </div>
  );
};
