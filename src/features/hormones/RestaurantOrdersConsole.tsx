import React, { useCallback, useEffect, useState } from 'react';
import {
  ShieldCheck,
  RefreshCw,
  Loader2,
  LogOut,
  MessageCircle,
  Phone,
  Truck,
  Store,
  AlertCircle,
  ChefHat,
} from 'lucide-react';
import {
  DELIVERY_MODE_LABELS,
  MEAL_VARIANTS,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  buildWhatsAppOrderUrl,
  SHOP_LOGO_SRC,
  type OrderStatus,
  type QuickMealOrderRecord,
} from './hormoneLogic';

interface RestaurantOrdersConsoleProps {
  staffToken: string | null;
  onStaffAuthenticated: (token: string) => void;
  onStaffSignOut: () => void;
}

type StatusFilter = 'ALL' | OrderStatus;

const FILTER_OPTIONS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'ALL', label: 'الكل' },
  { value: 'PENDING', label: 'قيد الانتظار' },
  { value: 'PREPARING', label: 'قيد التحضير' },
  { value: 'READY', label: 'جاهز للتسليم' },
  { value: 'DELIVERED', label: 'تم التسليم' },
];

const STATUS_TRANSITIONS: OrderStatus[] = ['PENDING', 'PREPARING', 'READY', 'DELIVERED'];

