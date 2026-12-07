import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  collection,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
} as const;

export type OperationTypeValue = (typeof OperationType)[keyof typeof OperationType];

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationTypeValue;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationTypeValue,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;
export async function testConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function signInWithGoogle(): Promise<User> {
  const cred = await signInWithPopup(auth, googleAuthProvider);
  return cred.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function upsertHormoneLogFirestore(params: {
  uid: string;
  logDate: string;
  dailyScore: number;
  habitsState: Record<string, boolean>;
  supplementsState: Record<string, boolean>;
}): Promise<void> {
  const docId = `${params.uid}_${params.logDate}`;
  const path = `hormone_daily_logs/${docId}`;
  const docRef = doc(db, 'hormone_daily_logs', docId);
  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      await setDoc(
        docRef,
        {
          user_id: params.uid,
          log_date: params.logDate,
          daily_score: params.dailyScore,
          habits_state: params.habitsState,
          supplements_state: params.supplementsState,
          created_at: existingSnap.data().created_at,
          updated_at: serverTimestamp(),
        },
        { merge: true }
      );
    } else {
      await setDoc(docRef, {
        user_id: params.uid,
        log_date: params.logDate,
        daily_score: params.dailyScore,
        habits_state: params.habitsState,
        supplements_state: params.supplementsState,
        created_at: serverTimestamp(),
        updated_at: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchHormoneLogsFirestore(uid: string) {
  const path = 'hormone_daily_logs';
  try {
    const q = query(
      collection(db, path),
      where('user_id', '==', uid),
      limit(14)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createQuickMealOrderFirestore(params: {
  uid: string;
  customerName: string;
  phoneNumber: string;
  mealCode: 'HB_ALPHA_CHICKEN_650' | 'HB_ALPHA_BEEF_850';
  mealName: string;
  includeTShot: boolean;
  totalPriceDzd: number;
}): Promise<string> {
  const path = 'quick_meal_orders';
  try {
    const docRef = await addDoc(collection(db, path), {
      user_id: params.uid,
      customer_name: params.customerName,
      phone_number: params.phoneNumber,
      meal_code: params.mealCode,
      meal_name: params.mealName,
      include_t_shot: params.includeTShot,
      packaging: 'ECO_NO_PLASTIC',
      total_price_dzd: params.totalPriceDzd,
      status: 'PENDING',
      created_at: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
