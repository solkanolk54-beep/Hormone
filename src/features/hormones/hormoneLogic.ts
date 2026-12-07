export type MealCode = 'HB_ALPHA_CHICKEN_650' | 'HB_ALPHA_BEEF_850';

export type DeliveryMode = 'PICKUP' | 'DELIVERY_MILA';
export type PaymentMethod = 'CASH_ON_DELIVERY' | 'BARIDIMOB_EDAHABIA';
export type OrderStatus = 'PENDING' | 'PREPARING' | 'READY' | 'DELIVERED';

export type HabitKey =
  | 'sleep_7h'
  | 'heavy_resistance'
  | 'healthy_fats_zinc'
  | 'anti_estrogen'
  | 'avoid_sugar_plastic';

export type SupplementKey =
  | 'vit_d3_k2'
  | 'zinc_picolinate'
  | 'magnesium_glycinate'
  | 'ashwagandha_ksm66';

export type HabitsState = Record<HabitKey, boolean>;
export type SupplementsState = Record<SupplementKey, boolean>;

export interface HormoneDailyLogRecord {
  user_id: string;
  log_date: string;
  daily_score: number;
  habits_state: HabitsState;
  supplements_state: SupplementsState;
  created_at: string;
  updated_at: string;
}

export interface QuickMealOrderRecord {
  id: string;
  user_id: string;
  customer_name: string;
  phone_number: string;
  meal_code: MealCode;
  meal_name: string;
  include_t_shot: boolean;
  packaging: 'ECO_NO_PLASTIC';
  delivery_mode: DeliveryMode;
  district_or_note: string;
  payment_method: PaymentMethod;
  subtotal_dzd: number;
  delivery_fee_dzd: number;
  total_dzd: number;
  total_price_dzd: number;
  status: OrderStatus;
  created_at: string;
}

export interface MealVariant {
  code: MealCode;
  titleAr: string;
  subtitleAr: string;
  proteinSpecAr: string;
  proteinShortAr: string;
  priceDzd: number;
  priceRangeLabel: string;
  directCostDzd: number;
  netMarginLabel: string;
  imagePath: string;
  highlightsAr: string[];
}

export const T_SHOT_PRICE_DZD = 200;
export const DELIVERY_FEE_MILA_DZD = 200;
export const SHOP_LOGO_SRC = '/assets/aistudio/IMG_20261115_211053_ae490a6d.png';
export const SHOP_INTERIOR_PHOTO_SRC = '/assets/aistudio/1794337974379_282949e1.jpg';
export const SHOP_SLOGAN_EN = 'Eat Healthy .. Live Stronger';

export const ALPHA_MACROS = {
  calories: 620,
  proteinG: 52,
  carbsG: 45,
  fatsG: 24,
} as const;

export const DELIVERY_MODE_LABELS: Record<DeliveryMode, string> = {
  PICKUP: 'استلام مجاني من المطعم (ميلة — حي بن عزوز المكي "الكمونية")',
  DELIVERY_MILA: 'توصيل داخل مدينة ميلة (+200 دج)',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH_ON_DELIVERY: 'الدفع عند الاستلام (نقداً)',
  BARIDIMOB_EDAHABIA: 'BaridiMob / البطاقة الذهبية',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'قيد الانتظار',
  PREPARING: 'قيد التحضير',
  READY: 'جاهز للتسليم',
  DELIVERED: 'تم التسليم',
};

