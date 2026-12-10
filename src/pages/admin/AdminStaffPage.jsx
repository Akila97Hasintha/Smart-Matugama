import React, { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../services/api';
import { DEPARTMENTS } from '../../data/gnDivisions';
import { PERMISSIONS, STAFF_ROLES } from '../../data/roles';
import { getDepartment, pick } from '../../utils/lookups';
import { formatDateTime } from '../../utils/formatters';
import { PageHeader } from '../../components/ui/PageHeader';
import { StatTile } from '../../components/ui/StatTile';
import { Modal } from '../../components/ui/Modal';
import { Field } from '../../components/ui/Field';
import {
  UserPlus, ShieldCheck, Search, Pencil, Trash2, CheckCircle2, AlertCircle,
  Lock, Unlock, History, KeyRound, Users
} from 'lucide-react';

const EMPTY_FORM = {
  name: '',
  nameSi: '',
  email: '',
  phone: '',
  password: '',
  role: 'field_officer',
  department: 'dept-works',
  title: '',
  status: 'active',
  permissions: [...STAFF_ROLES.field_officer.permissions]
};

export const AdminStaffPage = () => {
  const { lang } = useLanguage();
  const { user, can, refreshMe } = useAuth();
  const canManage = can('staff.manage');

  const [staffList, setStaffList] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 4000);
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await apiRequest('GET', '/api/admin/staff');
      setStaffList(res.staff || []);
      setAuditLogs(res.auditLogs || []);
    } catch (err) {
      setError(err?.message || 'Failed to load staff directory.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingStaff(null);
    setForm({
      ...EMPTY_FORM,
      permissions: [...STAFF_ROLES.field_officer.permissions]
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (member) => {
    setEditingStaff(member);
    setForm({
      name: member.name || '',
      nameSi: member.nameSi || '',
      email: member.email || '',
      phone: member.phone || '',
      password: '',
      role: member.role || 'field_officer',
      department: member.department || 'dept-general',
      title: member.title || '',
      status: member.status || 'active',
      permissions: Array.isArray(member.permissions)
        ? [...member.permissions]
        : [...(STAFF_ROLES[member.role]?.permissions || [])]
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleRoleSelect = (roleKey) => {
    const preset = STAFF_ROLES[roleKey]?.permissions || [];
    setForm((prev) => ({
      ...prev,
      role: roleKey,
      permissions: [...preset]
    }));
  };

  const togglePermission = (permKey) => {
    setForm((prev) => {
      const exists = prev.permissions.includes(permKey);
      return {
        ...prev,
        permissions: exists
          ? prev.permissions.filter((p) => p !== permKey)
          : [...prev.permissions, permKey]
      };
    });
  };

  const handleSaveStaff = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError(lang === 'si' ? 'නම ඇතුළත් කරන්න.' : 'Staff name is required.');
      return;
    }
    if (!editingStaff && !form.email.trim()) {
      setFormError(lang === 'si' ? 'විද්‍යුත් තැපෑල ඇතුළත් කරන්න.' : 'Staff email is required.');
      return;
    }
    if (!editingStaff && (!form.password || form.password.length < 6)) {
      setFormError(lang === 'si' ? 'අවම වශයෙන් අක්ෂර 6ක මුරපදයක් යොදන්න.' : 'Password must be at least 6 characters.');
      return;
    }
    if (editingStaff && form.password && form.password.length < 6) {
      setFormError(lang === 'si' ? 'නව මුරපදය අවම අක්ෂර 6ක් විය යුතුය.' : 'New password must be at least 6 characters.');
      return;
    }
    if (form.permissions.length === 0) {
      setFormError(lang === 'si' ? 'අවම වශයෙන් එක් ප්‍රවේශ අවසරයක්වත් තෝරන්න.' : 'Select at least one permission.');
      return;
    }

    try {
      setSaving(true);
      setFormError('');
      if (editingStaff) {
        await apiRequest('PATCH', `/api/admin/staff/${editingStaff.id}`, {
          name: form.name.trim(),
          nameSi: form.nameSi.trim(),
          phone: form.phone.trim(),
          role: form.role,
          department: form.department,
          title: form.title.trim(),
          status: form.status,
          permissions: form.permissions,
          ...(form.password ? { password: form.password } : {})
        });
        if (editingStaff.id === user?.id) await refreshMe();
        showToast(lang === 'si' ? 'කාර්ය මණ්ඩල ප්‍රවේශය යාවත්කාලීන කළා.' : 'Staff access updated.');
      } else {
        await apiRequest('POST', '/api/admin/staff', form);
        showToast(lang === 'si' ? 'නව කාර්ය මණ්ඩල ගිණුම සෑදුවා.' : 'New staff account created.');
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err?.message || 'Failed to save staff account.');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (member) => {
    const nextStatus = member.status === 'active' ? 'suspended' : 'active';
    try {
      await apiRequest('PATCH', `/api/admin/staff/${member.id}`, { status: nextStatus });
      showToast(
        nextStatus === 'suspended'
          ? (lang === 'si' ? `${member.name} ගිණුම අත්හිටුවන ලදී.` : `${member.name} suspended.`)
          : (lang === 'si' ? `${member.name} ගිණුම සක්‍රීය කළා.` : `${member.name} activated.`)
      );
      await loadData();
    } catch (err) {
      showToast(err?.message || 'Action failed.');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest('DELETE', `/api/admin/staff/${deleteTarget.id}`);
      showToast(lang === 'si' ? 'කාර්ය මණ්ඩල ගිණුම ඉවත් කළා.' : 'Staff account removed.');
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      showToast(err?.message || 'Delete failed.');
      setDeleteTarget(null);
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = staffList.filter((m) => {
    const matchesQ =
      !q ||
      [m.name, m.nameSi, m.email, m.staffCode, m.phone].some((v) => (v || '').toLowerCase().includes(q));
    const matchesRole = roleFilter === 'all' || m.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || m.status === statusFilter;
    return matchesQ && matchesRole && matchesStatus;
  });

  const activeCount = staffList.filter((m) => m.status === 'active').length;
  const suspendedCount = staffList.filter((m) => m.status === 'suspended').length;
  const adminCount = staffList.filter((m) => m.role === 'admin').length;

  const roleLabel = (key) => {
    const meta = STAFF_ROLES[key];
    if (!meta) return key;
    return lang === 'si' ? meta.labelSi : meta.labelEn;
  };

  return (
    <div className="page-container space-y-6">
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 z-50 sm:max-w-sm bg-ink text-white px-4 py-3 rounded-lg shadow-elevated flex items-start gap-3 text-sm sm:text-base animate-fadeIn"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      <PageHeader
        eyebrow={lang === 'si' ? 'පරිපාලක පාලන පුවරුව' : 'Administration & RBAC'}
        title={lang === 'si' ? 'කාර්ය මණ්ඩල ප්‍රවේශ හා භූමිකා කළමනාකරණය' : 'Staff Roles & Access Management'}
        subtitle={
          lang === 'si'
            ? 'සභා කාර්ය මණ්ඩල ගිණුම් සෑදීම, භූමිකා පැවරීම සහ ප්‍රවේශ අවසර පාලනය කරන්න.'
            : 'Create council staff accounts, assign roles & departments, and manage granular permissions.'
        }
        actions={
          canManage && (
            <button type="button" onClick={openCreateModal} className="btn-primary w-full sm:w-auto">
              <UserPlus className="w-5 h-5" aria-hidden="true" />
              <span>{lang === 'si' ? 'නව කාර්ය මණ්ඩල සාමාජිකයෙක්' : 'Add Staff Account'}</span>
            </button>
          )
        }
      />

      {error && (
        <div className="alert-error" role="alert">
          <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" aria-label="Staff summary">
        <StatTile
          label={lang === 'si' ? 'මුළු කාර්ය මණ්ඩලය' : 'Total Staff'}
          value={staffList.length}
          dot="bg-slate-500"
        />
        <StatTile
          label={lang === 'si' ? 'සක්‍රීය ගිණුම්' : 'Active Access'}
          value={activeCount}
          dot="bg-emerald-500"
        />
        <StatTile
          label={lang === 'si' ? 'අත්හිටුවූ ගිණුම්' : 'Suspended'}
          value={suspendedCount}
          dot="bg-red-600"
        />
        <StatTile
          label={lang === 'si' ? 'පරිපාලකවරුන්' : 'Administrators'}
          value={adminCount}
          dot="bg-purple-600"
        />
      </section>

      {/* Filters */}
      <section className="card">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4">
          <div className="sm:col-span-2 lg:col-span-5">
            <label htmlFor="staff-search" className="field-label">
              {lang === 'si' ? 'සොයන්න' : 'Search Staff'}
            </label>
            <div className="relative">
              <Search className="w-5 h-5 text-ink-subtle absolute left-3.5 top-[14px] pointer-events-none" aria-hidden="true" />
              <input
                id="staff-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={lang === 'si' ? 'නම, විද්‍යුත් තැපෑල හෝ කේතය' : 'Name, email, or staff code'}
                className="input input-with-icon"
              />
            </div>
          </div>
          <div className="lg:col-span-4">
            <label htmlFor="staff-role-filter" className="field-label">
              {lang === 'si' ? 'භූමිකාව (Role)' : 'Role'}
            </label>
            <select id="staff-role-filter" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="select">
              <option value="all">{lang === 'si' ? 'සියලු භූමිකා' : 'All roles'}</option>
              {Object.values(STAFF_ROLES).map((r) => (
                <option key={r.key} value={r.key}>{lang === 'si' ? r.labelSi : r.labelEn}</option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-3">
            <label htmlFor="staff-status-filter" className="field-label">
              {lang === 'si' ? 'තත්වය' : 'Status'}
            </label>
            <select id="staff-status-filter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="select">
              <option value="all">{lang === 'si' ? 'සියල්ල' : 'All'}</option>
              <option value="active">{lang === 'si' ? 'සක්‍රීය' : 'Active'}</option>
              <option value="suspended">{lang === 'si' ? 'අත්හිටුවා ඇත' : 'Suspended'}</option>
            </select>
          </div>
        </div>
      </section>

      {/* Mobile & Tablet Cards */}
      <ul className="space-y-3 lg:hidden">
        {loading ? (
          <li className="card text-center text-ink-muted">{lang === 'si' ? 'දත්ත පූරණය වෙමින්...' : 'Loading staff directory...'}</li>
        ) : filtered.length === 0 ? (
          <li className="card text-center text-ink-muted">{lang === 'si' ? 'ගැළපෙන ගිණුම් හමු නොවීය.' : 'No staff accounts match your filter.'}</li>
        ) : (
          filtered.map((m) => {
            const roleMeta = STAFF_ROLES[m.role] || STAFF_ROLES.field_officer;
            const dept = getDepartment(m.department);
            return (
              <li key={m.id} className="card space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={m.avatar} alt="" className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-semibold text-ink truncate">{lang === 'si' ? m.nameSi || m.name : m.name}</p>
                      <p className="text-xs font-mono text-ink-muted truncate">{m.staffCode} · {m.email}</p>
                    </div>
                  </div>
                  <span
                    className={`badge text-xs shrink-0 ${
                      m.status === 'active'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-red-50 border-red-300 text-red-800'
                    }`}
                  >
                    {m.status === 'active' ? (lang === 'si' ? 'සක්‍රීය' : 'Active') : (lang === 'si' ? 'අත්හිටුවා' : 'Suspended')}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className={`badge text-xs ${roleMeta.badgeClass}`}>{roleLabel(m.role)}</span>
                  <span className="badge text-xs bg-slate-50 border-slate-300 text-ink-muted">
                    {pick(dept, 'name', lang)}
                  </span>
                </div>

                <p className="text-xs text-ink-muted">
                  {lang === 'si' ? 'අවසර' : 'Permissions'}: <strong>{(m.permissions || []).length}</strong>
                </p>

                {canManage && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
                    <button type="button" onClick={() => openEditModal(m)} className="btn-secondary btn-sm flex-1">
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                      <span>{lang === 'si' ? 'සංස්කරණය' : 'Edit Access'}</span>
                    </button>
                    {m.id !== user?.id && (
                      <>
                        <button type="button" onClick={() => toggleStatus(m)} className="btn-secondary btn-sm">
                          {m.status === 'active' ? <Lock className="w-4 h-4 text-amber-700" /> : <Unlock className="w-4 h-4 text-emerald-700" />}
                          <span>{m.status === 'active' ? (lang === 'si' ? 'අත්හිටුවන්න' : 'Suspend') : (lang === 'si' ? 'සක්‍රීය' : 'Activate')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(m)}
                          className="btn-icon border border-red-200 text-red-700 hover:bg-red-50"
                          aria-label={`Delete ${m.name}`}
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </li>
            );
          })
        )}
      </ul>

      {/* Desktop Table */}
      <div className="hidden lg:block card p-0 sm:p-0 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-ink-muted border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-semibold">{lang === 'si' ? 'නිලධාරියා' : 'Staff Member'}</th>
              <th className="py-3 px-4 font-semibold">{lang === 'si' ? 'භූමිකාව & අංශය' : 'Role & Department'}</th>
              <th className="py-3 px-4 font-semibold">{lang === 'si' ? 'ප්‍රවේශ අවසර' : 'Permissions'}</th>
              <th className="py-3 px-4 font-semibold">{lang === 'si' ? 'තත්වය' : 'Status'}</th>
              {canManage && <th className="py-3 px-4 font-semibold text-right">{lang === 'si' ? 'ක්‍රියා' : 'Actions'}</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.map((m) => {
              const roleMeta = STAFF_ROLES[m.role] || STAFF_ROLES.field_officer;
              const dept = getDepartment(m.department);
              return (
                <tr key={m.id} className="hover:bg-slate-50 align-top">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img src={m.avatar} alt="" className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0" />
                      <div>
                        <p className="font-semibold text-ink">{lang === 'si' ? m.nameSi || m.name : m.name}</p>
                        <p className="text-xs text-ink-muted font-mono">{m.staffCode} · {m.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`badge text-xs ${roleMeta.badgeClass}`}>{roleLabel(m.role)}</span>
                    <p className="text-xs text-ink-muted mt-1">{pick(dept, 'name', lang)}</p>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {(m.permissions || []).slice(0, 3).map((p) => (
                        <span key={p} className="text-xs px-2 py-0.5 rounded bg-slate-100 text-ink-muted border border-slate-200 font-mono">
                          {p}
                        </span>
                      ))}
                      {(m.permissions || []).length > 3 && (
                        <span className="text-xs px-2 py-0.5 rounded bg-primary-50 text-primary font-medium">
                          +{m.permissions.length - 3}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`badge text-xs ${
                        m.status === 'active'
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-red-50 border-red-300 text-red-800'
                      }`}
                    >
                      {m.status === 'active' ? (lang === 'si' ? 'සක්‍රීය' : 'Active') : (lang === 'si' ? 'අත්හිටුවා' : 'Suspended')}
                    </span>
                  </td>
                  {canManage && (
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <button type="button" onClick={() => openEditModal(m)} className="btn-secondary btn-sm">
                          <Pencil className="w-4 h-4" aria-hidden="true" />
                          <span>{lang === 'si' ? 'සංස්කරණය' : 'Edit'}</span>
                        </button>
                        {m.id !== user?.id && (
                          <>
                            <button
                              type="button"
                              onClick={() => toggleStatus(m)}
                              className="btn-icon border border-slate-300"
                              title={m.status === 'active' ? 'Suspend' : 'Activate'}
                              aria-label={m.status === 'active' ? `Suspend ${m.name}` : `Activate ${m.name}`}
                            >
                              {m.status === 'active' ? <Lock className="w-4 h-4 text-amber-700" /> : <Unlock className="w-4 h-4 text-emerald-700" />}
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(m)}
                              className="btn-icon border border-red-200 text-red-700 hover:bg-red-50"
                              aria-label={`Delete ${m.name}`}
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Audit Log */}
      <section className="card space-y-4" aria-labelledby="audit-heading">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <h2 id="audit-heading" className="card-title flex items-center gap-2">
            <History className="w-5 h-5 text-primary" aria-hidden="true" />
            <span>{lang === 'si' ? 'ප්‍රවේශ වෙනස්කම් ලේඛනය (Audit Log)' : 'Access Control Audit Log'}</span>
          </h2>
          <span className="text-xs text-ink-muted flex items-center gap-1">
            <Users className="w-4 h-4" aria-hidden="true" />
            {auditLogs.length}
          </span>
        </div>

        <ul className="space-y-2.5">
          {auditLogs.slice(0, 10).map((log) => (
            <li key={log.id} className="panel flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-white border border-slate-300 text-ink font-semibold">
                    {log.action}
                  </span>
                  <span className="font-semibold text-ink">{log.targetName}</span>
                </div>
                <p className="text-ink-muted mt-1 break-words">{log.details}</p>
              </div>
              <div className="text-xs text-ink-subtle shrink-0 sm:text-right">
                <p>{log.actorName}</p>
                <p>{formatDateTime(log.timestamp, lang)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Create / Edit Staff Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        size="lg"
        title={
          editingStaff
            ? (lang === 'si' ? `ප්‍රවේශ සංස්කරණය · ${editingStaff.name}` : `Edit Staff Access · ${editingStaff.name}`)
            : (lang === 'si' ? 'නව කාර්ය මණ්ඩල ගිණුමක් සාදන්න' : 'Create Council Staff Account')
        }
        icon={<ShieldCheck className="w-6 h-6 text-primary" aria-hidden="true" />}
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              {lang === 'si' ? 'අවලංගු කරන්න' : 'Cancel'}
            </button>
            <button type="submit" form="staff-form" disabled={saving} className="btn-primary">
              {editingStaff
                ? (lang === 'si' ? 'වෙනස්කම් සුරකින්න' : 'Save Access Changes')
                : (lang === 'si' ? 'ගිණුම සාදන්න' : 'Create Staff Account')}
            </button>
          </>
        }
      >
        <form id="staff-form" onSubmit={handleSaveStaff} noValidate className="space-y-5">
          {formError && (
            <div className="alert-error" role="alert">
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label={lang === 'si' ? 'නම (English)' : 'Full Name (English)'} required>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Ruwan Jayasinghe"
                className="input"
              />
            </Field>
            <Field label={lang === 'si' ? 'නම (සිංහල)' : 'Full Name (Sinhala)'} optional>
              <input
                type="text"
                value={form.nameSi}
                onChange={(e) => setForm((p) => ({ ...p, nameSi: e.target.value }))}
                placeholder="උදා: රුවන් ජයසිංහ"
                className="input"
              />
            </Field>
            <Field label={lang === 'si' ? 'කාර්ය මණ්ඩල විද්‍යුත් තැපෑල' : 'Staff Email'} required={!editingStaff}>
              <input
                type="email"
                value={form.email}
                disabled={Boolean(editingStaff)}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="name@matugama.ps.gov.lk"
                className="input disabled:bg-slate-100"
              />
            </Field>
            <Field label={lang === 'si' ? 'දුරකථන අංකය' : 'Phone Number'} optional>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="071 234 5678"
                className="input"
              />
            </Field>
            <Field label={lang === 'si' ? 'භූමිකාව (Role)' : 'Staff Role'} required>
              <select
                value={form.role}
                onChange={(e) => handleRoleSelect(e.target.value)}
                className="select"
              >
                {Object.values(STAFF_ROLES).map((r) => (
                  <option key={r.key} value={r.key}>
                    {lang === 'si' ? r.labelSi : r.labelEn}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={lang === 'si' ? 'අංශය (Department)' : 'Department'}>
              <select
                value={form.department}
                onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                className="select"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.id}>{pick(d, 'name', lang)}</option>
                ))}
              </select>
            </Field>
            <Field
              label={editingStaff ? (lang === 'si' ? 'නව මුරපදය (අවශ්‍ය නම් පමණි)' : 'Reset Password (optional)') : (lang === 'si' ? 'මුරපදය' : 'Temporary Password')}
              icon={KeyRound}
              required={!editingStaff}
            >
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                placeholder={editingStaff ? 'Leave blank to keep current' : 'Min 6 characters'}
                className="input"
              />
            </Field>
            <Field label={lang === 'si' ? 'ගිණුම් තත්වය' : 'Account Status'}>
              <select
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                className="select"
              >
                <option value="active">{lang === 'si' ? 'සක්‍රීය (Active)' : 'Active'}</option>
                <option value="suspended">{lang === 'si' ? 'අත්හිටුවා ඇත (Suspended)' : 'Suspended'}</option>
              </select>
            </Field>
          </div>

          {/* Granular Permissions */}
          <fieldset className="panel space-y-3">
            <legend className="text-sm font-semibold text-ink px-1">
              {lang === 'si' ? 'ප්‍රවේශ අවසර (Custom Permissions)' : 'Granular Access Permissions'}
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PERMISSIONS.map((perm) => {
                const checked = form.permissions.includes(perm.key);
                return (
                  <label
                    key={perm.key}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                      checked ? 'bg-white border-primary/40 text-ink' : 'bg-slate-50 border-slate-200 text-ink-muted'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePermission(perm.key)}
                      className="checkbox mt-0.5"
                    />
                    <span className="text-xs sm:text-sm leading-snug">
                      <span className="block font-medium text-ink">
                        {lang === 'si' ? perm.labelSi : perm.labelEn}
                      </span>
                      <span className="font-mono text-[11px] text-ink-subtle">{perm.key}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </form>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        size="sm"
        title={lang === 'si' ? 'කාර්ය මණ්ඩල ගිණුම ඉවත් කරන්නද?' : 'Remove staff account?'}
        footer={
          <>
            <button type="button" onClick={() => setDeleteTarget(null)} className="btn-secondary">
              {lang === 'si' ? 'අවලංගු කරන්න' : 'Cancel'}
            </button>
            <button type="button" onClick={confirmDelete} className="btn-danger">
              {lang === 'si' ? 'ඉවත් කරන්න' : 'Remove Access'}
            </button>
          </>
        }
      >
        <p className="text-base text-ink-muted">
          {lang === 'si'
            ? `${deleteTarget?.name} (${deleteTarget?.email}) ගේ පද්ධති ප්‍රවේශය ස්ථිරවම ඉවත් වනු ඇත.`
            : `This will permanently revoke portal access for ${deleteTarget?.name} (${deleteTarget?.email}).`}
        </p>
      </Modal>
    </div>
  );
};
