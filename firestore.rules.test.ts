import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesContent = fs.readFileSync('firestore.rules', 'utf8');

test('firestore.rules enforces default-deny catch-all and strict schema checks', () => {
  assert.match(rulesContent, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /isValidHormoneDailyLog\(incoming\(\)\)/);
  assert.match(rulesContent, /isValidQuickMealOrder\(incoming\(\)\)/);
  assert.ok(rulesContent.includes("data.packaging == 'ECO_NO_PLASTIC'"));
  assert.match(rulesContent, /affectedKeys\(\)\.hasOnly/);
});

test('Dirty Dozen payload constraints exist in firestore.rules', () => {
  const requiredGuards = [
    'isValidId',
    'isValidHabitsMap',
    'isValidSupplementsMap',
    'incoming().created_at == request.time',
    'incoming().updated_at == request.time',
    "existing().status != 'DELIVERED'",
    "data.meal_code in ['HB_ALPHA_CHICKEN_650', 'HB_ALPHA_BEEF_850']",
    "data.delivery_mode in ['PICKUP', 'DELIVERY_MILA']",
    "data.payment_method in ['CASH_ON_DELIVERY', 'BARIDIMOB_EDAHABIA']",
    "data.status in ['PENDING', 'PREPARING', 'READY', 'DELIVERED']",
  ];
  for (const guard of requiredGuards) {
    assert.ok(rulesContent.includes(guard), `Missing guard: ${guard}`);
  }
});
