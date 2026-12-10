import { INITIAL_COMPLAINTS } from '../data/mockComplaints';
import { PERMISSIONS, STAFF_ROLES, getEffectivePermissions, hasAnyPermission, hasPermission } from '../data/roles';

const STORE_KEY = 'smart_mathugama_local_backend_v1';
const OTP_KEY = 'smart_mathugama_local_otps_v1';

const AVATARS = {
  citizen: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
  officer: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
  chairman: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
  admin: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80'
};

export const normalizePhone = (raw = '') => {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.startsWith('94') && digits.length === 11) return `0${digits.slice(2)}`;
  if (digits.length === 9 && digits.startsWith('7')) return `0${digits}`;
  return digits;
};

export const isValidSriLankanMobile = (raw = '') => /^07\d{8}$/.test(normalizePhone(raw));

export const formatDisplayPhone = (raw = '') => {
  const norm = normalizePhone(raw);
  if (/^0\d{9}$/.test(norm)) return `${norm.slice(0, 3)} ${norm.slice(3, 6)} ${norm.slice(6)}`;
  return String(raw).trim();
};

const maskPhone = (raw = '') => {
  const norm = normalizePhone(raw);
  if (norm.length < 7) return norm;
  return `${norm.slice(0, 3)} *** *${norm.slice(-3)}`;
};

const createInitialState = () => {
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
        userType: 'citizen',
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
        userType: 'staff',
        department: 'dept-general',
        title: 'IT & Access Administrator',
        permissions: [...STAFF_ROLES.admin.permissions],
        status: 'active',
        passwordPlain: 'admin123',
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
        userType: 'staff',
        department: 'dept-health',
        title: 'Senior Public Health & Verification Officer',
        permissions: [...STAFF_ROLES.verification_officer.permissions],
        status: 'active',
        passwordPlain: 'officer123',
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
        userType: 'staff',
        department: 'dept-works',
        title: 'Technical & Field Operations Officer',
        permissions: [...STAFF_ROLES.field_officer.permissions],
        status: 'active',
        passwordPlain: 'officer123',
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
        userType: 'staff',
        department: 'dept-general',
        title: 'Executive Chairman, Matugama Pradeshiya Sabha',
        permissions: [...STAFF_ROLES.chairman.permissions],
        status: 'active',
        passwordPlain: 'chairman123',
        avatar: AVATARS.chairman,
        createdAt: now,
        updatedAt: now
      }
    ],
    complaints: JSON.parse(JSON.stringify(INITIAL_COMPLAINTS)),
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

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.staff) && Array.isArray(parsed.complaints)) {
        return parsed;
      }
    }
  } catch {
    // fallback to initial state
  }
  const init = createInitialState();
  localStorage.setItem(STORE_KEY, JSON.stringify(init));
  return init;
};

const saveState = (state) => {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
};

const sanitize = (user) => {
  if (!user) return null;
  const { passwordPlain, ...safe } = user;
  return safe;
};

const makeToken = (user) =>
  `local.${btoa(JSON.stringify({ sub: user.id, role: user.role, userType: user.userType || 'citizen', ts: Date.now() }))}`;

const parseTokenUser = (token, db) => {
  if (!token || !token.startsWith('local.')) return null;
  try {
    const payload = JSON.parse(atob(token.slice(6)));
    if (payload.userType === 'staff') {
      const found = db.staff.find((s) => s.id === payload.sub);
      if (!found || found.status === 'suspended') return null;
      return { ...sanitize(found), userType: 'staff' };
    }
    const citizen = db.citizens.find((c) => c.id === payload.sub);
    return citizen ? { ...sanitize(citizen), userType: 'citizen' } : null;
  } catch {
    return null;
  }
};

const err = (status, message) => {
  const e = new Error(message);
  e.status = status;
  return e;
};

const validPerms = (perms, role) => {
  const allowed = new Set(PERMISSIONS.map((p) => p.key));
  if (Array.isArray(perms) && perms.length > 0) {
    const cleaned = [...new Set(perms.filter((p) => allowed.has(p)))];
    if (cleaned.length > 0) return cleaned;
  }
  return [...(STAFF_ROLES[role]?.permissions || STAFF_ROLES.field_officer.permissions)];
};