export const MEAL_VARIANTS: Record<MealCode, MealVariant> = {
  HB_ALPHA_CHICKEN_650: {
    code: 'HB_ALPHA_CHICKEN_650',
    titleAr: 'طبق الألفا — نسخة الدجاج المشوي',
    subtitleAr: 'Alpha Power Plate · Chicken Edition',
    proteinSpecAr: '180غ صدر دجاج مشوي متبل بالثوم والزنجبيل والكركم',
    proteinShortAr: 'دجاج مشوي (180غ)',
    priceDzd: 650,
    priceRangeLabel: '650 دج',
    directCostDzd: 400,
    netMarginLabel: '~250 دج',
    imagePath: '/src/assets/images/chicken_alpha_plate_1796678998555.jpg',
    highlightsAr: [
      '180غ صدر دجاج مشوي + 2 بيض مسلوق كامل',
      '120غ بروكلي مطهو على البخار + جرجير + فطر أبيض',
      '150غ أرز بسمتي أو خبز شعير كامل + 15مل زيت زيتون بكر + 10غ بذور يقطين',
      'عبوة كرتونية صحية 100% خالية من البلاستيك الساخن',
    ],
  },
  HB_ALPHA_BEEF_850: {
    code: 'HB_ALPHA_BEEF_850',
    titleAr: 'طبق الألفا — نسخة اللحم البقري على الفحم',
    subtitleAr: 'Alpha Power Plate · Charcoal Beef Edition',
    proteinSpecAr: '180غ لحم بقري مشوي على الفحم غني بالزنك والكرياتين الطبيعي',
    proteinShortAr: 'لحم بقري على الفحم (180غ)',
    priceDzd: 850,
    priceRangeLabel: '850 – 900 دج',
    directCostDzd: 580,
    netMarginLabel: '~270 – 320 دج',
    imagePath: '/src/assets/images/beef_alpha_plate_1796678999419.jpg',
    highlightsAr: [
      '180غ لحم بقري على الفحم + 2 بيض مسلوق كامل',
      '120غ بروكلي مطهو على البخار + جرجير + فطر أبيض مضاد للأروماتاز',
      '150غ أرز بسمتي أو خبز شعير كامل + 15مل زيت زيتون بكر + 10غ بذور يقطين',
      'عبوة كرتونية صحية 100% خالية من البلاستيك الساخن',
    ],
  },
};

export interface HabitConfigItem {
  key: HabitKey;
  titleAr: string;
  detailAr: string;
  recommendationAr: string;
  weight: number;
}

export const HABITS_CONFIG: HabitConfigItem[] = [
  {
    key: 'sleep_7h',
    titleAr: 'النوم العميق (+7 ساعات)',
    detailAr: 'إفراز ذروة هرمون النمو والتستوستيرون الليلي وخفض الكورتيزول الصباحي.',
    recommendationAr:
      'ثبّت موعد نومك قبل منتصف الليل بـ 7 إلى 8 ساعات متواصلة، وتجنّب الشاشات قبل النوم بـ 45 دقيقة مع جرعة Magnesium Glycinate.',
    weight: 25,
  },
  {
    key: 'heavy_resistance',
    titleAr: 'تمرين مقاومة ثقيل',
    detailAr: 'تمارين مركبة (سكوات، ديدليفت، دفع) لتحفيز المستقبلات الأندروجينية.',
    recommendationAr:
      'أدرج 3 إلى 4 حصص أسبوعية من التمارين المركبة (سكوات، ضغط، سحب) بكثافة عالية لتحفيز التستوستيرون الحر.',
    weight: 25,
  },
  {
    key: 'healthy_fats_zinc',
    titleAr: 'دهون صحية وزنك (زيت زيتون + بيض + بذور يقطين)',
    detailAr: 'توفير الكوليسترول الجيد والزنك اللازمين لتصنيع التستوستيرون طبيعياً.',
    recommendationAr:
      'احرص على تناول طبق Alpha Power Plate بانتظام مع 2 بيض كامل وزيت الزيتون البكر وبذور اليقطين لتغطية حاجة الزنك والدهون الأساسية.',
    weight: 20,
  },
  {
    key: 'anti_estrogen',
    titleAr: 'مضادات الإستروجين (بروكلي + جرجير + فطر + رمان)',
    detailAr: 'تثبيط إنزيم الأروماتاز طبيعياً وتقليل تحويل التستوستيرون إلى إستروجين زائد.',
    recommendationAr:
      'أضف حصة البروكلي والفطر الأبيض والجرجير يومياً مع T-Booster Shot بالرمان والزنجبيل لكبح إنزيم الأروماتاز طبيعياً.',
    weight: 15,
  },
  {
    key: 'avoid_sugar_plastic',
    titleAr: 'تجنب السكريات والبلاستيك الساخن (0% BPA)',
    detailAr: 'منع ارتفاع الأنسولين المفاجئ وحماية الجسم من محاكيات الإستروجين البلاستيكية.',
    recommendationAr:
      'امنع نهائياً تقديم أو تسخين الوجبات الساخنة في البلاستيك، واستبدل السكريات البسيطة بالكربوهيدرات المعقدة مثل الأرز البسمتي والشعير.',
    weight: 15,
  },
];

