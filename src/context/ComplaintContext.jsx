import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { INITIAL_COMPLAINTS } from '../data/mockComplaints';
import { apiRequest } from '../services/api';

const ComplaintContext = createContext();

export const ComplaintProvider = ({ children }) => {
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);
  const [loading, setLoading] = useState(true);

  const loadComplaints = useCallback(async () => {
    try {
      const res = await apiRequest('GET', '/api/complaints');
      if (Array.isArray(res?.complaints)) {
        setComplaints(res.complaints);
      }
    } catch {
      // keep fallback state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const addComplaint = async (data, user) => {
    const res = await apiRequest('POST', '/api/complaints', {
      ...data,
      citizenName: user?.name || data.citizenName,
      citizenPhone: user?.phone || data.citizenPhone
    });
    const created = res.complaint;
    setComplaints((prev) => [created, ...prev.filter((c) => c.id !== created.id)]);
    return created;
  };

  const getComplaintById = (id) => {
    if (!id) return null;
    const cleanId = id.trim().toUpperCase();
    return complaints.find((c) => c.id.toUpperCase() === cleanId) || null;
  };

  const updateComplaintStatus = async (
    id,
    newStatus,
    officerNote = '',
    evidenceMedia = null,
    assignedDept = null
  ) => {
    const res = await apiRequest('PATCH', `/api/complaints/${encodeURIComponent(id)}/status`, {
      status: newStatus,
      note: officerNote,
      evidenceMedia,
      assignedDept
    });
    const updated = res.complaint;
    setComplaints((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    return updated;
  };

  const verifyComplaint = async (id, isApproved, reason = '') => {
    const res = await apiRequest('POST', `/api/complaints/${encodeURIComponent(id)}/verify`, {
      isApproved,
      reason
    });
    const updated = res.complaint;
    setComplaints((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    return updated;
  };

  const markAsDuplicate = async (id, primaryId) => {
    const res = await apiRequest('POST', `/api/complaints/${encodeURIComponent(id)}/duplicate`, {
      primaryId
    });
    const updated = res.complaint;
    setComplaints((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    return updated;
  };

  const addFeedback = async (id, rating, comment) => {
    const res = await apiRequest('POST', `/api/complaints/${encodeURIComponent(id)}/feedback`, {
      action: 'rate',
      rating,
      comment
    });
    const updated = res.complaint;
    setComplaints((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    return updated;
  };

  const reopenComplaint = async (id, reason) => {
    const res = await apiRequest('POST', `/api/complaints/${encodeURIComponent(id)}/feedback`, {
      action: 'reopen',
      reason
    });
    const updated = res.complaint;
    setComplaints((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    return updated;
  };

  const resetToMockData = async () => {
    const res = await apiRequest('POST', '/api/demo/reset');
    if (Array.isArray(res?.complaints)) {
      setComplaints(res.complaints);
    }
  };

  return (
    <ComplaintContext.Provider
      value={{
        complaints,
        loading,
        reloadComplaints: loadComplaints,
        addComplaint,
        getComplaintById,
        updateComplaintStatus,
        verifyComplaint,
        markAsDuplicate,
        addFeedback,
        reopenComplaint,
        resetToMockData
      }}
    >
      {children}
    </ComplaintContext.Provider>
  );
};

export const useComplaints = () => {
  const context = useContext(ComplaintContext);
  if (!context) {
    throw new Error('useComplaints must be used within a ComplaintProvider');
  }
  return context;
};