export const RestaurantOrdersConsole: React.FC<RestaurantOrdersConsoleProps> = ({
  staffToken,
  onStaffAuthenticated,
  onStaffSignOut,
}) => {
  const [orders, setOrders] = useState<QuickMealOrderRecord[]>([]);
  const [filterStatus, setFilterStatus] = useState<StatusFilter>('ALL');
  const [loading, setLoading] = useState<boolean>(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Staff auth / first-run claim state
  const [staffConfigured, setStaffConfigured] = useState<boolean | null>(null);
  const [passcode, setPasscode] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/staff/status', {
      headers: staffToken ? { Authorization: `Bearer ${staffToken}` } : {},
    })
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setStaffConfigured(Boolean(data.configured));
        }
      })
      .catch(() => {
        if (active) setStaffConfigured(true);
      });
    return () => {
      active = false;
    };
  }, [staffToken]);

  const fetchOrders = useCallback(async () => {
    if (!staffToken) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/orders/quick-meal', {
        headers: { Authorization: `Bearer ${staffToken}` },
      });
      if (res.status === 401) {
        onStaffSignOut();
        return;
      }
      if (!res.ok) {
        throw new Error('تعذر جلب قائمة طلبات المطعم.');
      }
      const data = await res.json();
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطأ في تحميل الطلبات.');
    } finally {
      setLoading(false);
    }
  }, [staffToken, onStaffSignOut]);

  useEffect(() => {
    if (staffToken) {
      fetchOrders();
    }
  }, [staffToken, fetchOrders]);

  const handleStaffAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    const endpoint = staffConfigured === false ? '/api/staff/claim' : '/api/staff/login';
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'تعذر التحقق من رمز الطاقم.');
      }
      setPasscode('');
      onStaffAuthenticated(data.token as string);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'فشل تسجيل دخول الطاقم.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, nextStatus: OrderStatus) => {
    if (!staffToken) return;
    setUpdatingOrderId(orderId);
    setError(null);
    try {
      const res = await fetch(`/api/orders/quick-meal/${encodeURIComponent(orderId)}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${staffToken}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'تعذر تحديث حالة الطلب.');
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? (data.order as QuickMealOrderRecord) : o))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حفظ الحالة الجديدة.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  if (!staffToken) {
    return (
      <div className="pt-28 pb-20 bg-[#0B1210] min-h-screen">
        <div className="max-w-md mx-auto px-4">
          <div className="bg-[#0D1915] border border-[#1F3A30] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#1F3A30] bg-[#073B13] shrink-0">
                <img
                  src={SHOP_LOGO_SRC}
                  alt="شعار مطعم Healthy Brunchy Sol+"
                  className="w-full h-full object-cover object-top scale-105"
                />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-white">
                  {staffConfigured === false
                    ? 'تعيين كلمة مرور طاقم المطعم لأول مرة'
                    : 'دخول طاقم مطعم Healthy_Brunchy Sol+'}
                </h1>
                <p className="text-xs text-emerald-100/70 mt-0.5">
                  لوحة تشغيل طلبات طبق الألفا — ميلة
                </p>
              </div>
            </div>

            {staffConfigured === false && (
              <p className="text-xs text-amber-200/90 bg-[#132620] border border-amber-500/30 rounded-xl p-3.5 leading-relaxed">
                لم يتم تعيين رمز الطاقم بعد. أدخل رمز دخول خاصاً بالمطبخ (6 أحرف على الأقل) لتفعيل لوحة الطلبات وتأمينها.
              </p>
            )}

            <form onSubmit={handleStaffAuthSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="staff-passcode-input"
                  className="block text-xs font-medium text-emerald-100/90 mb-1.5"
                >
                  {staffConfigured === false ? 'إنشاء رمز دخول الطاقم' : 'رمز دخول الطاقم'}
                </label>
                <input
                  id="staff-passcode-input"
                  type="password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  autoComplete="current-password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 bg-[#0B1210] border border-[#1F3A30] rounded-lg text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-amber-500"
                />
              </div>

              {authError && (
                <div className="flex items-start gap-2 text-xs text-rose-300 bg-rose-950/50 border border-rose-800/60 rounded-lg px-3 py-2.5 leading-relaxed">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError} تأكد من حالة الأحرف (كبيرة/صغيرة) ومطابقتها لقيمة STAFF_PASSCODE.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading || staffConfigured === null}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#0B1210] font-display font-bold text-sm rounded-xl transition-colors"
              >
                {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {staffConfigured === false ? 'تفعيل وحفظ رمز الطاقم' : 'فتح لوحة طلبات المطعم'}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const visibleOrders =
    filterStatus === 'ALL' ? orders : orders.filter((o) => o.status === filterStatus);

  const countByStatus = (st: StatusFilter) =>
    st === 'ALL' ? orders.length : orders.filter((o) => o.status === st).length;

  const totalRevenueDzd = orders.reduce((acc, o) => acc + o.total_dzd, 0);

  return (
    <div className="pt-24 pb-20 bg-[#0B1210] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Console Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1F3A30]">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#1F3A30] bg-[#073B13] shrink-0">
              <img
                src={SHOP_LOGO_SRC}
                alt="شعار مطعم Healthy Brunchy Sol+"
                className="w-full h-full object-cover object-top scale-105"
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-400">
                <ChefHat className="w-4 h-4" />
                <span>Restaurant Operations Console · Mila</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                لوحة تشغيل طلبات طبق الألفا
              </h1>
              <p className="text-xs text-emerald-100/70 mt-0.5">
                إدارة التحضير الفوري مع تأكيد نوع البروتين والتغليف الصحي الخالي من البلاستيك الساخن
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={fetchOrders}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#132620] hover:bg-[#19332B] border border-[#1F3A30] text-xs font-bold text-emerald-100 rounded-lg transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${loading ? 'animate-spin' : ''}`} />
              <span>تحديث القائمة</span>
            </button>
            <button
              type="button"
              onClick={onStaffSignOut}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#0D1915] hover:bg-rose-950/40 border border-[#1F3A30] hover:border-rose-800/60 text-xs font-medium text-emerald-100/80 hover:text-rose-200 rounded-lg transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>إقفال وضع الطاقم</span>
            </button>
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#0D1915] border border-[#1F3A30] rounded-xl p-4">
            <div className="text-xs text-emerald-100/65">إجمالي الطلبات</div>
            <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
              {orders.length}
            </div>
          </div>
          <div className="bg-[#0D1915] border border-[#1F3A30] rounded-xl p-4">
            <div className="text-xs text-emerald-100/65">قيد الانتظار</div>
            <div className="mt-1 font-mono text-2xl font-bold text-amber-400 tabular-nums">
              {countByStatus('PENDING')}
            </div>
          </div>
          <div className="bg-[#0D1915] border border-[#1F3A30] rounded-xl p-4">
            <div className="text-xs text-emerald-100/65">قيد التحضير / جاهز</div>
            <div className="mt-1 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
              {countByStatus('PREPARING') + countByStatus('READY')}
            </div>
          </div>
          <div className="bg-[#0D1915] border border-[#1F3A30] rounded-xl p-4">
            <div className="text-xs text-emerald-100/65">المبيعات المسجلة</div>
            <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
              {totalRevenueDzd} دج
            </div>
          </div>
        </div>

        {/* Status Filter Segmented Controls */}
        <div
          role="group"
          aria-label="تصفية الطلبات حسب الحالة"
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#0D1915] border border-[#1F3A30] rounded-xl w-fit"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = filterStatus === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFilterStatus(opt.value)}
                aria-pressed={active}
                className={`px-3.5 py-2 text-xs font-display font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-amber-500 text-[#0B1210]'
                    : 'text-emerald-100/75 hover:text-white'
                }`}
              >
                {opt.label} ({countByStatus(opt.value)})
              </button>
            );
          })}
        </div>

        {error && (
          <div className="flex items-center gap-2 text-sm text-rose-200 bg-rose-950/40 border border-rose-800/60 rounded-xl px-4 py-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Orders List */}
        {loading && orders.length === 0 ? (
          <div className="py-16 flex items-center justify-center gap-2 text-sm text-emerald-100/75">
            <Loader2 className="w-5 h-5 text-amber-400 animate-spin" />
            <span>جاري تحميل طلبات المطبخ...</span>
          </div>
        ) : visibleOrders.length === 0 ? (
          <div className="bg-[#0D1915] border border-[#1F3A30] rounded-2xl p-10 text-center text-sm text-emerald-100/65">
            لا توجد طلبات مطابقة للحالة المختارة حالياً.
          </div>
        ) : (
          <div className="space-y-4">
            {visibleOrders.map((ord) => {
              const variant = MEAL_VARIANTS[ord.meal_code];
              const isBeef = ord.meal_code === 'HB_ALPHA_BEEF_850';
              return (
                <article
                  key={ord.id}
                  data-testid={`order-card-${ord.id}`}
                  className="bg-[#0D1915] border border-[#1F3A30] rounded-2xl p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#1F3A30]">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-amber-400">{ord.id}</span>
                        <span aria-hidden="true" className="text-emerald-700">·</span>
                        <span className="font-semibold text-white">{ord.customer_name}</span>
                        <span aria-hidden="true" className="text-emerald-700">·</span>
                        <a
                          href={`tel:${ord.phone_number}`}
                          dir="ltr"
                          className="inline-flex items-center gap-1 font-mono text-emerald-300 hover:text-white"
                        >
                          <Phone className="w-3 h-3" />
                          {ord.phone_number}
                        </a>
                      </div>

                      {/* Highlighted Protein Type & Zero Plastic Check */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                        <span
                          className={`font-display font-bold ${
                            isBeef ? 'text-amber-300' : 'text-emerald-300'
                          }`}
                        >
                          البروتين: {variant.proteinShortAr}
                        </span>
                        {ord.include_t_shot && (
                          <span className="font-mono text-xs text-amber-400">
                            + T-Booster Shot
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-emerald-400">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          0% بلاستيك ساخن ({ord.packaging})
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-left">
                        <div className="font-mono text-xl font-bold text-amber-400 tabular-nums">
                          {ord.total_dzd} دج
                        </div>
                        <div className="text-[11px] text-emerald-100/65">
                          {PAYMENT_METHOD_LABELS[ord.payment_method]}
                        </div>
                      </div>
                      <a
                        href={buildWhatsAppOrderUrl(ord)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-bold rounded-lg transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>واتساب</span>
                      </a>
                    </div>
                  </div>

                  {/* Delivery & Kitchen Note + Status Transition Bar */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-100/80">
                      {ord.delivery_mode === 'DELIVERY_MILA' ? (
                        <Truck className="w-4 h-4 text-amber-400 shrink-0" />
                      ) : (
                        <Store className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                      <span className="font-semibold">
                        {DELIVERY_MODE_LABELS[ord.delivery_mode]}
                      </span>
                      {ord.district_or_note && (
                        <>
                          <span aria-hidden="true" className="text-emerald-700">—</span>
                          <span className="text-white">{ord.district_or_note}</span>
                        </>
                      )}
                    </div>

                    <div
                      role="group"
                      aria-label={`تغيير حالة الطلب ${ord.id}`}
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      {STATUS_TRANSITIONS.map((st) => {
                        const isCurrent = ord.status === st;
                        const isBusy = updatingOrderId === ord.id;
                        return (
                          <button
                            key={st}
                            type="button"
                            disabled={isCurrent || isBusy}
                            onClick={() => handleUpdateStatus(ord.id, st)}
                            aria-pressed={isCurrent}
                            className={`px-3 py-1.5 text-xs font-display font-bold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                              isCurrent
                                ? 'bg-amber-500 border-amber-500 text-[#0B1210]'
                                : 'bg-[#0B1210] border-[#1F3A30] text-emerald-100/80 hover:border-amber-400 hover:text-white disabled:opacity-50'
                            }`}
                          >
                            {ORDER_STATUS_LABELS[st]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
