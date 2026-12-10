import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { INITIAL_COMPLAINTS } from '../src/data/mockComplaints.js';
import { STAFF_ROLES } from '../src/data/roles.js';
import { hashPassword } from './auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const AVATARS = {
  citizen: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
  officer: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
  chairman: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
  admin: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80'
};

export const createInitialDb = () => {
  const now = new Date().toISOString();
  return {
    citizens: [
      {
        id: 'user-kasun-perera',
        name: 'Kasun Perera',
        nameSi: 'කසුන් පෙරේරා',
        phone: '077 123 4567',
        phoneNormalized: '0771234567',
        email: 'kasun.perera@example.lk',
        role: 'citizen',
        gnDivision: '792',
        village: 'Mathugama Town',
        road: 'Hospital Road',
        avatar: AVATARS.citizen,
        otpVerified: true,
        createdAt: now
      }
    ],
    staff: [
      {
        id: 'staff-admin-1',
        name: 'System Administrator',
        nameSi: 'පද්ධති පරිපාලක',
        email: 'admin@matugama.ps.gov.lk',
        staffCode: 'MPS-ADM-01',
        phone: '034 224 7225',
        role: 'admin',
        department: 'dept-general',
        title: 'IT & Access Administrator',
        permissions: [...STAFF_ROLES.admin.permissions],
        status: 'active',
        passwordHash: hashPassword('admin123'),
        avatar: AVATARS.admin,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'staff-officer-nimal',
        name: 'Dr. Nimal Jayawardena (PHI)',
        nameSi: 'වෛද්‍ය නිමල් ජයවර්ධන (ම.සෞ.ප.)',
        email: 'officer.nimal@ps.gov.lk',
        staffCode: 'MPS-VER-02',
        phone: '071 456 7890',
        role: 'verification_officer',
        department: 'dept-health',
        title: 'Senior Public Health & Verification Officer',
        permissions: [...STAFF_ROLES.verification_officer.permissions],
        status: 'active',
        passwordHash: hashPassword('officer123'),
        avatar: AVATARS.officer,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'staff-officer-kamal',
        name: 'Eng. Kamal Perera',
        nameSi: 'ඉංජිනේරු කමල් පෙරේරා',
        email: 'works.kamal@ps.gov.lk',
        staffCode: 'MPS-FLD-03',
        phone: '071 888 2211',
        role: 'field_officer',
        department: 'dept-works',
        title: 'Technical & Field Operations Officer',
        permissions: [...STAFF_ROLES.field_officer.permissions],
        status: 'active',
        passwordHash: hashPassword('officer123'),
        avatar: AVATARS.officer,
        createdAt: now,
        updatedAt: now
      },
      {
        id: 'staff-chairman-1',
        name: 'Hon. Chairman - Matugama PS',
        nameSi: 'ගරු සභාපතිතුමා - මතුගම ප්‍රා.ස.',
        email: 'chairman@matugama.ps.gov.lk',
        staffCode: 'MPS-CHR-01',
        phone: '034 224 7220',
        role: 'chairman',
        department: 'dept-general',
        title: 'Executive Chairman, Matugama Pradeshiya Sabha',
        permissions: [...STAFF_ROLES.chairman.permissions],
        status: 'active',
        passwordHash: hashPassword('chairman123'),
        avatar: AVATARS.chairman,
        createdAt: now,
        updatedAt: now
      }
    ],
    complaints: structuredClone(INITIAL_COMPLAINTS),
    auditLogs: [
      {
        id: 'log-seed-1',
        timestamp: now,
        actorId: 'staff-admin-1',
        actorName: 'System Administrator',
        action: 'SYSTEM_SEED',
        targetName: 'Council RBAC Directory',
        details: 'Initialized council roles (Admin, Chairman, Verification Officer, Field Officer).'
      }
    ]
  };
};

let dbCache = null;

export const loadDb = () => {
  if (dbCache) return dbCache;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(DB_PATH)) {
    try {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.staff) && Array.isArray(parsed.complaints)) {
        dbCache = parsed;
        return dbCache;
      }
    } catch {
      // Recreate corrupted db cleanly
    }
  }
  dbCache = createInitialDb();
  saveDb(dbCache);
  return dbCache;
};

export const saveDb = (db = dbCache) => {
  if (!db) return;
  dbCache = db;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
};

export const sanitizeUser = (user) => {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
};

export const appendAuditLog = (db, { actor, action, targetName, details }) => {
  db.auditLogs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    actorId: actor?.id || 'system',
    actorName: actor?.name || 'System',
    action,
    targetName,
    details
  });
  if (db.auditLogs.length > 100) {
    db.auditLogs.length = 100;
  }
};
