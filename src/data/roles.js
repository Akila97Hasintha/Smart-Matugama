export const PERMISSIONS = [
  {
    key: 'complaints.view_all',
    labelEn: 'View all citizen complaints',
    labelSi: 'සියලු පුරවැසි පැමිණිලි බැලීම'
  },
  {
    key: 'complaints.update',
    labelEn: 'Update status & assign departments',
    labelSi: 'තත්වය යාවත්කාලීන කිරීම සහ අංශ පැවරීම'
  },
  {
    key: 'complaints.verify',
    labelEn: 'Verify & moderate complaints (Anti-Spam)',
    labelSi: 'පැමිණිලි සත්‍යාපනය හා ද්විත්ව පාලනය'
  },
  {
    key: 'complaints.escalate',
    labelEn: 'Escalate overdue & priority cases',
    labelSi: 'ප්‍රමාද හා ප්‍රමුඛ ගැටලු ඉහළට යොමු කිරීම'
  },
  {
    key: 'analytics.view',
    labelEn: 'View executive analytics & reports',
    labelSi: 'විධායක විශ්ලේෂණ හා වාර්තා බැලීම'
  },
  {
    key: 'staff.view',
    labelEn: 'View council staff directory',
    labelSi: 'කාර්ය මණ්ඩල නාමාවලිය බැලීම'
  },
  {
    key: 'staff.manage',
    labelEn: 'Create, edit & revoke staff access',
    labelSi: 'කාර්ය මණ්ඩල ගිණුම් හා ප්‍රවේශ පාලනය'
  }
];

export const STAFF_ROLES = {
  admin: {
    key: 'admin',
    labelEn: 'System Administrator',
    labelSi: 'පද්ධති පරිපාලක',
    badgeClass: 'bg-purple-100 text-purple-900 border-purple-300',
    permissions: [
      'complaints.view_all',
      'complaints.update',
      'complaints.verify',
      'complaints.escalate',
      'analytics.view',
      'staff.view',
      'staff.manage'
    ]
  },
  chairman: {
    key: 'chairman',
    labelEn: 'Executive Chairman',
    labelSi: 'ගරු සභාපති',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    permissions: [
      'complaints.view_all',
      'complaints.escalate',
      'analytics.view',
      'staff.view'
    ]
  },
  verification_officer: {
    key: 'verification_officer',
    labelEn: 'Verification Officer',
    labelSi: 'සත්‍යාපන නිලධාරි',
    badgeClass: 'bg-teal-100 text-teal-900 border-teal-300',
    permissions: [
      'complaints.view_all',
      'complaints.update',
      'complaints.verify'
    ]
  },
  field_officer: {
    key: 'field_officer',
    labelEn: 'Field Officer',
    labelSi: 'ක්ෂේත්‍ර නිලධාරි',
    badgeClass: 'bg-blue-100 text-blue-900 border-blue-300',
    permissions: [
      'complaints.view_all',
      'complaints.update'
    ]
  }
};

export const ALL_ROLES = {
  citizen: {
    key: 'citizen',
    labelEn: 'Citizen',
    labelSi: 'පුරවැසියා',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    permissions: ['complaints.create', 'complaints.view_own', 'complaints.feedback']
  },
  ...STAFF_ROLES
};

/** Map legacy `'officer'` role name to `verification_officer` if encountered. */
export const normalizeRole = (role) => {
  if (role === 'officer') return 'verification_officer';
  if (ALL_ROLES[role]) return role;
  return 'citizen';
};

export const isStaffRole = (role) => {
  const norm = normalizeRole(role);
  return Boolean(STAFF_ROLES[norm]);
};

export const getRoleMeta = (role) => {
  const norm = normalizeRole(role);
  return ALL_ROLES[norm] || ALL_ROLES.citizen;
};

export const getEffectivePermissions = (user) => {
  if (!user) return [];
  const norm = normalizeRole(user.role);
  if (Array.isArray(user.permissions) && user.permissions.length > 0) {
    return user.permissions;
  }
  return getRoleMeta(norm).permissions;
};

export const hasPermission = (user, permission) => {
  if (!user) return false;
  if (user.status === 'suspended') return false;
  return getEffectivePermissions(user).includes(permission);
};

export const hasAnyPermission = (user, permissions = []) => {
  if (!user || user.status === 'suspended') return false;
  const userPerms = getEffectivePermissions(user);
  return permissions.some((p) => userPerms.includes(p));
};

export const defaultDashboardFor = (user) => {
  if (!user) return '/login';
  const norm = normalizeRole(user.role);
  if (norm === 'admin') return '/admin/staff';
  if (norm === 'chairman') return '/chairman/dashboard';
  if (norm === 'verification_officer' || norm === 'field_officer') return '/officer/dashboard';
  return '/citizen/dashboard';
};
