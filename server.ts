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
  calculateOrderTotal,
  calculateWeeklyAverage,
  validateQuickOrderForm,
  buildLast7DaysRange,
  getTodayIsoDate,
} from './src/features/hormones/hormoneLogic.ts';
import type {
  HabitsState,
  SupplementsState,
  HormoneDailyLogRecord,
  QuickMealOrderRecord,
  MealCode,
} from './src/features/hormones/hormoneLogic.ts';

interface StoreSchema {
  hormone_daily_logs: HormoneDailyLogRecord[];
  quick_meal_orders: QuickMealOrderRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'solplus-store.json');

function ensureStoreFile(): StoreSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const today = getTodayIsoDate();
    const dates = buildLast7DaysRange(today);
    const seedPresets: Array<{
      score: number;
      habits: HabitsState;
      supplements: SupplementsState;
    }> = [
      {
        score: 50,
        habits: { ...DEFAULT_HABITS_STATE, sleep_7h: true, heavy_resistance: true },
        supplements: { ...DEFAULT_SUPPLEMENTS_STATE, vit_d3_k2: true },
      },
      {
        score: 70,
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
        score: 85,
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
        score: 65,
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
        score: 85,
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
        score: 100,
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
        score: 70,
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

    const nowIso = new Date().toISOString();
    const initialLogs: HormoneDailyLogRecord[] = dates.map((d, idx) => ({
      user_id: 'demo-mila-athlete',
      log_date: d,
      daily_score: calculateTScore(seedPresets[idx].habits),
      habits_state: seedPresets[idx].habits,
      supplements_state: seedPresets[idx].supplements,
      created_at: nowIso,
      updated_at: nowIso,
    }));

    const initialData: StoreSchema = {
      hormone_daily_logs: initialLogs,
      quick_meal_orders: [],
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initialData, null, 2), 'utf8');
    return initialData;
  }

  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    return JSON.parse(raw) as StoreSchema;
  } catch {
    return { hormone_daily_logs: [], quick_meal_orders: [] };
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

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

  // POST /api/orders/quick-meal
  app.post('/api/orders/quick-meal', (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const customerName = typeof body.customer_name === 'string' ? body.customer_name : '';
    const phoneNumber = typeof body.phone_number === 'string' ? body.phone_number : '';
    const mealCodeRaw = typeof body.meal_code === 'string' ? body.meal_code : '';
    const includeTShot = Boolean(body.include_t_shot);
    const userId = sanitizeId(body.user_id) || 'guest-mila';

    const validation = validateQuickOrderForm({
      customerName,
      phoneNumber,
      mealCode: mealCodeRaw,
    });

    if (!validation.valid) {
      return res.status(400).json({
        error: 'يرجى التحقق من صحة البيانات المدخلة.',
        fields: validation.errors,
      });
    }

    const mealCode = mealCodeRaw as MealCode;
    const meal = MEAL_VARIANTS[mealCode];
    const totalPriceDzd = calculateOrderTotal(mealCode, includeTShot);

    const order: QuickMealOrderRecord = {
      id: `SOL-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      user_id: userId,
      customer_name: customerName.trim(),
      phone_number: validation.normalizedPhone,
      meal_code: mealCode,
      meal_name: meal.titleAr,
      include_t_shot: includeTShot,
      packaging: 'ECO_NO_PLASTIC',
      total_price_dzd: totalPriceDzd,
      status: 'PENDING',
      created_at: new Date().toISOString(),
    };

    const store = ensureStoreFile();
    store.quick_meal_orders.unshift(order);
    if (store.quick_meal_orders.length > 100) {
      store.quick_meal_orders = store.quick_meal_orders.slice(0, 100);
    }
    writeStoreFile(store);

    return res.status(201).json({
      ok: true,
      order,
    });
  });

  // GET /api/orders/quick-meal
  app.get('/api/orders/quick-meal', (req: Request, res: Response) => {
    const userId = sanitizeId(req.query.user_id);
    const store = ensureStoreFile();
    const orders = userId
      ? store.quick_meal_orders.filter((o) => o.user_id === userId).slice(0, 10)
      : store.quick_meal_orders.slice(0, 10);
    return res.json({ orders });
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
