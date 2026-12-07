import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTScore,
  getHormoneStatus,
  calculateWeeklyAverage,
  calculateCheckoutBreakdown,
  calculateOrderTotal,
  validateQuickOrderForm,
  buildLast7DaysRange,
  buildLastNDaysRange,
  computeHormoneSummaryReport,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  DEFAULT_HABITS_STATE,
  DEFAULT_SUPPLEMENTS_STATE,
  type HormoneDailyLogRecord,
} from './hormoneLogic';

test('calculateTScore computes exact weighted sum up to 100', () => {
  assert.equal(calculateTScore(DEFAULT_HABITS_STATE), 0);
  assert.equal(
    calculateTScore({
      sleep_7h: true,
      heavy_resistance: true,
      healthy_fats_zinc: false,
      anti_estrogen: false,
      avoid_sugar_plastic: false,
    }),
    50
  );
  assert.equal(
    calculateTScore({
      sleep_7h: true,
      heavy_resistance: true,
      healthy_fats_zinc: true,
      anti_estrogen: false,
      avoid_sugar_plastic: false,
    }),
    70
  );
  assert.equal(
    calculateTScore({
      sleep_7h: true,
      heavy_resistance: true,
      healthy_fats_zinc: true,
      anti_estrogen: true,
      avoid_sugar_plastic: true,
    }),
    100
  );
});

test('getHormoneStatus maps score thresholds to dynamic Arabic statuses', () => {
  assert.equal(getHormoneStatus(85).label, 'ذروة الأداء الهرموني');
  assert.equal(getHormoneStatus(80).tone, 'emerald');
  assert.equal(getHormoneStatus(65).label, 'توازن جيد');
  assert.equal(getHormoneStatus(50).tone, 'amber');
  assert.equal(getHormoneStatus(30).label, 'يحتاج إلى تحسين');
  assert.equal(getHormoneStatus(0).tone, 'rose');
});

test('calculateWeeklyAverage computes accurate rounded average', () => {
  assert.equal(calculateWeeklyAverage([]), 0);
  assert.equal(calculateWeeklyAverage([60, 70, 80, 90, 75, 85, 100]), 80);
});

test('calculateCheckoutBreakdown and calculateOrderTotal apply Mila pricing, T-Shot, and delivery fee', () => {
  assert.deepEqual(calculateCheckoutBreakdown('HB_ALPHA_CHICKEN_650', false, 'PICKUP'), {
    subtotal_dzd: 650,
    delivery_fee_dzd: 0,
    total_dzd: 650,
  });
  assert.deepEqual(calculateCheckoutBreakdown('HB_ALPHA_CHICKEN_650', true, 'DELIVERY_MILA'), {
    subtotal_dzd: 850,
    delivery_fee_dzd: 200,
    total_dzd: 1050,
  });
  assert.deepEqual(calculateCheckoutBreakdown('HB_ALPHA_BEEF_850', true, 'DELIVERY_MILA'), {
    subtotal_dzd: 1050,
    delivery_fee_dzd: 200,
    total_dzd: 1250,
  });
  assert.equal(calculateOrderTotal('HB_ALPHA_BEEF_850', false, 'PICKUP'), 850);
  assert.equal(calculateOrderTotal('HB_ALPHA_BEEF_850', false, 'DELIVERY_MILA'), 1050);
});

