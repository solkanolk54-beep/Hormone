import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  MEAL_VARIANTS,
  DEFAULT_HABITS_STATE,
  DEFAULT_SUPPLEMENTS_STATE,
  calculateTScore,
  calculateCheckoutBreakdown,
  calculateWeeklyAverage,
  validateQuickOrderForm,
  buildLast7DaysRange,
  buildLastNDaysRange,
  computeHormoneSummaryReport,
  getTodayIsoDate,
} from './src/features/hormones/hormoneLogic.ts';
import type {
  HabitsState,
  SupplementsState,
  HormoneDailyLogRecord,
  QuickMealOrderRecord,
  MealCode,
  DeliveryMode,
  PaymentMethod,
  OrderStatus,
} from './src/features/hormones/hormoneLogic.ts';

interface StaffCredentialRecord {
  salt: string;
  hash: string;
  claimed_at: string;
}

interface StoreSchema {
  hormone_daily_logs: HormoneDailyLogRecord[];
  quick_meal_orders: QuickMealOrderRecord[];
  staff_credential?: StaffCredentialRecord | null;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'solplus-store.json');
const STAFF_TOKEN_SECRET =
  process.env.STAFF_TOKEN_SECRET || crypto.randomBytes(32).toString('hex');

const SEED_PRESETS: Array<{
  habits: HabitsState;
  supplements: SupplementsState;
}> = [
  {
    habits: { ...DEFAULT_HABITS_STATE, sleep_7h: true, heavy_resistance: true },
    supplements: { ...DEFAULT_SUPPLEMENTS_STATE, vit_d3_k2: true },
  },
  {
    habits: {
      ...DEFAULT_HABITS_STATE,
      sleep_7h: true,
      heavy_resistance: true,
      healthy_fats_zinc: true,
    },
    supplements: {
      ...DEFAULT_SUPPLEMENTS_STATE,
      vit_d3_k2: true,
      zinc_picolinate: true,
    },
  },
  {
    habits: {
      ...DEFAULT_HABITS_STATE,
      sleep_7h: true,
      heavy_resistance: true,
      healthy_fats_zinc: true,
      anti_estrogen: true,
    },
    supplements: {
      ...DEFAULT_SUPPLEMENTS_STATE,
      vit_d3_k2: true,
      zinc_picolinate: true,
      magnesium_glycinate: true,
    },
  },
  {
    habits: {
      ...DEFAULT_HABITS_STATE,
      sleep_7h: true,
      healthy_fats_zinc: true,
      anti_estrogen: true,
    },
    supplements: {
      ...DEFAULT_SUPPLEMENTS_STATE,
      vit_d3_k2: true,
      magnesium_glycinate: true,
    },
  },
  {
    habits: {
      ...DEFAULT_HABITS_STATE,
      sleep_7h: true,
      heavy_resistance: true,
      healthy_fats_zinc: true,
      avoid_sugar_plastic: true,
    },
    supplements: {
      ...DEFAULT_SUPPLEMENTS_STATE,
      vit_d3_k2: true,
      zinc_picolinate: true,
      ashwagandha_ksm66: true,
    },
  },
  {
    habits: {
      sleep_7h: true,
      heavy_resistance: true,
      healthy_fats_zinc: true,
      anti_estrogen: true,
      avoid_sugar_plastic: true,
    },
    supplements: {
      vit_d3_k2: true,
      zinc_picolinate: true,
      magnesium_glycinate: true,
      ashwagandha_ksm66: true,
    },
  },
  {
    habits: {
      ...DEFAULT_HABITS_STATE,
      sleep_7h: true,
      heavy_resistance: true,
      healthy_fats_zinc: true,
    },
    supplements: {
      ...DEFAULT_SUPPLEMENTS_STATE,
      vit_d3_k2: true,
      zinc_picolinate: true,
    },
  },
];

