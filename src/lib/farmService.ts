import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { COHORTS, DISTRICTS } from '../data/portfolioData';
import { ComputedFarmRecord, validateAndComputeFarm } from './farmValidation';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  FIRESTORE_DATABASE_ID,
  OperationType,
  db,
  handleFirestoreError,
} from './firebase';

export type UserRole = 'viewer' | 'editor';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
}

const FARMS_CACHE_KEY = `agrify_farms_cache_v1_${FIRESTORE_DATABASE_ID}`;
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes
const FARMS_QUERY_LIMIT = 2000;
const SEED_VERSION = 'v1-18-cohorts';

interface CachedFarmsPayload {
  cachedAt: number;
  records: ComputedFarmRecord[];
}

export function readFarmsCache(): ComputedFarmRecord[] | null {
  try {
    const raw = localStorage.getItem(FARMS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedFarmsPayload;
    if (!parsed || !Array.isArray(parsed.records) || typeof parsed.cachedAt !== 'number') {
      return null;
    }
    if (Date.now() - parsed.cachedAt > CACHE_TTL_MS) {
      localStorage.removeItem(FARMS_CACHE_KEY);
      return null;
    }
    return parsed.records;
  } catch {
    return null;
  }
}

export function writeFarmsCache(records: ComputedFarmRecord[]): void {
  try {
    const payload: CachedFarmsPayload = {
      cachedAt: Date.now(),
      records,
    };
    localStorage.setItem(FARMS_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearFarmsCache(): void {
  try {
    localStorage.removeItem(FARMS_CACHE_KEY);
  } catch {
    // Ignore storage errors
  }
}

const inFlightProfiles = new Map<string, Promise<UserProfile>>();

export function isUserBootstrapAdmin(user: User | null): boolean {
  return Boolean(
    user &&
      user.emailVerified &&
      user.email?.trim().toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase(),
  );
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const existing = inFlightProfiles.get(user.uid);
  if (existing) {
    return existing;
  }

  const task = (async (): Promise<UserProfile> => {
    const userRef = doc(db, 'users', user.uid);
    const path = `users/${user.uid}`;
    const bootstrapAdmin = isUserBootstrapAdmin(user);

    // Ensure the Firebase Auth ID token is ready before Firestore checks request.auth.
    await user.getIdToken();

    let snap;
    try {
      snap = await getDoc(userRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }

    if (snap.exists()) {
      const data = snap.data();
      const effectiveRole: UserRole = bootstrapAdmin
        ? 'editor'
        : data.role === 'editor'
          ? 'editor'
          : 'viewer';
      return {
        uid: user.uid,
        email: String(data.email ?? user.email ?? ''),
        displayName: String(
          data.displayName ?? user.displayName ?? user.email?.split('@')[0] ?? 'User',
        ),
        role: effectiveRole,
      };
    }

    const displayName = (
      user.displayName?.trim() ||
      user.email?.split('@')[0]?.trim() ||
      'User'
    ).slice(0, 100);
    const rawEmail = (user.email?.trim().toLowerCase() || `${user.uid}@local.invalid`).slice(
      0,
      200,
    );
    const email = rawEmail.length >= 3 ? rawEmail : `${user.uid}@local.invalid`.slice(0, 200);
    const initialRole: UserRole = bootstrapAdmin ? 'editor' : 'viewer';

    try {
      await setDoc(userRef, {
        uid: user.uid,
        email,
        displayName,
        role: initialRole,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }

    return {
      uid: user.uid,
      email,
      displayName,
      role: initialRole,
    };
  })();

  inFlightProfiles.set(user.uid, task);
  try {
    return await task;
  } finally {
    inFlightProfiles.delete(user.uid);
  }
}

export async function listAllUsers(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid),
        email: String(data.email),
        displayName: String(data.displayName),
        role: data.role === 'editor' ? 'editor' : 'viewer',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateUserRole(targetUid: string, role: UserRole): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      role,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllFarms(forceRefresh = false): Promise<{
  records: ComputedFarmRecord[];
  fromCache: boolean;
}> {
  if (!forceRefresh) {
    const cached = readFarmsCache();
    if (cached && cached.length > 0) {
      return { records: cached, fromCache: true };
    }
  }

  const path = 'farms';
  try {
    const q = query(
      collection(db, path),
      where('visibility', '==', 'portfolio'),
      limit(FARMS_QUERY_LIMIT),
    );
    const snap = await getDocs(q);
    const records: ComputedFarmRecord[] = snap.docs.map((d) => {
      const x = d.data();
      return {
        id: String(x.id ?? d.id),
        crop: x.crop,
        season: x.season,
        region: x.region,
        district: String(x.district ?? ''),
        farmerType: x.farmerType,
        soilType: x.soilType,
        farmCount: Number(x.farmCount ?? 1),
        area: Number(x.area ?? 0),
        rainfall: Number(x.rainfall ?? 0),
        temp: Number(x.temp ?? 0),
        tonnes: Number(x.tonnes ?? 0),
        pricePerTon: Number(x.pricePerTon ?? 0),
        yieldPerHa: Number(x.yieldPerHa ?? 0),
        revenue: Number(x.revenue ?? 0),
        seedCost: Number(x.seedCost ?? 0),
        fertilizerCost: Number(x.fertilizerCost ?? 0),
        pesticideCost: Number(x.pesticideCost ?? 0),
        laborCost: Number(x.laborCost ?? 0),
        irrigationCost: Number(x.irrigationCost ?? 0),
        totalCost: Number(x.totalCost ?? 0),
        profit: Number(x.profit ?? 0),
        marginPct: Number(x.marginPct ?? 0),
        roiPct: Number(x.roiPct ?? 0),
        costPerTon: Number(x.costPerTon ?? 0),
        visibility: 'portfolio',
        source: x.source === 'manual' || x.source === 'csv' ? x.source : 'seed',
      };
    });

    writeFarmsCache(records);
    return { records, fromCache: false };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function buildSeedFarmRecords(): ComputedFarmRecord[] {
  const results: ComputedFarmRecord[] = [];
  COHORTS.forEach((c, idx) => {
    const id = `SEED-${String(idx + 1).padStart(3, '0')}`;
    const pricePerTon = c.tonnes > 0 ? c.revenue / c.tonnes : 0;
    const validated = validateAndComputeFarm(
      {
        id,
        crop: c.crop,
        season: c.season,
        region: c.region,
        district: DISTRICTS[c.region],
        farmerType: c.farmer,
        soilType: c.soil,
        farmCount: c.farms,
        area: c.area,
        rainfall: c.rainfall,
        temp: c.temp,
        tonnes: c.tonnes,
        pricePerTon,
        seedCost: c.cost * 0.18,
        fertilizerCost: c.cost * 0.31,
        pesticideCost: c.cost * 0.14,
        laborCost: c.cost * 0.25,
        irrigationCost: c.cost * 0.12,
      },
      'seed',
    );
    if (validated.ok) {
      results.push(validated.record);
    }
  });
  return results;
}

export async function isDatabaseSeeded(): Promise<boolean> {
  const path = 'meta/seed';
  try {
    const snap = await getDoc(doc(db, 'meta', 'seed'));
    return snap.exists() && snap.data().seeded === true;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function seedInitialFarms(uid: string): Promise<ComputedFarmRecord[]> {
  const alreadySeeded = await isDatabaseSeeded();
  if (alreadySeeded) {
    const { records } = await fetchAllFarms(true);
    return records;
  }

  const records = buildSeedFarmRecords();
  try {
    const batch = writeBatch(db);
    for (const rec of records) {
      batch.set(doc(db, 'farms', rec.id), {
        ...rec,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'meta', 'seed'), {
      seeded: true,
      seedVersion: SEED_VERSION,
      recordCount: records.length,
      seededBy: uid,
      seededAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    writeFarmsCache(records);
    return records;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'farms');
  }
}

export async function saveFarmRecord(record: ComputedFarmRecord, uid: string): Promise<void> {
  const path = `farms/${record.id}`;
  try {
    await setDoc(doc(db, 'farms', record.id), {
      ...record,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function uploadFarmRecordsBatch(
  records: ComputedFarmRecord[],
  uid: string,
): Promise<number> {
  const chunkSize = 400;
  let written = 0;
  try {
    for (let i = 0; i < records.length; i += chunkSize) {
      const chunk = records.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      for (const rec of chunk) {
        batch.set(doc(db, 'farms', rec.id), {
          ...rec,
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      written += chunk.length;
    }
    return written;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'farms');
  }
}

export async function removeFarmRecord(farmId: string): Promise<void> {
  const path = `farms/${farmId}`;
  try {
    await deleteDoc(doc(db, 'farms', farmId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
