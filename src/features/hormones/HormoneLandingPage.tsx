import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  ShieldCheck,
  Activity,
  Flame,
  Check,
  MapPin,
} from 'lucide-react';
import {
  ALPHA_MACROS,
  FAQ_ITEMS,
  MEAL_VARIANTS,
  PROBLEM_DISRUPTORS,
  SHOP_LOGO_SRC,
  SHOP_SLOGAN_EN,
  type MealCode,
  type QuickMealOrderRecord,
} from './hormoneLogic';
import { MarketingAssetsSection } from './MarketingAssetsSection';
import { DeliveryAndPaymentBox } from './DeliveryAndPaymentBox';

interface HormoneLandingPageProps {
  userId: string;
  onOrderCreated: (order: QuickMealOrderRecord) => void;
  onOpenOrderModal: (mealCode: MealCode) => void;
  onNavigateDashboard: () => void;
}

export const HormoneLandingPage: React.FC<HormoneLandingPageProps> = ({
  userId,
  onOrderCreated,
  onOpenOrderModal,
  onNavigateDashboard,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [chickenImgFailed, setChickenImgFailed] = useState(false);
  const [beefImgFailed, setBeefImgFailed] = useState(false);

  const chicken = MEAL_VARIANTS.HB_ALPHA_CHICKEN_650;
  const beef = MEAL_VARIANTS.HB_ALPHA_BEEF_850;

  return (
    <div className="bg-[#0B1210] text-[#F3F7F5]">
      {/* Hero Section */}
      <section className="pt-28 pb-16 lg:pt-32 lg:pb-24 border-b border-[#1F3A30]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            {/* Hero Copy */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border border-emerald-500/40 bg-[#073B13] shadow-lg shrink-0">
                    <img
                      src={SHOP_LOGO_SRC}
                      alt="شعار Healthy Brunchy Sol+"
                      className="w-full h-full object-cover object-top scale-105"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs sm:text-sm text-amber-400 font-medium">
                      <span dir="ltr" className="inline-block font-bold">Healthy_Brunchy Sol+</span>
                      <span aria-hidden="true" className="text-emerald-700">·</span>
                      <span>Elite Healthy Food</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-emerald-200/85">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-amber-400" />
                        ميلة (حي بن عزوز المكي "الكمونية")
                      </span>
                      <span aria-hidden="true" className="text-emerald-700">·</span>
                      <span dir="ltr" className="font-mono text-[11px] text-lime-300">
                        {SHOP_SLOGAN_EN}
                      </span>
                    </div>
                  </div>
                </div>

                <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.18] tracking-tight text-white text-balance">
                  التوازن الهرموني والأداء الطبيعي يبدأ من طبقك اليومي
                </h1>

                <p className="text-base sm:text-lg text-emerald-100/80 leading-relaxed max-w-2xl">
                  منظومة متكاملة تجمع بين طبق{' '}
                  <span dir="ltr" className="font-mono font-semibold text-amber-400">
                    Alpha Power Plate
                  </span>{' '}
                  المُعد لرفع التستوستيرون طبيعياً وخفض الإستروجين الزائد، وبين لوحة تتبع يومية تراقب مؤشر أدائك لحظة بلحظة.
                </p>

                {/* Trust Markers — unboxed typographic dividers */}
                <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-emerald-200/90 border-t border-[#1F3A30]">
                  <span className="pt-3 inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    0% بلاستيك ساخن (عبوات كرتونية)
                  </span>
                  <span className="pt-3 text-emerald-800" aria-hidden="true">/</span>
                  <span className="pt-3">زيت زيتون بكر ممتاز وزنك طبيعي</span>
                  <span className="pt-3 text-emerald-800" aria-hidden="true">/</span>
                  <span className="pt-3">متابعة مباشرة في ميلة</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenOrderModal('HB_ALPHA_BEEF_850')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-amber-500 hover:bg-amber-400 text-[#0B1210] font-display font-bold text-sm sm:text-base rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <span>اطلب طبق الألفا الآن</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onNavigateDashboard}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#132620] hover:bg-[#19332B] text-emerald-100 border border-[#1F3A30] font-display font-semibold text-sm sm:text-base rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <Activity className="w-4 h-4 text-amber-400" />
                  <span>افتح لوحة مؤشر التستوستيرون</span>
                </button>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] sm:min-h-[380px] rounded-2xl overflow-hidden border border-[#1F3A30] bg-[#132620]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_alpha_power_plate_1796678998687.jpg"
                    alt="طبق Alpha Power Plate في علبة كرتونية صحية خالية من البلاستيك"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full lg:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-8 bg-gradient-to-br from-[#0F3D2E] to-[#0B1210]">
                    <span className="font-display text-2xl font-bold text-amber-400">
                      Alpha Power Plate · Healthy_Brunchy Sol+
                    </span>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1210] via-[#0B1210]/90 to-transparent pt-16 p-5 flex items-end justify-between gap-4">
                  <div>
                    <div dir="ltr" className="font-mono text-xs text-amber-400">
                      ECO_NO_PLASTIC · KRAFT BOX
                    </div>
                    <div className="font-display text-base sm:text-lg font-bold text-white">
                      180غ بروتين مشوي + 2 بيض كامل + مضادات أروماتاز
                    </div>
                  </div>
                  <div className="text-left shrink-0">
                    <div className="text-xs text-emerald-100/70">ابتداءً من</div>
                    <div className="font-mono text-lg font-bold text-amber-400 tabular-nums">
                      650 دج
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column KPI / Macro strip in full-width row below hero split */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#0D1915] border border-[#1F3A30] rounded-xl p-4 sm:p-5">
              <div className="text-xs text-emerald-100/65">الطاقة الكلية للطبق</div>
              <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                {ALPHA_MACROS.calories}{' '}
                <span className="text-sm font-sans font-normal text-emerald-200/70">سعرة</span>
              </div>
            </div>
            <div className="bg-[#0D1915] border border-[#1F3A30] rounded-xl p-4 sm:p-5">
              <div className="text-xs text-emerald-100/65">بروتين صافي عالي التوافر</div>
              <div className="mt-1 font-mono text-2xl font-bold text-amber-400 tabular-nums">
                {ALPHA_MACROS.proteinG}g
              </div>
            </div>
            <div className="bg-[#0D1915] border border-[#1F3A30] rounded-xl p-4 sm:p-5">
              <div className="text-xs text-emerald-100/65">كربوهيدرات نظيفة</div>
              <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                {ALPHA_MACROS.carbsG}g
              </div>
            </div>
            <div className="bg-[#0D1915] border border-[#1F3A30] rounded-xl p-4 sm:p-5">
              <div className="text-xs text-emerald-100/65">دهون صحية داعمة للهرمونات</div>
              <div className="mt-1 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                {ALPHA_MACROS.fatsG}g
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section id="problem-solution" className="py-16 lg:py-24 bg-[#0D1915] border-b border-[#1F3A30]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-mono text-amber-400 mb-2">
              لماذا يتراجع الأداء الهرموني؟
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white text-balance">
              خمسة عوامل يومية تستنزف التستوستيرون وترفع الإستروجين بصمت
            </h2>
            <p className="mt-3 text-base text-emerald-100/75 leading-relaxed">
              تجاوزنا فكرة السعرات الفارغة لمعالجة الأسباب الجذرية التي تضعف الطاقة والكتلة العضلية والتركيز الذهني.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PROBLEM_DISRUPTORS.map((item) => (
              <div
                key={item.index}
                className="bg-[#0B1210] border border-[#1F3A30] rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="font-mono text-xs font-bold text-amber-400 mb-3 tabular-nums">
                    {item.index}.
                  </div>
                  <h3 className="font-display text-lg font-bold text-white mb-2">
                    {item.titleAr}
                  </h3>
                  <p className="text-sm text-emerald-100/75 leading-relaxed">
                    {item.detailAr}
                  </p>
                </div>
              </div>
            ))}

            {/* Dual Solution Callout Card */}
            <div className="bg-[#132620] border border-amber-500/40 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-300 mb-3">
                  <Flame className="w-4 h-4" />
                  <span>الحل المزدوج · Sol+ System</span>
                </div>
                <h3 className="font-display text-lg font-bold text-white mb-2">
                  التغذية الدقيقة + التتبع الرقمي اليومي
                </h3>
                <p className="text-sm text-emerald-100/80 leading-relaxed">
                  وجبة خالية تماماً من البلاستيك الساخن غنية بالزنك ومضادات الأروماتاز، مدعومة بلوحة قياس يومية لربط غذائك بنومك وتمرينك.
                </p>
              </div>
              <button
                type="button"
                onClick={onNavigateDashboard}
                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-amber-400 hover:text-amber-300 transition-colors self-start"
              >
                <span>جرّب متتبع مؤشر التستوستيرون</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Menu & Pricing Section */}
      <section id="menu-pricing" className="py-16 lg:py-24 bg-[#0B1210]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-mono text-amber-400 mb-2">
                قائمة ميلة المعتمدة · Alpha Power Plate
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-white text-balance">
                اختر نسختك من طبق الألفا بحساب ماكروز دقيق وتغليف خالٍ من البلاستيك
              </h2>
            </div>
            <div className="text-sm text-emerald-100/75">
              إضافة T-Booster Shot (رمان + زنجبيل + قرفة):{' '}
              <span className="font-mono font-bold text-amber-400 tabular-nums">+200 دج</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Chicken Card */}
            <article className="bg-[#0D1915] border border-[#1F3A30] rounded-2xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] w-full bg-[#132620] overflow-hidden">
                {!chickenImgFailed ? (
                  <img
                    src={chicken.imagePath}
                    alt={chicken.titleAr}
                    referrerPolicy="no-referrer"
                    onError={() => setChickenImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-emerald-200 font-display font-bold">
                    {chicken.titleAr}
                  </div>
                )}
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div dir="ltr" className="font-mono text-xs text-emerald-300/80">
                        {chicken.code}
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-white mt-1">
                        {chicken.titleAr}
                      </h3>
                    </div>
                    <div className="text-left shrink-0">
                      <div className="font-mono text-2xl font-bold text-amber-400 tabular-nums">
                        {chicken.priceRangeLabel}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-emerald-100/80 leading-relaxed">
                    {chicken.proteinSpecAr}
                  </p>

                  <ul className="space-y-2.5 pt-2 border-t border-[#1F3A30]">
                    {chicken.highlightsAr.map((line) => (
                      <li key={line} className="flex items-start gap-2.5 text-sm text-emerald-100/85">
                        <Check className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenOrderModal('HB_ALPHA_CHICKEN_650')}
                  className="w-full py-3.5 px-5 bg-[#132620] hover:bg-[#19332B] border border-amber-500/50 text-amber-300 hover:text-amber-200 font-display font-bold text-sm rounded-xl transition-colors"
                >
                  اطلب نسخة الدجاج المشوي — 650 دج
                </button>
              </div>
            </article>

            {/* Beef Card */}
            <article className="bg-[#0D1915] border border-amber-500/45 rounded-2xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] w-full bg-[#132620] overflow-hidden">
                {!beefImgFailed ? (
                  <img
                    src={beef.imagePath}
                    alt={beef.titleAr}
                    referrerPolicy="no-referrer"
                    onError={() => setBeefImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-amber-200 font-display font-bold">
                    {beef.titleAr}
                  </div>
                )}
              </div>
              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div dir="ltr" className="font-mono text-xs text-amber-400">
                        {beef.code} · الأعلى طلباً
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-white mt-1">
                        {beef.titleAr}
                      </h3>
                    </div>
                    <div className="text-left shrink-0">
                      <div className="font-mono text-2xl font-bold text-amber-400 tabular-nums">
                        {beef.priceRangeLabel}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-emerald-100/80 leading-relaxed">
                    {beef.proteinSpecAr}
                  </p>

                  <ul className="space-y-2.5 pt-2 border-t border-[#1F3A30]">
                    {beef.highlightsAr.map((line) => (
                      <li key={line} className="flex items-start gap-2.5 text-sm text-emerald-100/85">
                        <Check className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenOrderModal('HB_ALPHA_BEEF_850')}
                  className="w-full py-3.5 px-5 bg-amber-500 hover:bg-amber-400 text-[#0B1210] font-display font-bold text-sm rounded-xl transition-colors"
                >
                  اطلب نسخة اللحم البقري — 850 دج
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Mila Delivery & Payment Checkout Box */}
      <DeliveryAndPaymentBox userId={userId} onOrderCreated={onOrderCreated} />

      {/* Marketing & Poster Assets */}
      <MarketingAssetsSection />

      {/* FAQ Section */}
      <section id="faq" className="py-16 lg:py-24 bg-[#0B1210] border-t border-[#1F3A30]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-mono text-amber-400 mb-2">الأسئلة الشائعة</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              تفاصيل التحضير والتغليف الصحي والمتابعة في ميلة
            </h2>
          </div>

          <div className="divide-y divide-[#1F3A30] border-y border-[#1F3A30]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.q} className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-right font-display font-bold text-base sm:text-lg text-white hover:text-amber-300 transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-amber-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm sm:text-base text-emerald-100/75 leading-relaxed">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
