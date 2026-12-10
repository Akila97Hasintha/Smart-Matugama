import express from 'express';
import cors from 'cors';
import {
  formatDisplayPhone,
  hashPassword,
  isValidSriLankanMobile,
  issueOtp,
  maskPhone,
  normalizePhone,
  signToken,
  verifyOtpCode,
  verifyPassword,
  verifyToken
} from './auth.js';
import { appendAuditLog, createInitialDb, loadDb, sanitizeUser, saveDb } from './store.js';
import { PERMISSIONS, STAFF_ROLES, getEffectivePermissions, hasAnyPermission, hasPermission } from '../src/data/roles.js';
import { INITIAL_COMPLAINTS } from '../src/data/mockComplaints.js';

const PORT = Number(process.env.PORT || 5000);
const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '5mb' }));

// Attach req.user if a valid Bearer token is present
const attachAuth = (req, _res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }
  const token = header.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) {
    req.user = null;
    return next();
  }
  const db = loadDb();
  if (payload.userType === 'staff') {
    const staff = db.staff.find((s) => s.id === payload.sub);
    if (!staff || staff.status === 'suspended') {
      req.user = null;
      return next();
    }
    req.user = { ...sanitizeUser(staff), userType: 'staff' };
  } else {
    const citizen = db.citizens.find((c) => c.id === payload.sub);
    req.user = citizen ? { ...sanitizeUser(citizen), userType: 'citizen' } : null;
  }
  return next();
};

app.use(attachAuth);

const requireAuth = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  return next();
};

const requirePermission = (permission) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (!hasPermission(req.user, permission)) {
    return res.status(403).json({ error: `Missing required permission: ${permission}` });
  }
  return next();
};

const requireAnyPermission = (permissions) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  if (!hasAnyPermission(req.user, permissions)) {
    return res.status(403).json({ error: 'Insufficient role permissions.' });
  }
  return next();
};

const validPermissionsList = (perms, roleKey) => {
  const allowed = new Set(PERMISSIONS.map((p) => p.key));
  if (Array.isArray(perms) && perms.length > 0) {
    const cleaned = [...new Set(perms.filter((p) => allowed.has(p)))];
    if (cleaned.length > 0) return cleaned;
  }
  return [...(STAFF_ROLES[roleKey]?.permissions || STAFF_ROLES.field_officer.permissions)];
};

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'smart-mathugama-api', timestamp: new Date().toISOString() });
});

// ==================== CITIZEN PHONE + OTP AUTH ====================

app.post('/api/auth/citizen/request-otp', (req, res) => {
  const { phone } = req.body || {};
  if (!isValidSriLankanMobile(phone)) {
    return res.status(400).json({ error: 'Enter a valid Sri Lankan mobile number (e.g. 0771234567).' });
  }
  const db = loadDb();
  const norm = normalizePhone(phone);
  const existing = db.citizens.find((c) => c.phoneNormalized === norm);
  const issued = issueOtp(norm);

  return res.json({
    ok: true,
    isNewCitizen: !existing,
    existingName: existing?.name || null,
    maskedPhone: maskPhone(norm),
    expiresInSeconds: issued.expiresInSeconds,
    // Demo/presentation helper so evaluators can complete OTP without an SMS gateway
    demoOtp: issued.code
  });
});

app.post('/api/auth/citizen/verify-otp', (req, res) => {
  const { phone, otp, fullName, gnDivision, village, road } = req.body || {};
  if (!isValidSriLankanMobile(phone)) {
    return res.status(400).json({ error: 'Invalid mobile number.' });
  }
  if (!otp || String(otp).trim().length !== 6) {
    return res.status(400).json({ error: 'Enter the 6-digit OTP code.' });
  }

  const check = verifyOtpCode(phone, otp);
  if (!check.ok) {
    const msgMap = {
      OTP_NOT_FOUND: 'Please request a new OTP code first.',
      OTP_EXPIRED: 'OTP has expired. Request a new code.',
      OTP_TOO_MANY_ATTEMPTS: 'Too many invalid attempts. Request a new OTP.',
      OTP_INVALID: 'Incorrect OTP code. Please check and try again.'
    };
    return res.status(400).json({ error: msgMap[check.reason] || 'Invalid OTP.' });
  }

  const db = loadDb();
  const norm = check.phone;
  let citizen = db.citizens.find((c) => c.phoneNormalized === norm);

  if (!citizen) {
    const displayName = (fullName || '').trim() || `Citizen (${formatDisplayPhone(norm)})`;
    citizen = {
      id: `user-${Date.now()}`,
      name: displayName,
      nameSi: displayName,
      phone: formatDisplayPhone(norm),
      phoneNormalized: norm,
      email: '',
      role: 'citizen',
      gnDivision: gnDivision || '792',
      village: (village || '').trim() || 'Mathugama Town',
      road: (road || '').trim() || '',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      otpVerified: true,
      createdAt: new Date().toISOString()
    };
    db.citizens.push(citizen);
    saveDb(db);
  }

  const token = signToken({ sub: citizen.id, role: 'citizen', userType: 'citizen' });
  return res.json({ token, user: sanitizeUser(citizen) });
});

