import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_COMPLAINTS } from '../data/mockComplaints';

const ComplaintContext = createContext();

export const ComplaintProvider = ({ children }) => {
  const [complaints, setComplaints] = useState(() => {
    const saved = localStorage.getItem('smart_mathugama_complaints');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_COMPLAINTS;
      }
    }
    return INITIAL_COMPLAINTS;
  });

  useEffect(() => {
    localStorage.setItem('smart_mathugama_complaints', JSON.stringify(complaints));
  }, [complaints]);

  // Generate reference number like MPS-2026-000126
  const generateReferenceId = () => {
    const year = '2026';
    const count = complaints.length + 126;
    const padded = String(count).padStart(6, '0');
    return `MPS-${year}-${padded}`;
  };

  const addComplaint = (data, user) => {
    const refId = generateReferenceId();
    const nowIso = new Date().toISOString();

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
      assignedDept: data.assignedDept || (data.category === 'garbage' ? 'dept-health' : data.category === 'road-damage' ? 'dept-works' : 'dept-electricity'),
      assignedOfficer: 'Helpdesk Reviewer',
      citizenName: user?.name || data.citizenName || 'Citizen User',
      citizenPhone: user?.phone || data.citizenPhone || '077 123 4567',
      isAnonymous: !!data.isAnonymous,
      photos: data.photos && data.photos.length > 0 ? data.photos : [],
      videos: data.videos && data.videos.length > 0 ? data.videos : [],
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
          actor: user?.name || 'Citizen',
          note: 'Submitted via Smart Mathugama portal with verified mobile OTP.'
        }
      ],
      feedback: null
    };

    setComplaints(prev => [newRecord, ...prev]);
    return newRecord;
  };

  const getComplaintById = (id) => {
    if (!id) return null;
    const cleanId = id.trim().toUpperCase();
    return complaints.find(c => c.id.toUpperCase() === cleanId) || null;
  };

  const updateComplaintStatus = (id, newStatus, officerNote = '', evidenceMedia = null, assignedDept = null, assignedOfficer = null) => {
    setComplaints(prev => prev.map(c => {
      if (c.id === id) {
        const nowIso = new Date().toISOString();
        const updatedTimeline = [
          ...c.timeline,
          {
            status: newStatus,
            titleEn: `Status updated to ${newStatus.replace('_', ' ').toUpperCase()}`,
            titleSi: `තත්වය යාවත්කාලීන විය`,
            timestamp: nowIso,
            actor: assignedOfficer || 'Matugama PS Officer',
            note: officerNote || 'Status changed in officer portal.'
          }
        ];

        const updatedPhotos = evidenceMedia ? [...c.photos, evidenceMedia] : c.photos;

        return {
          ...c,
          status: newStatus,
          assignedDept: assignedDept || c.assignedDept,
          assignedOfficer: assignedOfficer || c.assignedOfficer,
          photos: updatedPhotos,
          timeline: updatedTimeline
        };
      }
      return c;
    }));
  };

  const verifyComplaint = (id, isApproved, reason = '', officerName = 'Field Officer N. Jayawardena') => {
    setComplaints(prev => prev.map(c => {
      if (c.id === id) {
        const nowIso = new Date().toISOString();
        const newStatus = isApproved ? 'verified' : 'rejected';
        
        return {
          ...c,
          status: newStatus,
          verification: {
            ...c.verification,
            isVerified: isApproved,
            verifiedBy: officerName,
            verifiedAt: nowIso,
            verificationNote: reason || (isApproved ? 'Field inspection approved.' : 'Rejected.')
          },
          timeline: [
            ...c.timeline,
            {
              status: newStatus,
              titleEn: isApproved ? 'Field Verification Completed' : 'Complaint Rejected',
              titleSi: isApproved ? 'ක්ෂේත්‍ර පරීක්ෂාවෙන් තහවුරු විය' : 'පැමිණිල්ල ප්‍රතික්ෂේප විය',
              timestamp: nowIso,
              actor: officerName,
              note: reason || (isApproved ? 'Verified as authentic grievance.' : 'Not substantiated.')
            }
          ]
        };
      }
      return c;
    }));
  };

  const markAsDuplicate = (id, primaryId, officerName = 'Field Officer') => {
    setComplaints(prev => prev.map(c => {
      if (c.id === id) {
        const nowIso = new Date().toISOString();
        return {
          ...c,
          status: 'closed',
          verification: {
            ...c.verification,
            duplicateOf: primaryId,
            verificationNote: `Linked as duplicate of ${primaryId}. Will be addressed in main ticket.`
          },
          timeline: [
            ...c.timeline,
            {
              status: 'closed',
              titleEn: `Linked as Duplicate of ${primaryId}`,
              titleSi: `${primaryId} ප්‍රධාන පැමිණිල්ලට සම්බන්ධ කරන ලදී`,
              timestamp: nowIso,
              actor: officerName,
              note: `Work consolidated under ticket ${primaryId}.`
            }
          ]
        };
      }
      return c;
    }));
  };

  const reopenComplaint = (id, reason) => {
    setComplaints(prev => prev.map(c => {
      if (c.id === id) {
        const nowIso = new Date().toISOString();
        return {
          ...c,
          status: 'reopened',
          timeline: [
            ...c.timeline,
            {
              status: 'reopened',
              titleEn: 'Complaint Reopened by Citizen',
              titleSi: 'පුරවැසියා විසින් නැවත යොමු කරන ලදී',
              timestamp: nowIso,
              actor: c.citizenName,
              note: reason || 'Citizen reported the issue was not satisfactorily resolved.'
            }
          ]
        };
      }
      return c;
    }));
  };

  const addFeedback = (id, rating, comment) => {
    setComplaints(prev => prev.map(c => {
      if (c.id === id) {
        return {
          ...c,
          feedback: {
            rating,
            comment,
            createdAt: new Date().toISOString()
          }
        };
      }
      return c;
    }));
  };

  const resetToMockData = () => {
    setComplaints(INITIAL_COMPLAINTS);
    localStorage.setItem('smart_mathugama_complaints', JSON.stringify(INITIAL_COMPLAINTS));
  };

  return (
    <ComplaintContext.Provider value={{
      complaints,
      addComplaint,
      getComplaintById,
      updateComplaintStatus,
      verifyComplaint,
      markAsDuplicate,
      reopenComplaint,
      addFeedback,
      resetToMockData
    }}>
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