export const localBackendRequest = async (method, path, body, token) => {
  const db = loadState();
  const user = parseTokenUser(token, db);

  if (path === '/api/health') {
    return { ok: true, mode: 'local' };
  }

  // Citizen OTP
  if (method === 'POST' && path === '/api/auth/citizen/request-otp') {
    const { phone } = body || {};
    if (!isValidSriLankanMobile(phone)) throw err(400, 'Enter a valid Sri Lankan mobile number (e.g. 0771234567).');
    const norm = normalizePhone(phone);
    const existing = db.citizens.find((c) => c.phoneNormalized === norm);
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const otps = JSON.parse(sessionStorage.getItem(OTP_KEY) || '{}');
    otps[norm] = { code, expiresAt: Date.now() + 5 * 60 * 1000 };
    sessionStorage.setItem(OTP_KEY, JSON.stringify(otps));
    return {
      ok: true,
      isNewCitizen: !existing,
      existingName: existing?.name || null,
      maskedPhone: maskPhone(norm),
      expiresInSeconds: 300,
      demoOtp: code
    };
  }

  if (method === 'POST' && path === '/api/auth/citizen/verify-otp') {
    const { phone, otp, fullName, gnDivision, village, road } = body || {};
    if (!isValidSriLankanMobile(phone)) throw err(400, 'Invalid mobile number.');
    const norm = normalizePhone(phone);
    const otps = JSON.parse(sessionStorage.getItem(OTP_KEY) || '{}');
    const entry = otps[norm];
    if (!entry) throw err(400, 'Please request a new OTP code first.');
    if (Date.now() > entry.expiresAt) throw err(400, 'OTP expired. Please request a new code.');
    if (String(otp || '').trim() !== entry.code) throw err(400, 'Incorrect OTP code. Please check and try again.');
    delete otps[norm];
    sessionStorage.setItem(OTP_KEY, JSON.stringify(otps));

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
        userType: 'citizen',
        gnDivision: gnDivision || '792',
        village: (village || '').trim() || 'Mathugama Town',
        road: (road || '').trim() || '',
        avatar: AVATARS.citizen,
        otpVerified: true,
        createdAt: new Date().toISOString()
      };
      db.citizens.push(citizen);
      saveState(db);
    }
    return { token: makeToken(citizen), user: sanitize(citizen) };
  }

  if (method === 'POST' && path === '/api/auth/citizen/register') {
    const { fullName, mobileNumber, email, gnDivision, village, road } = body || {};
    if (!fullName?.trim() || !isValidSriLankanMobile(mobileNumber)) {
      throw err(400, 'Full name and valid mobile number are required.');
    }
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
        userType: 'citizen',
        gnDivision: gnDivision || '792',
        village: (village || '').trim() || 'Mathugama Town',
        road: (road || '').trim() || '',
        avatar: AVATARS.citizen,
        otpVerified: true,
        createdAt: new Date().toISOString()
      };
      db.citizens.push(citizen);
    }
    saveState(db);
    return { token: makeToken(citizen), user: sanitize(citizen) };
  }

  if (method === 'PATCH' && path === '/api/auth/profile') {
    if (!user || user.userType !== 'citizen') throw err(401, 'Citizen sign-in required.');
    const target = db.citizens.find((c) => c.id === user.id);
    if (!target) throw err(404, 'Citizen not found.');
    const { name, gnDivision, village, road, email } = body || {};
    if (name?.trim()) {
      target.name = name.trim();
      target.nameSi = name.trim();
    }
    if (gnDivision) target.gnDivision = gnDivision;
    if (typeof village === 'string') target.village = village.trim();
    if (typeof road === 'string') target.road = road.trim();
    if (typeof email === 'string') target.email = email.trim();
    saveState(db);
    return { user: sanitize(target) };
  }

  // Staff Login
  if (method === 'POST' && path === '/api/auth/staff/login') {
    const { identifier, password } = body || {};
    const needle = (identifier || '').trim().toLowerCase();
    const staff = db.staff.find(
      (s) => s.email.toLowerCase() === needle || (s.staffCode && s.staffCode.toLowerCase() === needle)
    );
    if (!staff || staff.passwordPlain !== password) {
      throw err(401, 'Invalid staff credentials.');
    }
    if (staff.status === 'suspended') {
      throw err(403, 'This staff account has been suspended by the Administrator.');
    }
    return { token: makeToken(staff), user: sanitize(staff) };
  }

  if (method === 'GET' && path === '/api/auth/me') {
    if (!user) throw err(401, 'Authentication required.');
    return { user: { ...user, effectivePermissions: getEffectivePermissions(user) } };
  }

  // Admin Staff Management
  if (method === 'GET' && path === '/api/admin/staff') {
    if (!user || !hasAnyPermission(user, ['staff.manage', 'staff.view'])) {
      throw err(403, 'Insufficient role permissions.');
    }
    return { staff: db.staff.map(sanitize), auditLogs: db.auditLogs.slice(0, 30) };
  }

  if (method === 'POST' && path === '/api/admin/staff') {
    if (!user || !hasPermission(user, 'staff.manage')) throw err(403, 'Admin staff management access required.');
    const { name, nameSi, email, phone, password, role, department, title, permissions, status } = body || {};
    if (!name?.trim() || !email?.trim() || !password || String(password).length < 6) {
      throw err(400, 'Name, email, and a password (min 6 chars) are required.');
    }
    if (!STAFF_ROLES[role]) throw err(400, 'Invalid staff role.');
    const emailNorm = email.trim().toLowerCase();
    if (db.staff.some((s) => s.email.toLowerCase() === emailNorm)) {
      throw err(409, 'A staff account with this email already exists.');
    }
    const now = new Date().toISOString();
    const codeNum = String(db.staff.length + 1).padStart(2, '0');
    const prefix = role === 'admin' ? 'ADM' : role === 'chairman' ? 'CHR' : role === 'verification_officer' ? 'VER' : 'FLD';
    const created = {
      id: `staff-${Date.now()}`,
      name: name.trim(),
      nameSi: (nameSi || '').trim() || name.trim(),
      email: emailNorm,
      staffCode: `MPS-${prefix}-${codeNum}`,
      phone: (phone || '').trim() || '034 224 7220',
      role,
      userType: 'staff',
      department: department || 'dept-general',
      title: (title || '').trim() || STAFF_ROLES[role].labelEn,
      permissions: validPerms(permissions, role),
      status: status === 'suspended' ? 'suspended' : 'active',
      passwordPlain: password,
      avatar: role === 'admin' ? AVATARS.admin : role === 'chairman' ? AVATARS.chairman : AVATARS.officer,
      createdAt: now,
      updatedAt: now
    };
    db.staff.push(created);
    db.auditLogs.unshift({
      id: `log-${Date.now()}`,
      timestamp: now,
      actorId: user.id,
      actorName: user.name,
      action: 'STAFF_CREATED',
      targetName: created.name,
      details: `Created ${STAFF_ROLES[role].labelEn} (${created.email}) with ${created.permissions.length} permissions.`
    });
    saveState(db);
    return { staff: sanitize(created) };
  }

  if (method === 'PATCH' && path.startsWith('/api/admin/staff/')) {
    if (!user || !hasPermission(user, 'staff.manage')) throw err(403, 'Admin staff management access required.');
    const id = path.split('/').pop();
    const target = db.staff.find((s) => s.id === id);
    if (!target) throw err(404, 'Staff member not found.');
    const { name, nameSi, phone, role, department, title, permissions, status, password } = body || {};
    const nextRole = role && STAFF_ROLES[role] ? role : target.role;
    const nextStatus = status === 'suspended' || status === 'active' ? status : target.status;
    const nextPerms = permissions ? validPerms(permissions, nextRole) : target.permissions;

    if (target.id === user.id) {
      if (nextStatus === 'suspended') throw err(400, 'You cannot suspend your own active administrator account.');
      if (!nextPerms.includes('staff.manage')) throw err(400, 'You cannot remove staff management access from your own account.');
    }
    if (name?.trim()) target.name = name.trim();
    if (typeof nameSi === 'string' && nameSi.trim()) target.nameSi = nameSi.trim();
    if (typeof phone === 'string' && phone.trim()) target.phone = phone.trim();
    if (department) target.department = department;
    if (typeof title === 'string' && title.trim()) target.title = title.trim();
    target.role = nextRole;
    target.permissions = nextPerms;
    target.status = nextStatus;
    if (password && String(password).length >= 6) target.passwordPlain = password;
    target.updatedAt = new Date().toISOString();

    db.auditLogs.unshift({
      id: `log-${Date.now()}`,
      timestamp: target.updatedAt,
      actorId: user.id,
      actorName: user.name,
      action: 'STAFF_UPDATED',
      targetName: target.name,
      details: `Role: ${STAFF_ROLES[target.role].labelEn}, Status: ${target.status}, Permissions: ${target.permissions.length}.`
    });
    saveState(db);
    return { staff: sanitize(target) };
  }

  if (method === 'DELETE' && path.startsWith('/api/admin/staff/')) {
    if (!user || !hasPermission(user, 'staff.manage')) throw err(403, 'Admin staff management access required.');
    const id = path.split('/').pop();
    if (id === user.id) throw err(400, 'You cannot delete your own administrator account.');
    const idx = db.staff.findIndex((s) => s.id === id);
    if (idx === -1) throw err(404, 'Staff member not found.');
    const [removed] = db.staff.splice(idx, 1);
    db.auditLogs.unshift({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorId: user.id,
      actorName: user.name,
      action: 'STAFF_REVOKED',
      targetName: removed.name,
      details: `Removed staff account (${removed.email}).`
    });
    saveState(db);
    return { ok: true };
  }

  // Complaints
  if (method === 'GET' && path === '/api/complaints') {
    return { complaints: db.complaints };
  }

  if (method === 'POST' && path === '/api/complaints') {
    const data = body || {};
    const count = db.complaints.length + 126;
    const refId = `MPS-2026-${String(count).padStart(6, '0')}`;
    const nowIso = new Date().toISOString();
    const citizenName = user?.name || data.citizenName || 'Citizen User';
    const citizenPhone = user?.phone || data.citizenPhone || '077 123 4567';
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
        (data.category === 'garbage' ? 'dept-health' : data.category === 'road-damage' ? 'dept-works' : 'dept-electricity'),
      assignedOfficer: 'Helpdesk Reviewer',
      citizenName,
      citizenPhone,
      isAnonymous: Boolean(data.isAnonymous),
      photos: Array.isArray(data.photos) ? data.photos : [],
      videos: Array.isArray(data.videos) ? data.videos : [],
      otpVerified: true,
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
    saveState(db);
    return { complaint: newRecord };
  }

  if (method === 'PATCH' && /^\/api\/complaints\/[^/]+\/status$/.test(path)) {
    if (!user || !hasPermission(user, 'complaints.update')) throw err(403, 'Officer permission required.');
    const id = path.split('/')[3];
    const c = db.complaints.find((item) => item.id === id);
    if (!c) throw err(404, 'Complaint not found.');
    const { status, note, evidenceMedia, assignedDept } = body || {};
    const nowIso = new Date().toISOString();
    c.status = status || c.status;
    if (assignedDept) c.assignedDept = assignedDept;
    c.assignedOfficer = user.name;
    if (evidenceMedia) c.photos = [...c.photos, evidenceMedia];
    c.timeline = [
      ...c.timeline,
      {
        status: c.status,
        titleEn: `Status updated to ${c.status.replace('_', ' ').toUpperCase()}`,
        titleSi: 'තත්වය යාවත්කාලීන විය',
        timestamp: nowIso,
        actor: user.name,
        note: note || 'Status changed in officer portal.'
      }
    ];
    saveState(db);
    return { complaint: c };
  }

  if (method === 'POST' && /^\/api\/complaints\/[^/]+\/verify$/.test(path)) {
    if (!user || !hasPermission(user, 'complaints.verify')) throw err(403, 'Verification permission required.');
    const id = path.split('/')[3];
    const c = db.complaints.find((item) => item.id === id);
    if (!c) throw err(404, 'Complaint not found.');
    const { isApproved, reason } = body || {};
    const nowIso = new Date().toISOString();
    const nextStatus = isApproved ? 'verified' : 'rejected';
    c.status = nextStatus;
    c.verification = {
      ...c.verification,
      isVerified: Boolean(isApproved),
      verifiedBy: user.name,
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
        actor: user.name,
        note: reason || (isApproved ? 'Verified as authentic grievance.' : 'Not substantiated.')
      }
    ];
    saveState(db);
    return { complaint: c };
  }

  if (method === 'POST' && /^\/api\/complaints\/[^/]+\/duplicate$/.test(path)) {
    if (!user || !hasPermission(user, 'complaints.verify')) throw err(403, 'Verification permission required.');
    const id = path.split('/')[3];
    const c = db.complaints.find((item) => item.id === id);
    if (!c) throw err(404, 'Complaint not found.');
    const { primaryId } = body || {};
    const nowIso = new Date().toISOString();
    c.status = 'closed';
    c.verification = {
      ...c.verification,
      isVerified: true,
      duplicateOf: primaryId,
      verifiedBy: user.name,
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
        actor: user.name,
        note: `Merged into primary complaint ${primaryId}.`
      }
    ];
    saveState(db);
    return { complaint: c };
  }

  if (method === 'POST' && /^\/api\/complaints\/[^/]+\/feedback$/.test(path)) {
    const id = path.split('/')[3];
    const c = db.complaints.find((item) => item.id === id);
    if (!c) throw err(404, 'Complaint not found.');
    const { action, rating, comment, reason } = body || {};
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
          actor: user?.name || c.citizenName,
          note: reason || 'Citizen reported issue still persists.'
        }
      ];
    } else {
      c.feedback = { rating, comment, submittedAt: nowIso };
    }
    saveState(db);
    return { complaint: c };
  }

  if (method === 'POST' && path === '/api/demo/reset') {
    db.complaints = JSON.parse(JSON.stringify(INITIAL_COMPLAINTS));
    saveState(db);
    return { complaints: db.complaints };
  }

  throw err(404, 'Endpoint not found.');
};