export interface SupplementConfigItem {
  key: SupplementKey;
  name: string;
  doseAr: string;
  roleAr: string;
}

export const SUPPLEMENTS_CONFIG: SupplementConfigItem[] = [
  {
    key: 'vit_d3_k2',
    name: 'Vitamin D3 + K2',
    doseAr: '5000 IU صباحاً مع وجبة دهنية',
    roleAr: 'دعم تخليق الهرمونات الستيرويدية وامتصاص الكالسيوم.',
  },
  {
    key: 'zinc_picolinate',
    name: 'Zinc Picolinate',
    doseAr: '25–30 ملغ بعد الوجبة الرئيسية',
    roleAr: 'عنصر أساسي لمنع ارتفاع الأروماتاز ودعم الخصوبة والطاقة.',
  },
  {
    key: 'magnesium_glycinate',
    name: 'Magnesium Glycinate',
    doseAr: '400 ملغ قبل النوم بـ 45 دقيقة',
    roleAr: 'تحسين جودة النوم العميق وزيادة التستوستيرون الحر.',
  },
  {
    key: 'ashwagandha_ksm66',
    name: 'Ashwagandha KSM-66',
    doseAr: '600 ملغ مساءً أو بعد التمرين',
    roleAr: 'خفض الكورتيزول المزمن ودعم التعافي العصبي والبدني.',
  },
];

export const DEFAULT_HABITS_STATE: HabitsState = {
  sleep_7h: false,
  heavy_resistance: false,
  healthy_fats_zinc: false,
  anti_estrogen: false,
  avoid_sugar_plastic: false,
};

export const DEFAULT_SUPPLEMENTS_STATE: SupplementsState = {
  vit_d3_k2: false,
  zinc_picolinate: false,
  magnesium_glycinate: false,
  ashwagandha_ksm66: false,
};

export function calculateTScore(habits: Partial<HabitsState>): number {
  let total = 0;
  for (const item of HABITS_CONFIG) {
    if (habits[item.key] === true) {
      total += item.weight;
    }
  }
  return Math.max(0, Math.min(100, total));
}

export interface HormoneStatusInfo {
  label: string;
  tone: 'emerald' | 'amber' | 'rose';
  guidance: string;
}

export function getHormoneStatus(score: number): HormoneStatusInfo {
  if (score >= 80) {
    return {
      label: 'ذروة الأداء الهرموني',
      tone: 'emerald',
      guidance: 'بيئة بيولوجية مثالية لإنتاج التستوستيرون الطبيعي وكبح الإستروجين الزائد.',
    };
  }
  if (score >= 50) {
    return {
      label: 'توازن جيد',
      tone: 'amber',
      guidance: 'مسار تصاعدي مستقر؛ أكمل العادات المتبقية للوصول إلى نطاق الذروة (+80%).',
    };
  }
  return {
    label: 'يحتاج إلى تحسين',
    tone: 'rose',
    guidance: 'نقاط أساسية غير مكتملة اليوم؛ ركز على النوم، المقاومة، والوجبة الخالية من البلاستيك.',
  };
}