test('validateQuickOrderForm rejects invalid inputs and requires district for DELIVERY_MILA', () => {
  const invalid = validateQuickOrderForm({
    customerName: 'أ',
    phoneNumber: '1234',
    mealCode: 'INVALID',
    deliveryMode: 'DELIVERY_MILA',
    districtOrNote: '',
    paymentMethod: 'BAD',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.phoneNumber);
  assert.ok(invalid.errors.mealCode);
  assert.ok(invalid.errors.districtOrNote);
  assert.ok(invalid.errors.paymentMethod);

  const validDelivery = validateQuickOrderForm({
    customerName: 'كريم بن علي',
    phoneNumber: '0550 12 34 56',
    mealCode: 'HB_ALPHA_BEEF_850',
    deliveryMode: 'DELIVERY_MILA',
    districtOrNote: 'حي قجال، ميلة',
    paymentMethod: 'BARIDIMOB_EDAHABIA',
  });
  assert.equal(validDelivery.valid, true);
  assert.equal(validDelivery.normalizedPhone, '0550123456');
});

test('buildLast7DaysRange and buildLastNDaysRange produce accurate chronological ISO dates', () => {
  const days7 = buildLast7DaysRange('2026-12-07');
  assert.equal(days7.length, 7);
  assert.equal(days7[0], '2026-12-01');
  assert.equal(days7[6], '2026-12-07');

  const days30 = buildLastNDaysRange('2026-12-07', 30);
  assert.equal(days30.length, 30);
  assert.equal(days30[29], '2026-12-07');
});

test('computeHormoneSummaryReport calculates averages, peak, supplement adherence, and weakest habit recommendation', () => {
  const logs: HormoneDailyLogRecord[] = [
    {
      user_id: 'u1',
      log_date: '2026-12-06',
      daily_score: 75,
      habits_state: {
        sleep_7h: true,
        heavy_resistance: false,
        healthy_fats_zinc: true,
        anti_estrogen: true,
        avoid_sugar_plastic: true,
      },
      supplements_state: {
        ...DEFAULT_SUPPLEMENTS_STATE,
        vit_d3_k2: true,
        zinc_picolinate: true,
      },
      created_at: '2026-12-06T10:00:00Z',
      updated_at: '2026-12-06T10:00:00Z',
    },
    {
      user_id: 'u1',
      log_date: '2026-12-07',
      daily_score: 100,
      habits_state: {
        sleep_7h: true,
        heavy_resistance: true,
        healthy_fats_zinc: true,
        anti_estrogen: true,
        avoid_sugar_plastic: true,
      },
      supplements_state: {
        vit_d3_k2: true,
        zinc_picolinate: true,
        magnesium_glycinate: true,
        ashwagandha_ksm66: true,
      },
      created_at: '2026-12-07T10:00:00Z',
      updated_at: '2026-12-07T10:00:00Z',
    },
  ];

  const report = computeHormoneSummaryReport(logs, '2026-12-07', 7);
  assert.equal(report.window_days, 7);
  assert.equal(report.logged_days, 2);
  assert.equal(report.average_score, 88);
  assert.equal(report.peak_score, 100);
  assert.equal(report.supplement_adherence_pct, 75); // 6 / 8
  assert.equal(report.weakest_habit.key, 'heavy_resistance');
  assert.equal(report.weakest_habit.adherence_pct, 50);
  assert.ok(report.recommendation_ar.length > 10);
});

test('buildWhatsAppOrderUrl encodes full delivery, payment, and total summary for 213558327813', () => {
  const order = {
    id: 'SOL-AA11BB',
    user_id: 'demo-mila-athlete',
    customer_name: 'أمين بوعزيز',
    phone_number: '0550123456',
    meal_code: 'HB_ALPHA_BEEF_850' as const,
    meal_name: 'طبق الألفا — نسخة اللحم البقري على الفحم',
    include_t_shot: true,
    packaging: 'ECO_NO_PLASTIC' as const,
    delivery_mode: 'DELIVERY_MILA' as const,
    district_or_note: 'حي 5 جويلية، ميلة',
    payment_method: 'BARIDIMOB_EDAHABIA' as const,
    subtotal_dzd: 1050,
    delivery_fee_dzd: 200,
    total_dzd: 1250,
    total_price_dzd: 1250,
    status: 'PENDING' as const,
    created_at: '2026-12-07T12:00:00.000Z',
  };
  const msg = buildWhatsAppOrderMessage(order);
  assert.ok(msg.includes('SOL-AA11BB'));
  assert.ok(msg.includes('0550123456'));
  assert.ok(msg.includes('ECO_NO_PLASTIC'));
  assert.ok(msg.includes('حي 5 جويلية، ميلة'));
  assert.ok(msg.includes('BaridiMob'));
  assert.ok(msg.includes('1250 دج'));

  const url = buildWhatsAppOrderUrl(order);
  assert.ok(url.startsWith('https://wa.me/213558327813?text='));
  assert.ok(decodeURIComponent(url).includes('أمين بوعزيز'));
});