function normalizeOrderRecord(raw: Record<string, unknown>): QuickMealOrderRecord {
  const mealCode: MealCode =
    raw.meal_code === 'HB_ALPHA_CHICKEN_650' ? 'HB_ALPHA_CHICKEN_650' : 'HB_ALPHA_BEEF_850';
  const includeTShot = Boolean(raw.include_t_shot);
  const deliveryMode: DeliveryMode =
    raw.delivery_mode === 'DELIVERY_MILA' ? 'DELIVERY_MILA' : 'PICKUP';
  const paymentMethod: PaymentMethod =
    raw.payment_method === 'BARIDIMOB_EDAHABIA' ? 'BARIDIMOB_EDAHABIA' : 'CASH_ON_DELIVERY';
  const breakdown = calculateCheckoutBreakdown(mealCode, includeTShot, deliveryMode);

  let status: OrderStatus = 'PENDING';
  if (raw.status === 'PREPARING' || raw.status === 'READY' || raw.status === 'DELIVERED') {
    status = raw.status;
  } else if (raw.status === 'COMPLETED') {
    status = 'DELIVERED';
  }

  const subtotal =
    typeof raw.subtotal_dzd === 'number' ? raw.subtotal_dzd : breakdown.subtotal_dzd;
  const deliveryFee =
    typeof raw.delivery_fee_dzd === 'number' ? raw.delivery_fee_dzd : breakdown.delivery_fee_dzd;
  const total =
    typeof raw.total_dzd === 'number'
      ? raw.total_dzd
      : typeof raw.total_price_dzd === 'number'
        ? raw.total_price_dzd
        : breakdown.total_dzd;

  return {
    id: typeof raw.id === 'string' ? raw.id : `SOL-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    user_id: typeof raw.user_id === 'string' ? raw.user_id : 'guest-mila',
    customer_name: typeof raw.customer_name === 'string' ? raw.customer_name : 'عميل ميلة',
    phone_number: typeof raw.phone_number === 'string' ? raw.phone_number : '0550000000',
    meal_code: mealCode,
    meal_name:
      typeof raw.meal_name === 'string' ? raw.meal_name : MEAL_VARIANTS[mealCode].titleAr,
    include_t_shot: includeTShot,
    packaging: 'ECO_NO_PLASTIC',
    delivery_mode: deliveryMode,
    district_or_note: typeof raw.district_or_note === 'string' ? raw.district_or_note : '',
    payment_method: paymentMethod,
    subtotal_dzd: subtotal,
    delivery_fee_dzd: deliveryFee,
    total_dzd: total,
    total_price_dzd: total,
    status,
    created_at:
      typeof raw.created_at === 'string' ? raw.created_at : new Date().toISOString(),
  };
}

function buildDemoLogsForDates(dates: string[]): HormoneDailyLogRecord[] {
  const nowIso = new Date().toISOString();
  return dates.map((d, idx) => {
    const preset = SEED_PRESETS[(idx + 2) % SEED_PRESETS.length];
    return {
      user_id: 'demo-mila-athlete',
      log_date: d,
      daily_score: calculateTScore(preset.habits),
      habits_state: { ...preset.habits },
      supplements_state: { ...preset.supplements },
      created_at: nowIso,
      updated_at: nowIso,
    };
  });
}

function ensureStoreFile(): StoreSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const today = getTodayIsoDate();

  if (!fs.existsSync(STORE_PATH)) {
    const dates30 = buildLastNDaysRange(today, 30);
    const initialLogs = buildDemoLogsForDates(dates30);
    const initialOrders: QuickMealOrderRecord[] = [
      {
        id: 'SOL-MILA01',
        user_id: 'demo-mila-athlete',
        customer_name: 'حسام الدين ب.',
        phone_number: '0551408822',
        meal_code: 'HB_ALPHA_BEEF_850',
        meal_name: MEAL_VARIANTS.HB_ALPHA_BEEF_850.titleAr,
        include_t_shot: true,
        packaging: 'ECO_NO_PLASTIC',
        delivery_mode: 'DELIVERY_MILA',
        district_or_note: 'حي قجال — قرب الثانوية',
        payment_method: 'CASH_ON_DELIVERY',
        subtotal_dzd: 1050,
        delivery_fee_dzd: 200,
        total_dzd: 1250,
        total_price_dzd: 1250,
        status: 'PREPARING',
        created_at: new Date(Date.now() - 45 * 60000).toISOString(),
      },
      {
        id: 'SOL-MILA02',
        user_id: 'demo-mila-athlete',
        customer_name: 'بلال ز.',
        phone_number: '0662910433',
        meal_code: 'HB_ALPHA_CHICKEN_650',
        meal_name: MEAL_VARIANTS.HB_ALPHA_CHICKEN_650.titleAr,
        include_t_shot: false,
        packaging: 'ECO_NO_PLASTIC',
        delivery_mode: 'PICKUP',
        district_or_note: 'استلام مباشر بعد التمرين 18:30',
        payment_method: 'BARIDIMOB_EDAHABIA',
        subtotal_dzd: 650,
        delivery_fee_dzd: 0,
        total_dzd: 650,
        total_price_dzd: 650,
        status: 'READY',
        created_at: new Date(Date.now() - 95 * 60000).toISOString(),
      },
    ];

    const initialData: StoreSchema = {
      hormone_daily_logs: initialLogs,
      quick_meal_orders: initialOrders,
      staff_credential: null,
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initialData, null, 2), 'utf8');
    return initialData;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreSchema>;
    const logs = Array.isArray(parsed.hormone_daily_logs) ? parsed.hormone_daily_logs : [];
    const orders = Array.isArray(parsed.quick_meal_orders)
      ? parsed.quick_meal_orders.map((o) =>
          normalizeOrderRecord((o || {}) as unknown as Record<string, unknown>)
        )
      : [];

    // Backfill older days up to 30 days for demo user without overwriting existing dates
    const existingDemoDates = new Set(
      logs.filter((l) => l.user_id === 'demo-mila-athlete').map((l) => l.log_date)
    );
    const missingDates = buildLastNDaysRange(today, 30).filter(
      (d) => !existingDemoDates.has(d)
    );
    let mutated = false;
    if (missingDates.length > 0 && existingDemoDates.size <= 10) {
      logs.push(...buildDemoLogsForDates(missingDates));
      mutated = true;
    }

    const store: StoreSchema = {
      hormone_daily_logs: logs,
      quick_meal_orders: orders,
      staff_credential: parsed.staff_credential ?? null,
    };
    if (mutated) {
      writeStoreFile(store);
    }
    return store;
  } catch {
    return { hormone_daily_logs: [], quick_meal_orders: [], staff_credential: null };
  }
}

function writeStoreFile(store: StoreSchema): void {
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function sanitizeId(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!/^[a-zA-Z0-9_\-]{1,128}$/.test(trimmed)) return '';
  return trimmed;
}

function sanitizeIsoDate(raw: unknown): string {
  if (typeof raw !== 'string') return getTodayIsoDate();
  const trimmed = raw.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return getTodayIsoDate();
  return trimmed;
}

function normalizeHabits(raw: unknown): HabitsState {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    sleep_7h: Boolean(src.sleep_7h),
    heavy_resistance: Boolean(src.heavy_resistance),
    healthy_fats_zinc: Boolean(src.healthy_fats_zinc),
    anti_estrogen: Boolean(src.anti_estrogen),
    avoid_sugar_plastic: Boolean(src.avoid_sugar_plastic),
  };
}

function normalizeSupplements(raw: unknown): SupplementsState {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    vit_d3_k2: Boolean(src.vit_d3_k2),
    zinc_picolinate: Boolean(src.zinc_picolinate),
    magnesium_glycinate: Boolean(src.magnesium_glycinate),
    ashwagandha_ksm66: Boolean(src.ashwagandha_ksm66),
  };
}

function hashStaffPasscode(passcode: string, salt?: string): { salt: string; hash: string } {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, usedSalt, 64).toString('hex');
  return { salt: usedSalt, hash: derived };
}

function safeEqualStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function signStaffToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'staff',
      exp: Date.now() + 12 * 60 * 60 * 1000,
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', STAFF_TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyStaffToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', STAFF_TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  if (!safeEqualStrings(sig, expectedSig)) return false;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'staff' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string {
  const header = req.headers.authorization;
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
}

function isStaffAuthenticated(req: Request): boolean {
  const token = extractBearerToken(req);
  if (!token) return false;
  return verifyStaffToken(token);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // Staff auth status
  app.get('/api/staff/status', (req: Request, res: Response) => {
    const envPasscode = (process.env.STAFF_PASSCODE || '').trim();
    const store = ensureStoreFile();
    const configured = Boolean(envPasscode || store.staff_credential?.hash);
    return res.json({
      configured,
      authenticated: isStaffAuthenticated(req),
    });
  });

  // One-time first-run claim when STAFF_PASSCODE env var is unset and no hash is stored
  app.post('/api/staff/claim', (req: Request, res: Response) => {
    const envPasscode = (process.env.STAFF_PASSCODE || '').trim();
    if (envPasscode) {
      return res.status(409).json({ error: 'تم إعداد رمز الطاقم مسبقاً في إعدادات البيئة.' });
    }
    const store = ensureStoreFile();
    if (store.staff_credential?.hash) {
      return res.status(409).json({ error: 'تم تعيين رمز طاقم المطعم مسبقاً.' });
    }
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 128) {
      return res
        .status(400)
        .json({ error: 'يرجى إدخال رمز دخول لا يقل عن 6 أحرف أو أرقام.' });
    }

    const { salt, hash } = hashStaffPasscode(passcode);
    store.staff_credential = {
      salt,
      hash,
      claimed_at: new Date().toISOString(),
    };
    writeStoreFile(store);

    return res.status(201).json({
      ok: true,
      token: signStaffToken(),
    });
  });

  // Staff login verification
  app.post('/api/staff/login', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    if (!passcode) {
      return res.status(400).json({ error: 'يرجى إدخال رمز دخول الطاقم.' });
    }

    const envPasscode = (process.env.STAFF_PASSCODE || '').trim();
    if (envPasscode) {
      if (!safeEqualStrings(passcode, envPasscode)) {
        return res.status(401).json({ error: 'رمز الطاقم غير صحيح.' });
      }
      return res.json({ ok: true, token: signStaffToken() });
    }

    const store = ensureStoreFile();
    if (!store.staff_credential?.hash || !store.staff_credential?.salt) {
      return res.status(400).json({ error: 'لم يتم تعيين رمز الطاقم بعد.' });
    }

    const candidate = hashStaffPasscode(passcode, store.staff_credential.salt);
    if (!safeEqualStrings(candidate.hash, store.staff_credential.hash)) {
      return res.status(401).json({ error: 'رمز الطاقم غير صحيح.' });
    }

    return res.json({ ok: true, token: signStaffToken() });
  });

  // GET /api/hormones/:userId/summary?days=7|30
  app.get('/api/hormones/:userId/summary', (req: Request, res: Response) => {
    const userId = sanitizeId(req.params.userId);
    if (!userId) {
      return res.status(400).json({ error: 'Invalid user_id format.' });
    }
    const rawDays = Number(req.query.days);
    const days: 7 | 30 = rawDays === 30 ? 30 : 7;
    const targetDate = sanitizeIsoDate(req.query.date);

    const store = ensureStoreFile();
    const userLogs = store.hormone_daily_logs.filter((l) => l.user_id === userId);
    const summary = computeHormoneSummaryReport(userLogs, targetDate, days);
    return res.json(summary);
  });

  // GET /api/hormones/:user_id?date=YYYY-MM-DD
  app.get('/api/hormones/:userId', (req: Request, res: Response) => {
    const userId = sanitizeId(req.params.userId);
    if (!userId) {
      return res.status(400).json({ error: 'Invalid user_id format.' });
    }
    const targetDate = sanitizeIsoDate(req.query.date);
    const store = ensureStoreFile();

    const userLogs = store.hormone_daily_logs.filter((l) => l.user_id === userId);
    const currentLog = userLogs.find((l) => l.log_date === targetDate) || {
      user_id: userId,
      log_date: targetDate,
      daily_score: 0,
      habits_state: { ...DEFAULT_HABITS_STATE },
      supplements_state: { ...DEFAULT_SUPPLEMENTS_STATE },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const days = buildLast7DaysRange(targetDate);
    const weeklyTrend = days.map((dateStr) => {
      const match = userLogs.find((l) => l.log_date === dateStr);
      return {
        log_date: dateStr,
        daily_score: match ? match.daily_score : 0,
      };
    });

    const weeklyAverage = calculateWeeklyAverage(weeklyTrend.map((d) => d.daily_score));

    return res.json({
      log: currentLog,
      weeklyTrend,
      weeklyAverage,
    });
  });

  // POST /api/hormones/sync (UPSERT by user_id + log_date)
  app.post('/api/hormones/sync', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const userId = sanitizeId(body.user_id);
    if (!userId) {
      return res.status(400).json({ error: 'Valid user_id is required.' });
    }

    const logDate = sanitizeIsoDate(body.log_date);
    const habitsState = normalizeHabits(body.habits_state);
    const supplementsState = normalizeSupplements(body.supplements_state);
    const computedScore = calculateTScore(habitsState);
    const nowIso = new Date().toISOString();

    const store = ensureStoreFile();
    const existingIdx = store.hormone_daily_logs.findIndex(
      (l) => l.user_id === userId && l.log_date === logDate
    );

    const record: HormoneDailyLogRecord = {
      user_id: userId,
      log_date: logDate,
      daily_score: computedScore,
      habits_state: habitsState,
      supplements_state: supplementsState,
      created_at:
        existingIdx >= 0 ? store.hormone_daily_logs[existingIdx].created_at : nowIso,
      updated_at: nowIso,
    };

    if (existingIdx >= 0) {
      store.hormone_daily_logs[existingIdx] = record;
    } else {
      store.hormone_daily_logs.push(record);
    }

    writeStoreFile(store);

    const userLogs = store.hormone_daily_logs.filter((l) => l.user_id === userId);
    const days = buildLast7DaysRange(logDate);
    const weeklyTrend = days.map((dateStr) => {
      const match = userLogs.find((l) => l.log_date === dateStr);
      return {
        log_date: dateStr,
        daily_score: match ? match.daily_score : 0,
      };
    });

    return res.json({
      ok: true,
      log: record,
      weeklyTrend,
      weeklyAverage: calculateWeeklyAverage(weeklyTrend.map((d) => d.daily_score)),
    });
  });

  const handleCreateOrder = (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const customerName = typeof body.customer_name === 'string' ? body.customer_name : '';
    const phoneNumber = typeof body.phone_number === 'string' ? body.phone_number : '';
    const mealCodeRaw = typeof body.meal_code === 'string' ? body.meal_code : '';
    const includeTShot = Boolean(body.include_t_shot);
    const deliveryModeRaw =
      typeof body.delivery_mode === 'string' ? body.delivery_mode : 'PICKUP';
    const districtOrNote =
      typeof body.district_or_note === 'string' ? body.district_or_note.trim() : '';
    const paymentMethodRaw =
      typeof body.payment_method === 'string' ? body.payment_method : 'CASH_ON_DELIVERY';
    const userId = sanitizeId(body.user_id) || 'demo-mila-athlete';

    const validation = validateQuickOrderForm({
      customerName,
      phoneNumber,
      mealCode: mealCodeRaw,
      deliveryMode: deliveryModeRaw,
      districtOrNote,
      paymentMethod: paymentMethodRaw,
    });

    if (!validation.valid) {
      return res.status(400).json({
        error: 'يرجى التحقق من صحة البيانات المدخلة.',
        fields: validation.errors,
      });
    }

    const mealCode = mealCodeRaw as MealCode;
    const deliveryMode = deliveryModeRaw as DeliveryMode;
    const paymentMethod = paymentMethodRaw as PaymentMethod;
    const meal = MEAL_VARIANTS[mealCode];
    const breakdown = calculateCheckoutBreakdown(mealCode, includeTShot, deliveryMode);

    const order: QuickMealOrderRecord = {
      id: `SOL-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      user_id: userId,
      customer_name: customerName.trim(),
      phone_number: validation.normalizedPhone,
      meal_code: mealCode,
      meal_name: meal.titleAr,
      include_t_shot: includeTShot,
      packaging: 'ECO_NO_PLASTIC',
      delivery_mode: deliveryMode,
      district_or_note: districtOrNote,
      payment_method: paymentMethod,
      subtotal_dzd: breakdown.subtotal_dzd,
      delivery_fee_dzd: breakdown.delivery_fee_dzd,
      total_dzd: breakdown.total_dzd,
      total_price_dzd: breakdown.total_dzd,
      status: 'PENDING',
      created_at: new Date().toISOString(),
    };

    const store = ensureStoreFile();
    store.quick_meal_orders.unshift(order);
    if (store.quick_meal_orders.length > 200) {
      store.quick_meal_orders = store.quick_meal_orders.slice(0, 200);
    }
    writeStoreFile(store);

    return res.status(201).json({
      ok: true,
      order,
    });
  };

  // POST /api/orders/quick-meal & POST /api/orders/checkout
  app.post('/api/orders/quick-meal', handleCreateOrder);
  app.post('/api/orders/checkout', handleCreateOrder);

  // GET /api/orders/quick-meal
  app.get('/api/orders/quick-meal', (req: Request, res: Response) => {
    const userId = sanitizeId(req.query.user_id);
    const statusFilter =
      typeof req.query.status === 'string' ? req.query.status.trim().toUpperCase() : 'ALL';
    const isStaff = isStaffAuthenticated(req);
    const store = ensureStoreFile();

    let orders = store.quick_meal_orders;

    if (!isStaff) {
      // Non-staff callers only retrieve orders for an explicit user_id
      if (!userId) {
        return res.status(401).json({ error: 'Staff authorization required for all orders.' });
      }
      orders = orders.filter((o) => o.user_id === userId).slice(0, 12);
    } else {
      if (userId) {
        orders = orders.filter((o) => o.user_id === userId);
      }
      if (
        statusFilter === 'PENDING' ||
        statusFilter === 'PREPARING' ||
        statusFilter === 'READY' ||
        statusFilter === 'DELIVERED'
      ) {
        orders = orders.filter((o) => o.status === statusFilter);
      }
      orders = orders.slice(0, 50);
    }

    return res.json({ orders });
  });

  // PATCH /api/orders/quick-meal/:orderId/status
  app.patch('/api/orders/quick-meal/:orderId/status', (req: Request, res: Response) => {
    if (!isStaffAuthenticated(req)) {
      return res.status(401).json({ error: 'يرجى تسجيل دخول طاقم المطعم لتحديث حالة الطلب.' });
    }

    const orderId = sanitizeId(req.params.orderId);
    if (!orderId) {
      return res.status(400).json({ error: 'معرّف الطلب غير صالح.' });
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const nextStatus = typeof body.status === 'string' ? body.status.trim().toUpperCase() : '';
    if (
      nextStatus !== 'PENDING' &&
      nextStatus !== 'PREPARING' &&
      nextStatus !== 'READY' &&
      nextStatus !== 'DELIVERED'
    ) {
      return res.status(400).json({ error: 'حالة الطلب المطلوبة غير صالحة.' });
    }

    const store = ensureStoreFile();
    const idx = store.quick_meal_orders.findIndex((o) => o.id === orderId);
    if (idx < 0) {
      return res.status(404).json({ error: 'الطلب غير موجود.' });
    }

    store.quick_meal_orders[idx] = {
      ...store.quick_meal_orders[idx],
      status: nextStatus as OrderStatus,
    };
    writeStoreFile(store);

    return res.json({
      ok: true,
      order: store.quick_meal_orders[idx],
    });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Healthy_Brunchy Sol+ server running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