app.post('/api/auth/citizen/register', (req, res) => {
  const { fullName, mobileNumber, email, gnDivision, village, road } = req.body || {};
  if (!fullName?.trim() || !isValidSriLankanMobile(mobileNumber)) {
    return res.status(400).json({ error: 'Full name and valid mobile number are required.' });
  }
  const db = loadDb();
  const norm = normalizePhone(mobileNumber);
  let citizen = db.citizens.find((c) => c.phoneNormalized === norm);
  if (citizen) {
    citizen.name = fullName.trim();
    citizen.nameSi = fullName.trim();
    citizen.email = (email || '').trim();
    citizen.gnDivision = gnDivision || citizen.gnDivision;
    citizen.village = (village || '').trim() || citizen.village;
    citizen.road = (road || '').trim() || citizen.road;
    citizen.otpVerified = true;
  } else {
    citizen = {
      id: `user-${Date.now()}`,
      name: fullName.trim(),
      nameSi: fullName.trim(),
      phone: formatDisplayPhone(norm),
      phoneNormalized: norm,
      email: (email || '').trim(),
      role: 'citizen',
      gnDivision: gnDivision || '792',
      village: (village || '').trim() || 'Mathugama Town',
      road: (road || '').trim() || '',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      otpVerified: true,
      createdAt: new Date().toISOString()
    };
    db.citizens.push(citizen);
  }
  saveDb(db);
  const token = signToken({ sub: citizen.id, role: 'citizen', userType: 'citizen' });
  return res.status(201).json({ token, user: sanitizeUser(citizen) });
});

app.patch('/api/auth/profile', requireAuth, (req, res) => {
  if (req.user.userType !== 'citizen') {
    return res.status(403).json({ error: 'Staff profiles are managed by the System Administrator.' });
  }
  const db = loadDb();
  const citizen = db.citizens.find((c) => c.id === req.user.id);
  if (!citizen) return res.status(404).json({ error: 'Citizen record not found.' });

  const { name, gnDivision, village, road, email } = req.body || {};
  if (name?.trim()) {
    citizen.name = name.trim();
    citizen.nameSi = name.trim();
  }
  if (gnDivision) citizen.gnDivision = gnDivision;
  if (typeof village === 'string') citizen.village = village.trim();
  if (typeof road === 'string') citizen.road = road.trim();
  if (typeof email === 'string') citizen.email = email.trim();
  saveDb(db);
  return res.json({ user: sanitizeUser(citizen) });
});

// ==================== STAFF & ADMIN AUTH ====================

app.post('/api/auth/staff/login', (req, res) => {
  const { identifier, password } = req.body || {};
  if (!identifier?.trim() || !password) {
    return res.status(400).json({ error: 'Staff email/ID and password are required.' });
  }
  const db = loadDb();
  const needle = identifier.trim().toLowerCase();
  const staff = db.staff.find(
    (s) => s.email.toLowerCase() === needle || (s.staffCode && s.staffCode.toLowerCase() === needle)
  );

  if (!staff || !verifyPassword(password, staff.passwordHash)) {
    return res.status(401).json({ error: 'Invalid staff credentials.' });
  }
  if (staff.status === 'suspended') {
    return res.status(403).json({ error: 'This staff account has been suspended by the Administrator.' });
  }

  const token = signToken({ sub: staff.id, role: staff.role, userType: 'staff' });
  return res.json({ token, user: sanitizeUser(staff) });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  return res.json({
    user: {
      ...req.user,
      effectivePermissions: getEffectivePermissions(req.user)
    }
  });
});

