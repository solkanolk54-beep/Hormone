import React, { useState } from 'react';
import { Copy, Check, ShieldCheck } from 'lucide-react';
import { ALPHA_MACROS, MARKETING_POST_AR, SHOP_LOGO_SRC } from './hormoneLogic';

export const MarketingAssetsSection: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [posterImgFailed, setPosterImgFailed] = useState(false);
  const [shotImgFailed, setShotImgFailed] = useState(false);

  const handleCopyPost = async () => {
    try {
      await navigator.clipboard.writeText(MARKETING_POST_AR);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="marketing-assets"
      className="py-16 lg:py-24 border-t border-[#1F3A30] bg-[#0D1915]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-mono tracking-wide text-amber-400 mb-2">
            Elite Healthy Food · الحملة التسويقية والبصرية
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#F3F7F5] text-balance">
            بوستر الحملة ومنشور فيسبوك وإنستغرام الجاهز للإطلاق في ميلة
          </h2>
          <p className="mt-3 text-base text-emerald-100/75 leading-relaxed">
            تصميم بصري يبرز العلبة الكرتونية الصحية وبطاقات الماكروز الدقيقة مع نص إعلاني مباشر لجمهور الرياضيين والمهتمين بالأداء الهرموني.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Visual Kraft Box Campaign Poster */}
          <div className="lg:col-span-5 bg-[#0B1210] border border-[#1F3A30] rounded-2xl overflow-hidden flex flex-col">
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#132620]">
              {!posterImgFailed ? (
                <img
                  src="/src/assets/images/poster_alpha_campaign_1796679000317.jpg"
                  alt="بوستر طبق الألفا Alpha Power Plate في علبة كرتونية خالية من البلاستيك"
                  referrerPolicy="no-referrer"
                  onError={() => setPosterImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-[#0F3D2E] to-[#0B1210]">
                  <ShieldCheck className="w-12 h-12 text-amber-400 mb-3" />
                  <div className="font-display text-xl font-bold text-white">
                    Alpha Power Plate
                  </div>
                </div>
              )}

              {/* Measured scrim overlay for WCAG AA text legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1210] via-[#0B1210]/35 to-[#0B1210]/70 flex flex-col justify-between p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-11 h-11 rounded-xl overflow-hidden border border-emerald-400/50 bg-[#073B13] shadow-md shrink-0">
                      <img
                        src={SHOP_LOGO_SRC}
                        alt="شعار مطعم Healthy Brunchy Sol+"
                        className="w-full h-full object-cover object-top scale-105"
                      />
                    </span>
                    <div>
                      <div dir="ltr" className="font-display text-sm font-bold text-amber-400">
                        Healthy_Brunchy Sol+
                      </div>
                      <div className="text-xs text-emerald-100/80">
                        ميلة · حي بن عزوز المكي "الكمونية"
                      </div>
                    </div>
                  </div>
                  <div
                    dir="ltr"
                    className="px-2.5 py-1 border border-emerald-400/70 bg-[#0B1210]/85 text-emerald-300 font-mono text-[11px] font-bold tracking-wider uppercase rounded"
                  >
                    0% PLASTIC PACKAGING
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div dir="ltr" className="font-mono text-xs text-amber-300 tracking-wide">
                      ALPHA POWER PLATE
                    </div>
                    <div className="font-display text-2xl font-bold text-white mt-0.5">
                      طاقة هرمونية صافية في علبة كرتون
                    </div>
                  </div>

                  {/* 4 Macro Cards */}
                  <div dir="ltr" className="grid grid-cols-4 gap-2">
                    <div className="bg-[#0D1915]/90 border border-[#1F3A30] rounded-lg p-2 text-center">
                      <div className="font-mono text-sm font-bold text-amber-400 tabular-nums">
                        {ALPHA_MACROS.proteinG}g
                      </div>
                      <div className="font-mono text-[10px] text-emerald-100/80">PROTEIN</div>
                    </div>
                    <div className="bg-[#0D1915]/90 border border-[#1F3A30] rounded-lg p-2 text-center">
                      <div className="font-mono text-sm font-bold text-white tabular-nums">
                        {ALPHA_MACROS.calories}
                      </div>
                      <div className="font-mono text-[10px] text-emerald-100/80">KCAL</div>
                    </div>
                    <div className="bg-[#0D1915]/90 border border-[#1F3A30] rounded-lg p-2 text-center">
                      <div className="font-mono text-sm font-bold text-white tabular-nums">
                        {ALPHA_MACROS.carbsG}g
                      </div>
                      <div className="font-mono text-[10px] text-emerald-100/80">CARBS</div>
                    </div>
                    <div className="bg-[#0D1915]/90 border border-[#1F3A30] rounded-lg p-2 text-center">
                      <div className="font-mono text-sm font-bold text-emerald-300 tabular-nums">
                        {ALPHA_MACROS.fatsG}g
                      </div>
                      <div className="font-mono text-[10px] text-emerald-100/80">FATS</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Copy-Ready Ad Post + T-Booster Shot Spotlight */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="bg-[#0B1210] border border-[#1F3A30] rounded-2xl p-6 flex-1 flex flex-col">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#1F3A30]">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    منشور فيسبوك وإنستغرام الجاهز للنشر
                  </h3>
                  <p className="text-xs text-emerald-100/65">
                    يبرز رفع التستوستيرون طبيعياً، الماكروز، الأسعار في ميلة، وتغليف ECO_NO_PLASTIC
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPost}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-400 text-[#0B1210] transition-colors whitespace-nowrap shrink-0"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'تم النسخ بنجاح' : 'نسخ النص الإعلاني'}
                </button>
              </div>
              <pre className="mt-4 text-sm text-emerald-50/90 whitespace-pre-wrap font-sans leading-relaxed flex-1">
                {MARKETING_POST_AR}
              </pre>
            </div>

            {/* T-Booster Shot Add-on Strip */}
            <div className="bg-[#132620] border border-[#1F3A30] rounded-2xl p-5 flex items-center gap-5">
              <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#0B1210] border border-[#1F3A30]">
                {!shotImgFailed ? (
                  <img
                    src="/src/assets/images/t_booster_shot_1796679000091.jpg"
                    alt="جرعة T-Booster Shot من الرمان والزنجبيل والقرفة"
                    referrerPolicy="no-referrer"
                    onError={() => setShotImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-rose-950 to-[#0B1210]" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-base font-bold text-white">
                    إضافة T-Booster Shot الطبيعية
                  </h4>
                  <span className="font-mono text-sm font-bold text-amber-400 tabular-nums shrink-0">
                    +200 دج
                  </span>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-emerald-100/75 leading-relaxed">
                  عصير رمان طبيعي مركز + زنجبيل طازج + رشة قرفة لدعم تدفق الدم وتقليل الإجهاد التأكسدي مع طبق الألفا.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
