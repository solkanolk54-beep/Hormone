import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTScore,
  getHormoneStatus,
  calculateWeeklyAverage,
  calculateOrderTotal,
  validateQuickOrderForm,
  buildLast7DaysRange,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  DEFAULT_HABITS_STATE,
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

test('calculateOrderTotal applies Mila pricing and T-Booster Shot add-on', () => {
  assert.equal(calculateOrderTotal('HB_ALPHA_CHICKEN_650', false), 650);
  assert.equal(calculateOrderTotal('HB_ALPHA_CHICKEN_650', true), 850);
  assert.equal(calculateOrderTotal('HB_ALPHA_BEEF_850', false), 850);
  assert.equal(calculateOrderTotal('HB_ALPHA_BEEF_850', true), 1050);
});

test('validateQuickOrderForm rejects empty name, bad phone, or invalid meal code', () => {
  const invalid = validateQuickOrderForm({
    customerName: 'أ',
    phoneNumber: '1234',
    mealCode: 'INVALID',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.phoneNumber);
  assert.ok(invalid.errors.mealCode);

  const validDz = validateQuickOrderForm({
    customerName: 'كريم بن علي',
    phoneNumber: '0550 12 34 56',
    mealCode: 'HB_ALPHA_BEEF_850',
  });
  assert.equal(validDz.valid, true);
  assert.equal(validDz.normalizedPhone, '0550123456');
});

test('buildLast7DaysRange produces 7 chronological YYYY-MM-DD dates ending on target', () => {
  const days = buildLast7DaysRange('2026-12-07');
  assert.equal(days.length, 7);
  assert.equal(days[0], '2026-12-01');
  assert.equal(days[6], '2026-12-07');
});

test('buildWhatsAppOrderUrl encodes complete Arabic order summary for 213558327813', () => {
  const order = {
    id: 'SOL-AA11BB',
    user_id: 'demo-mila-athlete',
    customer_name: 'أمين بوعزيز',
    phone_number: '0550123456',
    meal_code: 'HB_ALPHA_BEEF_850' as const,
    meal_name: 'طبق الألفا — نسخة اللحم البقري على الفحم',
    include_t_shot: true,
    packaging: 'ECO_NO_PLASTIC' as const,
    total_price_dzd: 1050,
    status: 'PENDING' as const,
    created_at: '2026-12-07T12:00:00.000Z',
  };
  const msg = buildWhatsAppOrderMessage(order);
  assert.ok(msg.includes('SOL-AA11BB'));
  assert.ok(msg.includes('0550123456'));
  assert.ok(msg.includes('ECO_NO_PLASTIC'));
  assert.ok(msg.includes('1050 دج'));

  const url = buildWhatsAppOrderUrl(order);
  assert.ok(url.startsWith('https://wa.me/213558327813?text='));
  assert.ok(decodeURIComponent(url).includes('أمين بوعزيز'));
});