// ==================== ADMIN STAFF & ACCESS MANAGEMENT ====================

app.get('/api/admin/staff', requireAuth, requireAnyPermission(['staff.manage', 'staff.view']), (_req, res) => {
  const db = loadDb();
  return res.json({
    staff: db.staff.map(sanitizeUser),
    auditLogs: db.auditLogs.slice(0, 30)
  });
});

app.post('/api/admin/staff', requireAuth, requirePermission('staff.manage'), (req, res) => {
  const { name, nameSi, email, phone, password, role, department, title, permissions, status } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password || String(password).length < 6) {
    return res.status(400).json({ error: 'Name, email, and a password (min 6 chars) are required.' });
  }
  if (!STAFF_ROLES[role]) {
    return res.status(400).json({ error: 'Invalid staff role.' });
  }

  const db = loadDb();
  const emailNorm = email.trim().toLowerCase();
  if (db.staff.some((s) => s.email.toLowerCase() === emailNorm)) {
    return res.status(409).json({ error: 'A staff account with this email already exists.' });
  }

  const now = new Date().toISOString();
  const codeNum = String(db.staff.length + 1).padStart(2, '0');
  const prefix = role === 'admin' ? 'ADM' : role === 'chairman' ? 'CHR' : role === 'verification_officer' ? 'VER' : 'FLD';

  const newStaff = {
    id: `staff-${Date.now()}`,
    name: name.trim(),
    nameSi: (nameSi || '').trim() || name.trim(),
    email: emailNorm,
    staffCode: `MPS-${prefix}-${codeNum}`,
    phone: (phone || '').trim() || '034 224 7220',
    role,
    department: department || 'dept-general',
    title: (title || '').trim() || STAFF_ROLES[role].labelEn,
    permissions: validPermissionsList(permissions, role),
    status: status === 'suspended' ? 'suspended' : 'active',
    passwordHash: hashPassword(password),
    avatar:
      role === 'admin'
        ? 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80'
        : role === 'chairman'
        ? 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80'
        : 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
    createdAt: now,
    updatedAt: now
  };

  db.staff.push(newStaff);
  appendAuditLog(db, {
    actor: req.user,
    action: 'STAFF_CREATED',
    targetName: newStaff.name,
    details: `Created ${STAFF_ROLES[role].labelEn} (${newStaff.email}) with ${newStaff.permissions.length} permissions.`
  });
  saveDb(db);

  return res.status(201).json({ staff: sanitizeUser(newStaff) });
});

app.patch('/api/admin/staff/:id', requireAuth, requirePermission('staff.manage'), (req, res) => {
  const db = loadDb();
  const target = db.staff.find((s) => s.id === req.params.id);
  if (!target) {
    return res.status(404).json({ error: 'Staff member not found.' });
  }

  const { name, nameSi, phone, role, department, title, permissions, status, password } = req.body || {};
  const nextRole = role && STAFF_ROLES[role] ? role : target.role;
  const nextStatus = status === 'suspended' || status === 'active' ? status : target.status;
  const nextPermissions = permissions ? validPermissionsList(permissions, nextRole) : target.permissions;

  // Prevent locking out the last active admin
  if (target.id === req.user.id) {
    if (nextStatus === 'suspended') {
      return res.status(400).json({ error: 'You cannot suspend your own active administrator account.' });
    }
    if (!nextPermissions.includes('staff.manage')) {
      return res.status(400).json({ error: 'You cannot remove staff management access from your own account.' });
    }
  }

  if (name?.trim()) target.name = name.trim();
  if (typeof nameSi === 'string' && nameSi.trim()) target.nameSi = nameSi.trim();
  if (typeof phone === 'string' && phone.trim()) target.phone = phone.trim();
  if (department) target.department = department;
  if (typeof title === 'string' && title.trim()) target.title = title.trim();
  target.role = nextRole;
  target.permissions = nextPermissions;
  target.status = nextStatus;
  if (password && String(password).length >= 6) {
    target.passwordHash = hashPassword(password);
  }
  target.updatedAt = new Date().toISOString();

  appendAuditLog(db, {
    actor: req.user,
    action: 'STAFF_UPDATED',
    targetName: target.name,
    details: `Role: ${STAFF_ROLES[target.role].labelEn}, Status: ${target.status}, Permissions: ${target.permissions.length}${password ? ' (password reset)' : ''}.`
  });
  saveDb(db);

  return res.json({ staff: sanitizeUser(target) });
});

