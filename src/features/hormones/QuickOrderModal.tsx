import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  Loader2,
  PackageCheck,
  MessageCircle,
  Copy,
  Check,
} from 'lucide-react';
import {
  MEAL_VARIANTS,
  T_SHOT_PRICE_DZD,
  DELIVERY_FEE_MILA_DZD,
  RESTAURANT_WHATSAPP_LOCAL,
  DELIVERY_MODE_LABELS,
  PAYMENT_METHOD_LABELS,
  calculateCheckoutBreakdown,
  validateQuickOrderForm,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  SHOP_LOGO_SRC,
  type MealCode,
  type DeliveryMode,
  type PaymentMethod,
  type QuickMealOrderRecord,
} from './hormoneLogic';
import { auth, createQuickMealOrderFirestore } from '../../lib/firebase';

interface QuickOrderModalProps {
  isOpen: boolean;
  initialMealCode: MealCode;
  userId: string;
  onClose: () => void;
  onOrderCreated: (order: QuickMealOrderRecord) => void;
}

export const QuickOrderModal: React.FC<QuickOrderModalProps> = ({
  isOpen,
  initialMealCode,
  userId,
  onClose,
  onOrderCreated,
}) => {
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [mealCode, setMealCode] = useState<MealCode>(initialMealCode);
  const [includeTShot, setIncludeTShot] = useState(false);
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('PICKUP');
  const [districtOrNote, setDistrictOrNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH_ON_DELIVERY');
  const [fieldErrors, setFieldErrors] = useState<{
    customerName?: string;
    phoneNumber?: string;
    mealCode?: string;
    districtOrNote?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<QuickMealOrderRecord | null>(null);
  const [copiedMsg, setCopiedMsg] = useState(false);

  useEffect(() => {
    setMealCode(initialMealCode);
  }, [initialMealCode]);

  useEffect(() => {
    if (!isOpen) {
      setFieldErrors({});
      setSubmitError(null);
      setConfirmedOrder(null);
      setCopiedMsg(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const breakdown = calculateCheckoutBreakdown(mealCode, includeTShot, deliveryMode);
  const selectedVariant = MEAL_VARIANTS[mealCode];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateQuickOrderForm({
      customerName,
      phoneNumber,
      mealCode,
      deliveryMode,
      districtOrNote,
      paymentMethod,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/orders/quick-meal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          customer_name: customerName.trim(),
          phone_number: validation.normalizedPhone,
          meal_code: mealCode,
          include_t_shot: includeTShot,
          delivery_mode: deliveryMode,
          district_or_note: districtOrNote.trim(),
          payment_method: paymentMethod,
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        if (payload.fields) {
          setFieldErrors(payload.fields);
        }
        throw new Error(payload.error || 'تعذر إرسال الطلب حالياً.');
      }

      if (auth.currentUser && auth.currentUser.emailVerified) {
        try {
          await createQuickMealOrderFirestore({
            uid: auth.currentUser.uid,
            customerName: customerName.trim(),
            phoneNumber: validation.normalizedPhone,
            mealCode,
            mealName: selectedVariant.titleAr,
            includeTShot,
            deliveryMode,
            districtOrNote: districtOrNote.trim(),
            paymentMethod,
            subtotalDzd: breakdown.subtotal_dzd,
            deliveryFeeDzd: breakdown.delivery_fee_dzd,
            totalDzd: breakdown.total_dzd,
          });
        } catch (fsErr) {
          console.error('Firestore order sync note:', fsErr);
        }
      }

      setConfirmedOrder(payload.order as QuickMealOrderRecord);
      onOrderCreated(payload.order as QuickMealOrderRecord);
      setCustomerName('');
      setPhoneNumber('');
      setDistrictOrNote('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'حدث خطأ أثناء إرسال الطلب.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-order-title"
    >
      <div className="relative w-full max-w-lg bg-[#0D1915] border border-[#1F3A30] rounded-2xl p-6 sm:p-8 shadow-2xl my-auto">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#1F3A30]">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-xl overflow-hidden border border-[#1F3A30] bg-[#073B13] shrink-0">
              <img
                src={SHOP_LOGO_SRC}
                alt="شعار مطعم Healthy Brunchy Sol+"
                className="w-full h-full object-cover object-top scale-105"
              />
            </span>
            <div>
              <h2 id="quick-order-title" className="font-display text-xl sm:text-2xl font-bold text-[#F3F7F5]">
                حجز وطلب طبق الألفا السريع
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-emerald-100/70">
                <span dir="ltr" className="inline-block">Healthy_Brunchy Sol+</span> · ميلة (حي بن عزوز المكي "الكمونية")
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الطلب"
            className="p-2 rounded-lg text-emerald-100/70 hover:text-white hover:bg-[#132620] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="py-5 space-y-5">
            <div className="flex items-center gap-3 text-emerald-400">
              <CheckCircle2 className="w-8 h-8 shrink-0" />
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  تم تسجيل الطلب وجاهز للإرسال عبر واتساب
                </h3>
                <p className="text-sm text-emerald-100/80">
                  أرسل تفاصيل طلبك مباشرة إلى واتساب المطعم{' '}
                  <span dir="ltr" className="font-mono font-bold text-amber-400">
                    {RESTAURANT_WHATSAPP_LOCAL}
                  </span>{' '}
                  لتأكيد التحضير الفوري.
                </p>
              </div>
            </div>

            <div className="bg-[#132620] border border-[#1F3A30] rounded-xl p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between border-b border-[#1F3A30] pb-2">
                <span className="text-emerald-100/70">رقم المرجع</span>
                <span className="font-mono font-semibold text-amber-400 tabular-nums">
                  {confirmedOrder.id}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-[#1F3A30] pb-2">
                <span className="text-emerald-100/70">الوجبة المختارة</span>
                <span className="font-semibold text-white">{confirmedOrder.meal_name}</span>
              </div>
              <div className="flex items-center justify-between border-b border-[#1F3A30] pb-2">
                <span className="text-emerald-100/70">الاستلام / التوصيل</span>
                <span className="text-xs text-white">
                  {DELIVERY_MODE_LABELS[confirmedOrder.delivery_mode]}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-[#1F3A30] pb-2">
                <span className="text-emerald-100/70">الدفع</span>
                <span className="text-xs text-white">
                  {PAYMENT_METHOD_LABELS[confirmedOrder.payment_method]}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-[#1F3A30] pb-2">
                <span className="text-emerald-100/70">التغليف المعتمد</span>
                <span className="font-mono text-xs text-emerald-300">
                  {confirmedOrder.packaging} (0% بلاستيك ساخن)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-emerald-100/70">المبلغ الإجمالي</span>
                <span className="font-mono text-lg font-bold text-amber-400 tabular-nums">
                  {confirmedOrder.total_dzd} دج
                </span>
              </div>
            </div>

            {/* Direct WhatsApp Send CTA */}
            <div className="space-y-2.5">
              <a
                href={buildWhatsAppOrderUrl(confirmedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-[#0B1210] font-display font-bold text-sm rounded-xl transition-colors"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span>
                  إرسال الطلب الآن إلى واتساب ({RESTAURANT_WHATSAPP_LOCAL})
                </span>
              </a>

              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(buildWhatsAppOrderMessage(confirmedOrder));
                    setCopiedMsg(true);
                    window.setTimeout(() => setCopiedMsg(false), 2200);
                  } catch {
                    setCopiedMsg(false);
                  }
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0B1210] hover:bg-[#132620] border border-[#1F3A30] text-xs font-medium text-emerald-100 rounded-lg transition-colors"
              >
                {copiedMsg ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4 text-amber-400" />
                )}
                <span>{copiedMsg ? 'تم نسخ رسالة الطلب' : 'نسخ نص رسالة الواتساب'}</span>
              </button>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setConfirmedOrder(null)}
                className="px-4 py-2 text-xs font-medium text-emerald-100 hover:text-white border border-[#1F3A30] rounded-lg transition-colors"
              >
                طلب وجبة إضافية
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 text-xs font-bold bg-[#132620] hover:bg-[#19332B] text-white border border-[#1F3A30] rounded-lg transition-colors"
              >
                إغلاق
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label className="block text-sm font-medium text-emerald-100/90 mb-2">
                اختر نسخة طبق الألفا
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['HB_ALPHA_CHICKEN_650', 'HB_ALPHA_BEEF_850'] as MealCode[]).map((code) => {
                  const variant = MEAL_VARIANTS[code];
                  const selected = mealCode === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setMealCode(code)}
                      className={`text-right p-3.5 rounded-xl border transition-colors ${
                        selected
                          ? 'bg-[#132620] border-amber-500 text-white'
                          : 'bg-[#0B1210] border-[#1F3A30] text-emerald-100/75 hover:border-emerald-700'
                      }`}
                    >
                      <div className="font-display text-sm font-bold">{variant.titleAr}</div>
                      <div className="mt-1 font-mono text-xs text-amber-400 tabular-nums">
                        {variant.priceRangeLabel}
                      </div>
                    </button>
                  );
                })}
              </div>
              {fieldErrors.mealCode && (
                <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.mealCode}</p>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#132620]/70 border border-[#1F3A30]">
              <div className="space-y-0.5">
                <label htmlFor="t-shot-toggle" className="text-sm font-semibold text-white cursor-pointer">
                  إضافة T-Booster Shot
                </label>
                <p className="text-xs text-emerald-100/70">
                  عصير رمان طبيعي مركز + زنجبيل طازج + رشة قرفة (+{T_SHOT_PRICE_DZD} دج)
                </p>
              </div>
              <input
                id="t-shot-toggle"
                type="checkbox"
                checked={includeTShot}
                onChange={(e) => setIncludeTShot(e.target.checked)}
                className="h-5 w-5 rounded border-[#1F3A30] bg-[#0B1210] text-amber-500 focus:ring-amber-500 cursor-pointer"
              />
            </div>

            {/* Delivery & Payment compact selectors */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryMode('PICKUP')}
                aria-pressed={deliveryMode === 'PICKUP'}
                className={`p-2.5 rounded-xl border text-xs font-bold transition-colors ${
                  deliveryMode === 'PICKUP'
                    ? 'bg-[#132620] border-amber-500 text-white'
                    : 'bg-[#0B1210] border-[#1F3A30] text-emerald-100/75'
                }`}
              >
                استلام من المطعم (مجاني · الكمونية)
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMode('DELIVERY_MILA')}
                aria-pressed={deliveryMode === 'DELIVERY_MILA'}
                className={`p-2.5 rounded-xl border text-xs font-bold transition-colors ${
                  deliveryMode === 'DELIVERY_MILA'
                    ? 'bg-[#132620] border-amber-500 text-white'
                    : 'bg-[#0B1210] border-[#1F3A30] text-emerald-100/75'
                }`}
              >
                توصيل في ميلة (+{DELIVERY_FEE_MILA_DZD} دج)
              </button>
            </div>

            {deliveryMode === 'DELIVERY_MILA' && (
              <div>
                <label
                  htmlFor="modal-district-input"
                  className="block text-xs font-medium text-emerald-100/90 mb-1"
                >
                  الحي أو عنوان التوصيل في ميلة
                </label>
                <input
                  id="modal-district-input"
                  type="text"
                  value={districtOrNote}
                  onChange={(e) => setDistrictOrNote(e.target.value)}
                  placeholder="مثال: حي 5 جويلية، ميلة"
                  className="w-full px-3.5 py-2 bg-[#0B1210] border border-[#1F3A30] rounded-lg text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-amber-500"
                />
                {fieldErrors.districtOrNote && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.districtOrNote}</p>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
                aria-pressed={paymentMethod === 'CASH_ON_DELIVERY'}
                className={`p-2.5 rounded-xl border text-xs font-bold transition-colors ${
                  paymentMethod === 'CASH_ON_DELIVERY'
                    ? 'bg-[#132620] border-amber-500 text-white'
                    : 'bg-[#0B1210] border-[#1F3A30] text-emerald-100/75'
                }`}
              >
                الدفع عند الاستلام
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('BARIDIMOB_EDAHABIA')}
                aria-pressed={paymentMethod === 'BARIDIMOB_EDAHABIA'}
                className={`p-2.5 rounded-xl border text-xs font-bold transition-colors ${
                  paymentMethod === 'BARIDIMOB_EDAHABIA'
                    ? 'bg-[#132620] border-amber-500 text-white'
                    : 'bg-[#0B1210] border-[#1F3A30] text-emerald-100/75'
                }`}
              >
                BaridiMob / الذهبية
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="order-customer-name" className="block text-sm font-medium text-emerald-100/90 mb-1.5">
                  الاسم الكامل
                </label>
                <input
                  id="order-customer-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="مثال: أمين بوعزيز"
                  className="w-full px-3.5 py-2.5 bg-[#0B1210] border border-[#1F3A30] rounded-lg text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-amber-500"
                />
                {fieldErrors.customerName && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.customerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="order-phone-number" className="block text-sm font-medium text-emerald-100/90 mb-1.5">
                  رقم الهاتف (الجزائر)
                </label>
                <input
                  id="order-phone-number"
                  type="tel"
                  dir="ltr"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="0550123456"
                  className="w-full px-3.5 py-2.5 bg-[#0B1210] border border-[#1F3A30] rounded-lg text-sm font-mono text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-amber-500 text-left"
                />
                {fieldErrors.phoneNumber && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.phoneNumber}</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-emerald-200/80 bg-[#0B1210] border border-[#1F3A30] rounded-lg px-3.5 py-2.5">
              <span className="inline-flex items-center gap-1.5">
                <PackageCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                عبوة كرتونية صحية 100% (ECO_NO_PLASTIC)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                620 سعرة · 52غ بروتين
              </span>
            </div>

            {submitError && (
              <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-950/50 border border-rose-800/60 rounded-lg px-3.5 py-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#1F3A30]">
              <div>
                <div className="text-xs text-emerald-100/60">
                  الإجمالي · واتساب المطعم:{' '}
                  <span dir="ltr" className="font-mono text-emerald-300">
                    {RESTAURANT_WHATSAPP_LOCAL}
                  </span>
                </div>
                <div className="font-mono text-2xl font-bold text-amber-400 tabular-nums">
                  {breakdown.total_dzd} دج
                </div>
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#0B1210] font-display font-bold text-sm rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSubmitting ? 'جاري تسجيل الطلب...' : 'تأكيد وإرسال للواتساب'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