export function calculateWeeklyAverage(scores: number[]): number {
  if (scores.length === 0) return 0;
  const sum = scores.reduce((acc, v) => acc + v, 0);
  return Math.round(sum / scores.length);
}

export interface OrderCheckoutBreakdown {
  subtotal_dzd: number;
  delivery_fee_dzd: number;
  total_dzd: number;
}

export function calculateCheckoutBreakdown(
  mealCode: MealCode,
  includeTShot: boolean,
  deliveryMode: DeliveryMode = 'PICKUP'
): OrderCheckoutBreakdown {
  const base = MEAL_VARIANTS[mealCode].priceDzd;
  const subtotal_dzd = base + (includeTShot ? T_SHOT_PRICE_DZD : 0);
  const delivery_fee_dzd = deliveryMode === 'DELIVERY_MILA' ? DELIVERY_FEE_MILA_DZD : 0;
  return {
    subtotal_dzd,
    delivery_fee_dzd,
    total_dzd: subtotal_dzd + delivery_fee_dzd,
  };
}

export function calculateOrderTotal(
  mealCode: MealCode,
  includeTShot: boolean,
  deliveryMode: DeliveryMode = 'PICKUP'
): number {
  return calculateCheckoutBreakdown(mealCode, includeTShot, deliveryMode).total_dzd;
}

export interface QuickOrderValidationResult {
  valid: boolean;
  normalizedPhone: string;
  errors: {
    customerName?: string;
    phoneNumber?: string;
    mealCode?: string;
    deliveryMode?: string;
    districtOrNote?: string;
    paymentMethod?: string;
  };
}

export function validateQuickOrderForm(input: {
  customerName: string;
  phoneNumber: string;
  mealCode: string;
  deliveryMode?: string;
  districtOrNote?: string;
  paymentMethod?: string;
}): QuickOrderValidationResult {
  const errors: QuickOrderValidationResult['errors'] = {};
  const trimmedName = input.customerName.trim();
  const compactPhone = input.phoneNumber.replace(/[\s\-().]/g, '');
  const deliveryMode = (input.deliveryMode || 'PICKUP') as string;
  const paymentMethod = (input.paymentMethod || 'CASH_ON_DELIVERY') as string;
  const district = (input.districtOrNote || '').trim();

  if (trimmedName.length < 2 || trimmedName.length > 80) {
    errors.customerName = 'يرجى إدخال الاسم الكامل (حرفان على الأقل).';
  }

  const dzPhoneRegex = /^(?:\+?213|0)[567][0-9]{8}$/;
  if (!dzPhoneRegex.test(compactPhone)) {
    errors.phoneNumber = 'يرجى إدخال رقم هاتف جزائري صحيح (مثال: 0550123456).';
  }

  if (input.mealCode !== 'HB_ALPHA_CHICKEN_650' && input.mealCode !== 'HB_ALPHA_BEEF_850') {
    errors.mealCode = 'يرجى اختيار نسخة طبق الألفا المطلوبة.';
  }

  if (deliveryMode !== 'PICKUP' && deliveryMode !== 'DELIVERY_MILA') {
    errors.deliveryMode = 'يرجى اختيار طريقة الاستلام أو التوصيل.';
  }

  if (deliveryMode === 'DELIVERY_MILA' && (district.length < 3 || district.length > 160)) {
    errors.districtOrNote = 'يرجى إدخال اسم الحي أو العنوان داخل ميلة للتوصيل.';
  } else if (district.length > 160) {
    errors.districtOrNote = 'يجب ألا تتجاوز الملاحظة 160 حرفاً.';
  }

  if (paymentMethod !== 'CASH_ON_DELIVERY' && paymentMethod !== 'BARIDIMOB_EDAHABIA') {
    errors.paymentMethod = 'يرجى اختيار طريقة دفع صالحة.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    normalizedPhone: compactPhone,
    errors,
  };
}