app.delete('/api/admin/staff/:id', requireAuth, requirePermission('staff.manage'), (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ error: 'You cannot delete your own administrator account.' });
  }
  const db = loadDb();
  const idx = db.staff.findIndex((s) => s.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Staff member not found.' });
  }
  const [removed] = db.staff.splice(idx, 1);
  appendAuditLog(db, {
    actor: req.user,
    action: 'STAFF_REVOKED',
    targetName: removed.name,
    details: `Removed staff account (${removed.email}).`
  });
  saveDb(db);
  return res.json({ ok: true });
});

// ==================== COMPLAINTS API ====================

const redactForPublic = (complaint, user) => {
  if (user && hasPermission(user, 'complaints.view_all')) return complaint;
  if (user && user.userType === 'citizen' && normalizePhone(complaint.citizenPhone) === user.phoneNormalized) {
    return complaint;
  }
  // Public tracking / stats: avoid exposing private citizen phone number
  return {
    ...complaint,
    citizenPhone: complaint.isAnonymous ? 'Anonymous' : maskPhone(complaint.citizenPhone)
  };
};

app.get('/api/complaints', (req, res) => {
  const db = loadDb();
  return res.json({
    complaints: db.complaints.map((c) => redactForPublic(c, req.user))
  });
});

app.get('/api/complaints/:id', (req, res) => {
  const db = loadDb();
  const cleanId = req.params.id.trim().toUpperCase();
  const found = db.complaints.find((c) => c.id.toUpperCase() === cleanId);
  if (!found) return res.status(404).json({ error: 'Complaint not found.' });
  return res.json({ complaint: redactForPublic(found, req.user) });
});

app.post('/api/complaints', (req, res) => {
  const db = loadDb();
  const data = req.body || {};
  const count = db.complaints.length + 126;
  const refId = `MPS-2026-${String(count).padStart(6, '0')}`;
  const nowIso = new Date().toISOString();

  const citizenName = req.user?.name || data.citizenName || 'Citizen User';
  const citizenPhone = req.user?.phone || data.citizenPhone || '077 123 4567';

  const newRecord = {
    id: refId,
    titleEn: data.titleEn || data.title || 'Public Service Complaint',
    titleSi: data.titleSi || data.title || 'පොදු සේවා පැමිණිල්ල',
    category: data.category || 'street-light',
    description: data.description || '',
    gnDivision: data.gnDivision || '792',
    village: data.village || '',
    road: data.road || '',
    landmark: data.landmark || '',
    locationCoords: data.locationCoords || { lat: 6.5218, lng: 80.1147 },
    urgency: data.urgency || 'medium',
    submittedAt: nowIso,
    status: 'submitted',
    assignedDept:
      data.assignedDept ||
      (data.category === 'garbage'
        ? 'dept-health'
        : data.category === 'road-damage'
        ? 'dept-works'
        : 'dept-electricity'),
    assignedOfficer: 'Helpdesk Reviewer',
    citizenName,
    citizenPhone,
    isAnonymous: Boolean(data.isAnonymous),
    photos: Array.isArray(data.photos) ? data.photos : [],
    videos: Array.isArray(data.videos) ? data.videos : [],
    otpVerified: Boolean(req.user?.otpVerified ?? true),
    verification: {
      isVerified: false,
      verifiedBy: null,
      verifiedAt: null,
      duplicateOf: null,
      isSpamRisk: false,
      verificationNote: 'Pending initial field assessment by area technical officer.'
    },
    timeline: [
      {
        status: 'submitted',
        titleEn: 'Complaint Submitted',
        titleSi: 'පැමිණිල්ල ඉදිරිපත් කරන ලදී',
        timestamp: nowIso,
        actor: citizenName,
        note: 'Submitted via Smart Mathugama portal.'
      }
    ],
    feedback: null
  };

  db.complaints.unshift(newRecord);
  saveDb(db);
  return res.status(201).json({ complaint: newRecord });
});

