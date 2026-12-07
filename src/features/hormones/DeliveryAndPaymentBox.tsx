import React, { useState } from 'react';
import {
  Truck,
  Store,
  CreditCard,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  MessageCircle,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  MapPin,
} from 'lucide-react';
import {
  MEAL_VARIANTS,
  T_SHOT_PRICE_DZD,
  DELIVERY_FEE_MILA_DZD,
  RESTAURANT_WHATSAPP_LOCAL,
  DELIVERY_MODE_LABELS,
  PAYMENT_METHOD_LABELS,
  SHOP_INTERIOR_PHOTO_SRC,
  calculateCheckoutBreakdown,
  validateQuickOrderForm,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  type MealCode,
  type DeliveryMode,
  type PaymentMethod,
  type QuickMealOrderRecord,
} from './hormoneLogic';
import { auth, createQuickMealOrderFirestore } from '../../lib/firebase';

interface DeliveryAndPaymentBoxProps {
  userId: string;
  onOrderCreated: (order: QuickMealOrderRecord) => void;
}

export const DeliveryAndPaymentBox: React.FC<DeliveryAndPaymentBoxProps> = ({
  userId,
  onOrderCreated,
}) => {
  const [mealCode, setMealCode] = useState<MealCode>('HB_ALPHA_BEEF_850');
  const [includeTShot, setIncludeTShot] = useState<boolean>(false);
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('DELIVERY_MILA');
  const [districtOrNote, setDistrictOrNote] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH_ON_DELIVERY');
  const [customerName, setCustomerName] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmedOrder, setConfirmedOrder] = useState<QuickMealOrderRecord | null>(null);
  const [copiedMsg, setCopiedMsg] = useState<boolean>(false);
  const [interiorImgFailed, setInteriorImgFailed] = useState<boolean>(false);

  const breakdown = calculateCheckoutBreakdown(mealCode, includeTShot, deliveryMode);
  const selectedMeal = MEAL_VARIANTS[mealCode];

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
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
      const response = await fetch('/api/orders/checkout', {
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
        if (payload.fields) setFieldErrors(payload.fields);
        throw new Error(payload.error || 'تعذر تأكيد الطلب حالياً.');
      }

      if (auth.currentUser && auth.currentUser.emailVerified) {
        try {
          await createQuickMealOrderFirestore({
            uid: auth.currentUser.uid,
            customerName: customerName.trim(),
            phoneNumber: validation.normalizedPhone,
            mealCode,
            mealName: selectedMeal.titleAr,
            includeTShot,
            deliveryMode,
            districtOrNote: districtOrNote.trim(),
            paymentMethod,
            subtotalDzd: breakdown.subtotal_dzd,
            deliveryFeeDzd: breakdown.delivery_fee_dzd,
            totalDzd: breakdown.total_dzd,
          });
        } catch (fsErr) {
          console.error('Firestore checkout sync note:', fsErr);
        }
      }

      const created = payload.order as QuickMealOrderRecord;
      setConfirmedOrder(created);
      onOrderCreated(created);
      setCustomerName('');
      setPhoneNumber('');
      setDistrictOrNote('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'حدث خطأ أثناء تسجيل الطلب.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="delivery-checkout"
      className="py-16 lg:py-24 bg-[#0B1210] border-t border-[#1F3A30]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-mono text-amber-400 mb-2">
            الطلب المباشر في ميلة · التوصيل والدفع
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-white text-balance">
            صندوق التوصيل والدفع المعتمد في ميلة
          </h2>
          <p className="mt-3 text-base text-emerald-100/75 leading-relaxed">
            اختر نسختك من طبق الألفا، حدد الاستلام المجاني من المطعم أو التوصيل داخل ميلة (+200 دج)، واختر طريقة الدفع المناسبة لك مع احتساب فوري للإجمالي.
          </p>
        </div>

        {confirmedOrder ? (
          <div className="bg-[#0D1915] border border-emerald-500/50 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1F3A30]">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-xl font-bold text-white">
                    تم تأكيد طلبك وحجز التغليف الصحي (0% بلاستيك)
                  </h3>
                  <p className="text-sm text-emerald-100/75 mt-1">
                    مرجع الطلب:{' '}
                    <span className="font-mono font-bold text-amber-400">{confirmedOrder.id}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmedOrder(null)}
                className="px-4 py-2 text-xs font-bold bg-[#132620] hover:bg-[#19332B] text-white border border-[#1F3A30] rounded-lg transition-colors self-start sm:self-auto"
              >
                إنشاء طلب جديد
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="bg-[#0B1210] border border-[#1F3A30] rounded-xl p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-emerald-100/65">الوجبة:</span>
                  <span className="font-semibold text-white">{confirmedOrder.meal_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-100/65">T-Booster Shot:</span>
                  <span className="text-white">
                    {confirmedOrder.include_t_shot ? 'نعم (+200 دج)' : 'بدون'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-100/65">التغليف:</span>
                  <span className="font-mono text-emerald-300">{confirmedOrder.packaging}</span>
                </div>
              </div>

              <div className="bg-[#0B1210] border border-[#1F3A30] rounded-xl p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-emerald-100/65">الاستلام / التوصيل:</span>
                  <span className="text-white">{DELIVERY_MODE_LABELS[confirmedOrder.delivery_mode]}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-100/65">طريقة الدفع:</span>
                  <span className="text-white">{PAYMENT_METHOD_LABELS[confirmedOrder.payment_method]}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#1F3A30]">
                  <span className="text-emerald-100/80 font-bold">الإجمالي النهائي:</span>
                  <span className="font-mono text-lg font-bold text-amber-400 tabular-nums">
                    {confirmedOrder.total_dzd} دج
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={buildWhatsAppOrderUrl(confirmedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2.5 px-5 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-[#0B1210] font-display font-bold text-sm rounded-xl transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                <span>إرسال تفاصيل الطلب إلى واتساب ({RESTAURANT_WHATSAPP_LOCAL})</span>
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
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#132620] hover:bg-[#19332B] border border-[#1F3A30] text-xs font-bold text-emerald-100 rounded-xl transition-colors"
              >
                {copiedMsg ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4 text-amber-400" />
                )}
                <span>{copiedMsg ? 'تم نسخ نص الطلب' : 'نسخ نص رسالة الواتساب'}</span>
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleCheckoutSubmit}
            noValidate
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left/Main Form Controls */}
            <div className="lg:col-span-7 bg-[#0D1915] border border-[#1F3A30] rounded-2xl p-6 sm:p-8 space-y-6">
              {/* Step 1: Meal Variant */}
              <div className="space-y-3">
                <span className="block text-sm font-display font-bold text-white">
                  1. اختيار نسخة طبق الألفا
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(['HB_ALPHA_CHICKEN_650', 'HB_ALPHA_BEEF_850'] as MealCode[]).map((code) => {
                    const variant = MEAL_VARIANTS[code];
                    const selected = mealCode === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setMealCode(code)}
                        aria-pressed={selected}
                        className={`text-right p-4 rounded-xl border transition-colors ${
                          selected
                            ? 'bg-[#132620] border-amber-500 text-white'
                            : 'bg-[#0B1210] border-[#1F3A30] text-emerald-100/75 hover:border-emerald-700'
                        }`}
                      >
                        <div className="font-display text-sm font-bold">{variant.titleAr}</div>
                        <div className="mt-1 font-mono text-xs text-amber-400 tabular-nums">
                          {variant.priceDzd} دج
                        </div>
                      </button>
                    );
                  })}
                </div>

                <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#0B1210] border border-[#1F3A30] cursor-pointer">
                  <div>
                    <div className="text-sm font-bold text-white">إضافة T-Booster Shot</div>
                    <div className="text-xs text-emerald-100/70">
                      عصير رمان طبيعي مركز + زنجبيل طازج + رشة قرفة (+{T_SHOT_PRICE_DZD} دج)
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeTShot}
                    onChange={(e) => setIncludeTShot(e.target.checked)}
                    className="h-5 w-5 rounded border-[#1F3A30] bg-[#0D1915] text-amber-500 focus:ring-amber-500"
                  />
                </label>
              </div>

              {/* Step 2: Delivery in Mila or Pickup */}
              <div className="space-y-3 pt-4 border-t border-[#1F3A30]">
                <span className="block text-sm font-display font-bold text-white">
                  2. الاستلام أو التوصيل في ميلة
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDeliveryMode('DELIVERY_MILA')}
                    aria-pressed={deliveryMode === 'DELIVERY_MILA'}
                    className={`text-right p-4 rounded-xl border transition-colors flex items-start gap-3 ${
                      deliveryMode === 'DELIVERY_MILA'
                        ? 'bg-[#132620] border-amber-500 text-white'
                        : 'bg-[#0B1210] border-[#1F3A30] text-emerald-100/75 hover:border-emerald-700'
                    }`}
                  >
                    <Truck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-display text-sm font-bold">توصيل داخل ميلة</div>
                      <div className="font-mono text-xs text-amber-400 mt-0.5 tabular-nums">
                        +{DELIVERY_FEE_MILA_DZD} دج
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryMode('PICKUP')}
                    aria-pressed={deliveryMode === 'PICKUP'}
                    className={`text-right p-4 rounded-xl border transition-colors flex items-start gap-3 ${
                      deliveryMode === 'PICKUP'
                        ? 'bg-[#132620] border-amber-500 text-white'
                        : 'bg-[#0B1210] border-[#1F3A30] text-emerald-100/75 hover:border-emerald-700'
                    }`}
                  >
                    <Store className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-display text-sm font-bold">استلام من المطعم</div>
                      <div className="text-xs text-emerald-300 mt-0.5">
                        مجاني · حي بن عزوز المكي "الكمونية"
                      </div>
                    </div>
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="checkout-district"
                    className="block text-xs font-medium text-emerald-100/85 mb-1.5"
                  >
                    {deliveryMode === 'DELIVERY_MILA'
                      ? 'الحي / عنوان التوصيل داخل ميلة (إلزامي)'
                      : 'ملاحظة للمطبخ أو وقت الاستلام (اختياري)'}
                  </label>
                  <input
                    id="checkout-district"
                    type="text"
                    value={districtOrNote}
                    onChange={(e) => setDistrictOrNote(e.target.value)}
                    placeholder={
                      deliveryMode === 'DELIVERY_MILA'
                        ? 'مثال: حي قجال، مقابل البريد المركزي ميلة'
                        : 'مثال: الاستلام الساعة 18:30 بدون ملح إضافي'
                    }
                    className="w-full px-3.5 py-2.5 bg-[#0B1210] border border-[#1F3A30] rounded-lg text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-amber-500"
                  />
                  {fieldErrors.districtOrNote && (
                    <p className="mt-1 text-xs text-rose-400">{fieldErrors.districtOrNote}</p>
                  )}
                </div>
              </div>

              {/* Step 3: Payment Method & Contact */}
              <div className="space-y-4 pt-4 border-t border-[#1F3A30]">
                <span className="block text-sm font-display font-bold text-white">
                  3. طريقة الدفع وبيانات التواصل
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
                    aria-pressed={paymentMethod === 'CASH_ON_DELIVERY'}
                    className={`text-right p-3.5 rounded-xl border transition-colors flex items-center gap-3 ${
                      paymentMethod === 'CASH_ON_DELIVERY'
                        ? 'bg-[#132620] border-amber-500 text-white'
                        : 'bg-[#0B1210] border-[#1F3A30] text-emerald-100/75 hover:border-emerald-700'
                    }`}
                  >
                    <Banknote className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span className="text-xs sm:text-sm font-bold">الدفع عند الاستلام</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('BARIDIMOB_EDAHABIA')}
                    aria-pressed={paymentMethod === 'BARIDIMOB_EDAHABIA'}
                    className={`text-right p-3.5 rounded-xl border transition-colors flex items-center gap-3 ${
                      paymentMethod === 'BARIDIMOB_EDAHABIA'
                        ? 'bg-[#132620] border-amber-500 text-white'
                        : 'bg-[#0B1210] border-[#1F3A30] text-emerald-100/75 hover:border-emerald-700'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-amber-400 shrink-0" />
                    <span className="text-xs sm:text-sm font-bold">BaridiMob / الذهبية</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="block text-xs font-medium text-emerald-100/85 mb-1.5"
                    >
                      الاسم الكامل
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="مثال: رياض بن محمد"
                      className="w-full px-3.5 py-2.5 bg-[#0B1210] border border-[#1F3A30] rounded-lg text-sm text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-amber-500"
                    />
                    {fieldErrors.customerName && (
                      <p className="mt-1 text-xs text-rose-400">{fieldErrors.customerName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-medium text-emerald-100/85 mb-1.5"
                    >
                      رقم الهاتف (الجزائر)
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      dir="ltr"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="0551234567"
                      className="w-full px-3.5 py-2.5 bg-[#0B1210] border border-[#1F3A30] rounded-lg text-sm font-mono text-white placeholder:text-emerald-100/35 focus:outline-none focus:border-amber-500 text-left"
                    />
                    {fieldErrors.phoneNumber && (
                      <p className="mt-1 text-xs text-rose-400">{fieldErrors.phoneNumber}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Summary & Instant Calculation Card + Mila Shop Showcase */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-[#0D1915] border border-amber-500/40 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="pb-4 border-b border-[#1F3A30]">
                <div className="text-xs font-mono text-amber-400">ملخص الفاتورة الفوري</div>
                <h3 className="font-display text-xl font-bold text-white mt-1">
                  {selectedMeal.titleAr}
                </h3>
                <p className="text-xs text-emerald-100/70 mt-1">{selectedMeal.proteinSpecAr}</p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-emerald-100/75">سعر الوجبة</span>
                  <span className="font-mono text-white tabular-nums">
                    {selectedMeal.priceDzd} دج
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-emerald-100/75">إضافة T-Booster Shot</span>
                  <span className="font-mono text-white tabular-nums">
                    {includeTShot ? `+${T_SHOT_PRICE_DZD} دج` : '0 دج'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-emerald-100/75">المجموع الفرعي</span>
                  <span
                    data-testid="checkout-subtotal"
                    className="font-mono text-white tabular-nums"
                  >
                    {breakdown.subtotal_dzd} دج
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-emerald-100/75">
                    {deliveryMode === 'DELIVERY_MILA' ? 'رسوم التوصيل (ميلة)' : 'استلام من المطعم'}
                  </span>
                  <span
                    data-testid="checkout-delivery-fee"
                    className="font-mono text-emerald-300 tabular-nums"
                  >
                    {breakdown.delivery_fee_dzd} دج
                  </span>
                </div>
                <div className="pt-3 border-t border-[#1F3A30] flex items-center justify-between">
                  <span className="font-display font-bold text-white">الإجمالي المستحق</span>
                  <span
                    data-testid="checkout-total"
                    className="font-mono text-2xl font-bold text-amber-400 tabular-nums"
                  >
                    {breakdown.total_dzd} دج
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#132620] border border-[#1F3A30] flex items-center gap-3 text-xs text-emerald-100/85">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>
                  عبوة كرتونية معتمدة خالية 100% من البلاستيك الساخن{' '}
                  <span dir="ltr" className="font-mono text-emerald-300 whitespace-nowrap">
                    (ECO_NO_PLASTIC)
                  </span>
                </span>
              </div>

              {submitError && (
                <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-950/50 border border-rose-800/60 rounded-lg px-3.5 py-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#0B1210] font-display font-bold text-sm sm:text-base rounded-xl transition-colors"
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {isSubmitting ? 'جاري تسجيل الطلب...' : `تأكيد الطلب — ${breakdown.total_dzd} دج`}
              </button>

              <p className="text-[11px] text-center text-emerald-100/60">
                بعد التأكيد سيظهر زر الإرسال الفوري لواتساب المطعم{' '}
                <span dir="ltr" className="font-mono text-emerald-300">
                  {RESTAURANT_WHATSAPP_LOCAL}
                </span>
              </p>
              </div>

              {/* Authentic Mila Restaurant Photo Card */}
              <div className="bg-[#0D1915] border border-[#1F3A30] rounded-2xl overflow-hidden">
                <div className="relative h-56 sm:h-64 w-full bg-[#132620]">
                  {!interiorImgFailed ? (
                    <img
                      src={SHOP_INTERIOR_PHOTO_SRC}
                      alt="صورة داخلية لمطعم Healthy Brunchy Sol+ في حي بن عزوز المكي الكمونية ميلة"
                      onError={() => setInteriorImgFailed(true)}
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm text-emerald-200 font-display">
                      مطعم Healthy_Brunchy Sol+ — ميلة
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1210] via-[#0B1210]/20 to-transparent" />
                  <div className="absolute bottom-3 inset-x-4 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                      <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>حي بن عزوز المكي "الكمونية"، ميلة</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-[#0B1210]/85 border border-emerald-500/40 text-[11px] font-bold text-emerald-300 whitespace-nowrap">
                      استلام مجاني
                    </span>
                  </div>
                </div>
                <div className="p-4 text-xs text-emerald-100/75 leading-relaxed">
                  من داخل مطعم <span dir="ltr" className="font-semibold text-white">Healthy_Brunchy Sol+</span> — تحضير فوري عند الطلب واستلام مباشر مجاني من المحل أو توصيل سريع داخل أحياء ميلة.
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