export const RESTAURANT_WHATSAPP_LOCAL = '0558327813';
export const RESTAURANT_WHATSAPP_INTL = '213558327813';

export function buildWhatsAppOrderMessage(order: QuickMealOrderRecord): string {
  const shotLine = order.include_t_shot ? 'نعم (+200 دج)' : 'لا';
  const deliveryLabel =
    order.delivery_mode === 'DELIVERY_MILA'
      ? `توصيل داخل ميلة (+${order.delivery_fee_dzd} دج)`
      : 'استلام مجاني من المطعم (حي بن عزوز المكي "الكمونية")';
  const paymentLabel =
    order.payment_method === 'BARIDIMOB_EDAHABIA'
      ? 'BaridiMob / البطاقة الذهبية'
      : 'الدفع عند الاستلام';

  const lines = [
    'طلب جديد — Healthy_Brunchy Sol+ (ميلة)',
    `رقم المرجع: ${order.id}`,
    `الاسم: ${order.customer_name}`,
    `الهاتف: ${order.phone_number}`,
    `الوجبة: ${order.meal_name} (${order.meal_code})`,
    `إضافة T-Booster Shot: ${shotLine}`,
    `التغليف: ${order.packaging} (0% بلاستيك ساخن)`,
    `الاستلام / التوصيل: ${deliveryLabel}`,
  ];
  if (order.district_or_note) {
    lines.push(`العنوان / الملاحظة: ${order.district_or_note}`);
  }
  lines.push(`الدفع: ${paymentLabel}`);
  lines.push(`المجموع الفرعي: ${order.subtotal_dzd} دج | التوصيل: ${order.delivery_fee_dzd} دج`);
  lines.push(`الإجمالي النهائي: ${order.total_dzd} دج`);
  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(order: QuickMealOrderRecord): string {
  const text = buildWhatsAppOrderMessage(order);
  return `https://wa.me/${RESTAURANT_WHATSAPP_INTL}?text=${encodeURIComponent(text)}`;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildLastNDaysRange(endDateIso: string, days: number): string[] {
  const parts = endDateIso.split('-').map(Number);
  const base = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  const result: string[] = [];
  for (let offset = days - 1; offset >= 0; offset--) {
    const dt = new Date(base.getTime() - offset * 86400000);
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dt.getUTCDate()).padStart(2, '0');
    result.push(`${y}-${m}-${d}`);
  }
  return result;
}

export function buildLast7DaysRange(endDateIso: string): string[] {
  return buildLastNDaysRange(endDateIso, 7);
}

export interface HabitAdherenceItem {
  key: HabitKey;
  titleAr: string;
  weight: number;
  completed_days: number;
  adherence_pct: number;
}

export interface HormoneSummaryReport {
  window_days: 7 | 30;
  logged_days: number;
  average_score: number;
  peak_score: number;
  supplement_adherence_pct: number;
  habit_adherence: HabitAdherenceItem[];
  weakest_habit: HabitAdherenceItem;
  recommendation_ar: string;
  daily_series: Array<{
    log_date: string;
    daily_score: number;
    logged: boolean;
  }>;
}

export function computeHormoneSummaryReport(
  logs: HormoneDailyLogRecord[],
  endDateIso: string,
  days: 7 | 30
): HormoneSummaryReport {
  const dateRange = buildLastNDaysRange(endDateIso, days);
  const logByDate = new Map<string, HormoneDailyLogRecord>();
  for (const log of logs) {
    logByDate.set(log.log_date, log);
  }

  const daily_series = dateRange.map((d) => {
    const found = logByDate.get(d);
    return {
      log_date: d,
      daily_score: found ? found.daily_score : 0,
      logged: Boolean(found),
    };
  });

  const windowLogs = dateRange
    .map((d) => logByDate.get(d))
    .filter((item): item is HormoneDailyLogRecord => Boolean(item));

  const logged_days = windowLogs.length;
  const average_score =
    logged_days > 0
      ? Math.round(windowLogs.reduce((acc, l) => acc + l.daily_score, 0) / logged_days)
      : 0;
  const peak_score =
    logged_days > 0 ? Math.max(...windowLogs.map((l) => l.daily_score)) : 0;

  let totalSupplementsChecked = 0;
  for (const log of windowLogs) {
    for (const sup of SUPPLEMENTS_CONFIG) {
      if (log.supplements_state?.[sup.key] === true) {
        totalSupplementsChecked += 1;
      }
    }
  }
  const supplement_adherence_pct =
    logged_days > 0
      ? Math.round((totalSupplementsChecked / (logged_days * SUPPLEMENTS_CONFIG.length)) * 100)
      : 0;

  const habit_adherence: HabitAdherenceItem[] = HABITS_CONFIG.map((h) => {
    const completed_days = windowLogs.filter((l) => l.habits_state?.[h.key] === true).length;
    const adherence_pct = logged_days > 0 ? Math.round((completed_days / logged_days) * 100) : 0;
    return {
      key: h.key,
      titleAr: h.titleAr,
      weight: h.weight,
      completed_days,
      adherence_pct,
    };
  });

  const sortedByWeakest = [...habit_adherence].sort((a, b) => {
    if (a.adherence_pct !== b.adherence_pct) {
      return a.adherence_pct - b.adherence_pct;
    }
    return b.weight - a.weight;
  });

  const weakest_habit = sortedByWeakest[0];
  const habitMeta = HABITS_CONFIG.find((h) => h.key === weakest_habit.key);
  const recommendation_ar =
    logged_days === 0
      ? 'ابدأ بتسجيل عادات اليوم الأول في القائمة اليومية لتوليد توصية مخصصة لمؤشرك.'
      : habitMeta?.recommendationAr || '';

  return {
    window_days: days,
    logged_days,
    average_score,
    peak_score,
    supplement_adherence_pct,
    habit_adherence,
    weakest_habit,
    recommendation_ar,
    daily_series,
  };
}

export const PROBLEM_DISRUPTORS = [
  {
    index: '01',
    titleAr: 'البلاستيك الساخن وتسرب BPA',
    detailAr: 'وضع الطعام الساخن في علب بلاستيكية يطلق مركبات الزينوإستروجين المحاكية للإستروجين الأنثوي داخل جسمك.',
  },
  {
    index: '02',
    titleAr: 'السكريات والوجبات السريعة',
    detailAr: 'ارتفاع الأنسولين الحاد والزيوت المهدرجة يسببان التهاباً مزمناً وهبوطاً حاداً في التستوستيرون الحر.',
  },
  {
    index: '03',
    titleAr: 'نقص الدهون المشبعة الصحية والزنك',
    detailAr: 'الأنظمة القليلة بالدهون تحرم الغدد الصماء من الكوليسترول الحيوي والزنك اللازمين لبناء الهرمون الذكري.',
  },
  {
    index: '04',
    titleAr: 'إهمال مضادات الأروماتاز الطبيعية',
    detailAr: 'غياب البروكلي والجرجير والفطر الأبيض يترك إنزيم الأروماتاز يحول التستوستيرون إلى إستروجين زائد.',
  },
  {
    index: '05',
    titleAr: 'السهر المزمن وارتفاع الكورتيزول',
    detailAr: 'قلة النوم العميق ترفع الكورتيزول الذي يثبط محور الغدة النخامية ويضعف التعافي العضلي والذهني.',
  },
];

export const FAQ_ITEMS = [
  {
    q: 'لماذا تصرّون على العبوة الكرتونية الخالية 100% من البلاستيك الساخن؟',
    a: 'الحرارة العالية للطعام داخل العلب البلاستيكية تسرّب مركبات الفثالات وBPA التي تحاكي الإستروجين في الجسم. في Healthy_Brunchy Sol+ ميلة، نستخدم عبوات كرتونية صحية معتمدة (ECO_NO_PLASTIC) تحفظ جودة الماكروز ونظافة التوازن الهرموني.',
  },
  {
    q: 'ما هي خيارات التوصيل والدفع المعتمدة في ميلة؟',
    a: 'نوفر الاستلام المجاني من المطعم في ميلة (حي بن عزوز المكي "الكمونية") أو التوصيل السريع داخل أحياء ميلة برسوم مرجعية +200 دج، مع دعم الدفع نقداً عند الاستلام أو عبر BaridiMob والبطاقة الذهبية.',
  },
  {
    q: 'ما الفرق بين نسخة الدجاج (650 دج) ونسخة اللحم البقري (850 دج)؟',
    a: 'نسخة الدجاج تمنحك 180غ صدر دجاج متبل بالثوم والزنجبيل والكركم بسعر يومي اقتصادي (650 دج)، بينما تمنحك نسخة اللحم البقري على الفحم جرعة طبيعية أغنى بالزنك والحديد والكرياتين (850–900 دج).',
  },
  {
    q: 'كيف يرتبط الطبق مع لوحة التتبع والتقارير الأسبوعية والشهرية؟',
    a: 'التغذية تمثل ركيزة أساسية (الدهون الصحية، الزنك، ومضادات الأروماتاز = 35% من المؤشر)، وتكملها مع تتبع النوم العميق وتمرين المقاومة لمراقبة تقرير 7 أيام و30 يوماً واكتشاف أضعف عادة لتحسينها.',
  },
];

export const MARKETING_POST_AR = `🔥 هل تشعر بخمول دائم أو بطء في التعافي رغم التمرين؟
السبب غالباً ليس في جدولك التدريبي... بل في التوازن الهرموني!

مابين البلاستيك الساخن (BPA)، الزيوت المهدرجة، ونقص الزنك ومضادات الأروماتاز، يخسر جسمك جزءاً كبيراً من أدائه الطبيعي يومياً.

نقدم لكم في ميلة من خط Elite Healthy Food by Healthy_Brunchy Sol+ (حي بن عزوز المكي "الكمونية"):
🥩 طبق الألفا — Alpha Power Plate
المصمم علمياً لدعم التستوستيرون طبيعياً وخفض الإستروجين الزائد:
• 180غ بروتين مشوي (لحم بقري على الفحم أو دجاج متبل بالثوم والزنجبيل والكركم)
• 2 بيض مسلوق كامل + 15مل زيت زيتون بكر ممتاز + 10غ بذور يقطين محمصة (دهون صحية + زنك)
• 120غ بروكلي على البخار + جرجير + فطر أبيض (مضادات أروماتاز طبيعية)
• 150غ أرز بسمتي أو خبز شعير كامل

📊 القيمة الغذائية الدقيقة للطبق:
620 سعرة حرارية | 52غ بروتين | 45غ كارب | 24غ دهون صحية

📦 الميزة الفارقة: علبة كرتونية صحية 100% خالية من البلاستيك الساخن (0% Hot Plastic)

💰 الأسعار والتوصيل في ميلة:
• نسخة الدجاج المشوي: 650 دج
• نسخة اللحم البقري على الفحم: 850 – 900 دج
• إضافة T-Booster Shot (رمان مركز + زنجبيل + قرفة): +200 دج
• استلام مجاني من المطعم أو توصيل داخل ميلة (+200 دج) — دفع عند الاستلام أو BaridiMob / الذهبية

📍 الموقع: ميلة — حي بن عزوز المكي "الكمونية" (Healthy_Brunchy Sol+)
📲 اطلب وجبتك الآن وراقب مؤشر أدائك اليومي عبر منصتنا الرقمية!`;