app.patch('/api/complaints/:id/status', requireAuth, requirePermission('complaints.update'), (req, res) => {
  const db = loadDb();
  const c = db.complaints.find((item) => item.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Complaint not found.' });

  const { status, note, evidenceMedia, assignedDept } = req.body || {};
  const nowIso = new Date().toISOString();
  c.status = status || c.status;
  if (assignedDept) c.assignedDept = assignedDept;
  c.assignedOfficer = req.user.name;
  if (evidenceMedia) c.photos = [...c.photos, evidenceMedia];
  c.timeline = [
    ...c.timeline,
    {
      status: c.status,
      titleEn: `Status updated to ${c.status.replace('_', ' ').toUpperCase()}`,
      titleSi: 'තත්වය යාවත්කාලීන විය',
      timestamp: nowIso,
      actor: req.user.name,
      note: note || 'Status changed in officer portal.'
    }
  ];
  saveDb(db);
  return res.json({ complaint: c });
});

app.post('/api/complaints/:id/verify', requireAuth, requirePermission('complaints.verify'), (req, res) => {
  const db = loadDb();
  const c = db.complaints.find((item) => item.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Complaint not found.' });

  const { isApproved, reason } = req.body || {};
  const nowIso = new Date().toISOString();
  const nextStatus = isApproved ? 'verified' : 'rejected';

  c.status = nextStatus;
  c.verification = {
    ...c.verification,
    isVerified: Boolean(isApproved),
    verifiedBy: req.user.name,
    verifiedAt: nowIso,
    verificationNote: reason || (isApproved ? 'Field inspection approved.' : 'Rejected.')
  };
  c.timeline = [
    ...c.timeline,
    {
      status: nextStatus,
      titleEn: isApproved ? 'Field Verification Completed' : 'Complaint Rejected',
      titleSi: isApproved ? 'ක්ෂේත්‍ර පරීක්ෂාවෙන් තහවුරු විය' : 'පැමිණිල්ල ප්‍රතික්ෂේප විය',
      timestamp: nowIso,
      actor: req.user.name,
      note: reason || (isApproved ? 'Verified as authentic grievance.' : 'Not substantiated.')
    }
  ];
  saveDb(db);
  return res.json({ complaint: c });
});

app.post('/api/complaints/:id/duplicate', requireAuth, requirePermission('complaints.verify'), (req, res) => {
  const db = loadDb();
  const c = db.complaints.find((item) => item.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Complaint not found.' });

  const { primaryId } = req.body || {};
  const nowIso = new Date().toISOString();
  c.status = 'closed';
  c.verification = {
    ...c.verification,
    isVerified: true,
    duplicateOf: primaryId,
    verifiedBy: req.user.name,
    verifiedAt: nowIso,
    verificationNote: `Consolidated as duplicate of primary ticket ${primaryId}.`
  };
  c.timeline = [
    ...c.timeline,
    {
      status: 'duplicate',
      titleEn: `Linked as Duplicate of ${primaryId}`,
      titleSi: `${primaryId} පැමිණිල්ලට සම්බන්ධ කළා`,
      timestamp: nowIso,
      actor: req.user.name,
      note: `Merged into primary complaint ${primaryId}.`
    }
  ];
  saveDb(db);
  return res.json({ complaint: c });
});

app.post('/api/complaints/:id/feedback', (req, res) => {
  const db = loadDb();
  const c = db.complaints.find((item) => item.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Complaint not found.' });

  const { action, rating, comment, reason } = req.body || {};
  const nowIso = new Date().toISOString();
  if (action === 'reopen') {
    c.status = 'reopened';
    c.timeline = [
      ...c.timeline,
      {
        status: 'reopened',
        titleEn: 'Reopened by Citizen',
        titleSi: 'නැවත විමර්ශනයට යොමු කළා',
        timestamp: nowIso,
        actor: req.user?.name || c.citizenName,
        note: reason || 'Citizen reported issue still persists.'
      }
    ];
  } else {
    c.feedback = {
      rating,
      comment,
      submittedAt: nowIso
    };
  }
  saveDb(db);
  return res.json({ complaint: c });
});

app.post('/api/demo/reset', (_req, res) => {
  const db = loadDb();
  db.complaints = structuredClone(INITIAL_COMPLAINTS);
  saveDb(db);
  return res.json({ complaints: db.complaints });
});

app.post('/api/demo/reset-all', (_req, res) => {
  const fresh = createInitialDb();
  saveDb(fresh);
  return res.json({ ok: true });
});

app.listen(PORT, () => {
  loadDb();
  console.log(`Smart Mathugama API listening on http://localhost:${PORT}`);
});
