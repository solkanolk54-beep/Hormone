import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Award,
  Pill,
  AlertCircle,
  Sparkles,
  Loader2,
  ShoppingBag,
} from 'lucide-react';
import type { HormoneSummaryReport, MealCode } from './hormoneLogic';

interface HormoneSummaryReportsProps {
  userId: string;
  selectedDate: string;
  refreshVersion: number;
  onOpenOrderModal: (mealCode: MealCode) => void;
}

export const HormoneSummaryReports: React.FC<HormoneSummaryReportsProps> = ({
  userId,
  selectedDate,
  refreshVersion,
  onOpenOrderModal,
}) => {
  const [windowDays, setWindowDays] = useState<7 | 30>(7);
  const [report, setReport] = useState<HormoneSummaryReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetch(
      `/api/hormones/${encodeURIComponent(userId)}/summary?days=${windowDays}&date=${encodeURIComponent(selectedDate)}`
    )
      .then(async (res) => {
        if (!res.ok) {
          throw new Error('تعذر تحميل التقرير الدوري.');
        }
        return (await res.json()) as HormoneSummaryReport;
      })
      .then((data) => {
        if (active) {
          setReport(data);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'خطأ غير متوقع في التقرير.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId, windowDays, selectedDate, refreshVersion]);

  const showMealCta =
    report?.weakest_habit.key === 'healthy_fats_zinc' ||
    report?.weakest_habit.key === 'anti_estrogen' ||
    report?.weakest_habit.key === 'avoid_sugar_plastic';

  return (
    <section
      aria-labelledby="summary-reports-heading"
      className="bg-[#0D1915] border border-[#1F3A30] rounded-2xl p-6 sm:p-8 space-y-6"
    >
      {/* Header + 7d / 30d Segmented Control */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1F3A30]">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-400">
            <BarChart3 className="w-4 h-4" />
            <span>Performance Summary Reports</span>
          </div>
          <h2 id="summary-reports-heading" className="font-display text-xl font-bold text-white mt-1">
            التقارير الدورية (أسبوعي 7 أيام / شهري 30 يوماً)
          </h2>
          <p className="text-xs text-emerald-100/65 mt-0.5">
            تحليل نسب الالتزام بكل عادة واكتشاف أضعف حلقة لرفع التستوستيرون طبيعياً
          </p>
        </div>

        <div
          role="group"
          aria-label="نطاق التقرير الزمني"
          className="inline-flex items-center gap-1 p-1 bg-[#0B1210] border border-[#1F3A30] rounded-xl self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => setWindowDays(7)}
            aria-pressed={windowDays === 7}
            className={`px-4 py-2 text-xs font-display font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              windowDays === 7
                ? 'bg-amber-500 text-[#0B1210]'
                : 'text-emerald-100/75 hover:text-white'
            }`}
          >
            تقرير 7 أيام
          </button>
          <button
            type="button"
            onClick={() => setWindowDays(30)}
            aria-pressed={windowDays === 30}
            className={`px-4 py-2 text-xs font-display font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              windowDays === 30
                ? 'bg-amber-500 text-[#0B1210]'
                : 'text-emerald-100/75 hover:text-white'
            }`}
          >
            تقرير 30 يوماً
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-sm text-emerald-100/75">
          <Loader2 className="w-5 h-5 text-amber-400 animate-spin" />
          <span>جاري احتساب إحصائيات {windowDays} يوماً...</span>
        </div>
      ) : error || !report ? (
        <div className="py-8 px-4 rounded-xl bg-rose-950/40 border border-rose-800/60 text-sm text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error || 'تعذر قراءة بيانات التقرير.'}</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top 4 KPI Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#0B1210] border border-[#1F3A30] rounded-xl p-4">
              <div className="text-xs text-emerald-100/65">متوسط T-Score</div>
              <div
                data-testid="summary-average-score"
                className="mt-1 font-mono text-2xl font-bold text-amber-400 tabular-nums"
              >
                {report.average_score}%
              </div>
              <div className="mt-1 text-[11px] text-emerald-100/55">
                آخر {report.window_days} يوماً
              </div>
            </div>

            <div className="bg-[#0B1210] border border-[#1F3A30] rounded-xl p-4">
              <div className="flex items-center justify-between text-xs text-emerald-100/65">
                <span>أعلى نتيجة (Peak)</span>
                <Award className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div
                data-testid="summary-peak-score"
                className="mt-1 font-mono text-2xl font-bold text-emerald-400 tabular-nums"
              >
                {report.peak_score}%
              </div>
              <div className="mt-1 text-[11px] text-emerald-100/55">الذروة المسجلة</div>
            </div>

            <div className="bg-[#0B1210] border border-[#1F3A30] rounded-xl p-4">
              <div className="flex items-center justify-between text-xs text-emerald-100/65">
                <span>التزام المكملات</span>
                <Pill className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div
                data-testid="summary-supplement-adherence"
                className="mt-1 font-mono text-2xl font-bold text-white tabular-nums"
              >
                {report.supplement_adherence_pct}%
              </div>
              <div className="mt-1 text-[11px] text-emerald-100/55">D3+K2 · Zn · Mg · KSM-66</div>
            </div>

            <div className="bg-[#0B1210] border border-[#1F3A30] rounded-xl p-4">
              <div className="text-xs text-emerald-100/65">الأيام المسجلة</div>
              <div
                data-testid="summary-logged-days"
                className="mt-1 font-mono text-2xl font-bold text-white tabular-nums"
              >
                {report.logged_days}{' '}
                <span className="text-sm font-normal text-emerald-100/60">
                  / {report.window_days}
                </span>
              </div>
              <div className="mt-1 text-[11px] text-emerald-100/55">انتظام التتبع اليومي</div>
            </div>
          </div>

          {/* Habit Adherence Breakdown + Weakest Habit Recommendation */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 bg-[#0B1210] border border-[#1F3A30] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#1F3A30] pb-3">
                <h3 className="font-display text-sm sm:text-base font-bold text-white">
                  نسبة التزام كل عادة خلال {report.window_days} يوماً
                </h3>
                <span className="text-xs text-emerald-100/60">الأوزان النسبية للـ T-Score</span>
              </div>

              <div className="space-y-3.5">
                {report.habit_adherence.map((item) => {
                  const isWeakest = item.key === report.weakest_habit.key;
                  const barFill =
                    item.adherence_pct >= 75
                      ? 'bg-emerald-500'
                      : item.adherence_pct >= 50
                        ? 'bg-amber-500'
                        : 'bg-rose-500';
                  return (
                    <div key={item.key} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-medium ${
                            isWeakest ? 'text-amber-300 font-bold' : 'text-emerald-100/90'
                          }`}
                        >
                          {item.titleAr}
                        </span>
                        <span className="font-mono text-emerald-100/80 tabular-nums shrink-0">
                          {item.adherence_pct}% ({item.completed_days}/{report.logged_days})
                        </span>
                      </div>
                      <div className="h-2 w-full bg-[#132620] rounded-full overflow-hidden">
                        <div
                          style={{ width: `${item.adherence_pct}%` }}
                          className={`h-full ${barFill} transition-all duration-300`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#132620] border border-amber-500/40 rounded-xl p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-300">
                  <Sparkles className="w-4 h-4" />
                  <span>توصية التحسين الذكية</span>
                </div>
                <div>
                  <div className="text-xs text-emerald-100/70">أضعف عادة حالياً ({report.weakest_habit.adherence_pct}%):</div>
                  <h3
                    data-testid="summary-weakest-habit"
                    className="font-display text-base sm:text-lg font-bold text-white mt-0.5"
                  >
                    {report.weakest_habit.titleAr}
                  </h3>
                </div>
                <p className="text-sm text-emerald-50/85 leading-relaxed">
                  {report.recommendation_ar}
                </p>
              </div>

              {showMealCta && (
                <button
                  type="button"
                  onClick={() => onOpenOrderModal('HB_ALPHA_BEEF_850')}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-[#0B1210] font-display font-bold text-xs sm:text-sm rounded-lg transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>سد النقص الغذائي بطلب طبق الألفا الآن</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
