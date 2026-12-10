# SMART MATHUGAMA – Smart Citizen Complaint Management System
## මතුගම ජනතා සේවා පැමිණිලි කළමනාකරණ පද්ධතිය

A modern, professional, mobile-first digital complaint management frontend proposed for **Matugama Pradeshiya Sabha, Sri Lanka**.

Designed to empower citizens to easily report civic issues (street lights, garbage collection, road damage, drainage, dangerous trees) and enable authorized council officers and the Hon. Chairman to inspect, verify, dispatch, and track resolutions with complete transparency.

---

## 🏛️ Key Features

1. **Bilingual Unicode Support**: Seamless real-time switching between authentic **Sinhala (සිංහල)** using *Noto Sans Sinhala* and **English** using *Inter*.
2. **Mobile-First Responsive Design**: Optimized for 360px, 390px, 768px, 1024px, and 1440px displays, complete with desktop navigation and mobile bottom dock.
3. **Public Landing Page**:
   - High-fidelity hero banner matching the official visual concept for Matugama.
   - Quick access to all 6 complaint categories.
   - 3-step explanation: Submit &rarr; Review & Assign &rarr; Track & Resolve.
   - Key civic performance indicators.
   - Interactive FAQ and contact details for Matugama PS.
4. **Citizen Portal**:
   - Multi-step registration with simulated mobile OTP verification.
   - 1-click demo login & password visibility toggle.
   - Citizen Dashboard with total, in-progress, and resolved metrics.
   - Interactive 4-step complaint submission with GN division selector, interactive map pin drop, simulated GPS button, and optional photo/video attachment.
   - Unique reference ID generation (e.g., `MPS-2026-000125`).
   - Detailed tracking page with horizontal stepper timeline, officer notes, and citizen feedback rating (1-5 stars) and reopening request.
   - "My Complaints" list with search, category filter, status filter, and sort order.
5. **Officer Portal & Field Dispatch**:
   - Officer metrics: Assigned, Pending Verification, In Progress, Resolved, Overdue.
   - Responsive complaint management table with search and filtering.
   - Action modal: update status, assign department, add internal inspection notes, and upload completion evidence.
6. **Dedicated Verification & Anti-Spam Hub**:
   - Citizen mobile OTP check.
   - Location validity and landmark confirmation.
   - Similar and duplicate complaint detection with 1-click ticket consolidation.
   - Automated spam risk assessment.
   - **Council Fair Service Principle**: Legitimate complaints are never automatically rejected purely for lacking photos or GPS evidence.
7. **Chairman Executive Dashboard**:
   - Real-time KPIs: Total, Pending, Under Verification, In Progress, Resolved, Overdue, Average Resolution Time (3.2 days).
   - High-fidelity **Recharts** visualizations:
     - Monthly Complaint Trends (Intake vs. Resolution area chart).
     - Complaints by Category (Bar chart).
     - Complaints by Grama Niladhari Division (Bar chart).
     - Operational Status Composition (Pie chart).
   - Priority and overdue alert escalation panel.
   - Simulated PDF and Excel report export.
8. **LocalStorage Persistence**:
   - All complaint actions, status changes made by officers, and newly submitted complaints persist immediately in browser `localStorage`.
   - Top banner includes 1-click **Role Switcher** (Citizen &harr; Officer &harr; Chairman) and **Data Reset** button.

---

## 🛠️ Technology Stack

- **React 18** + **Vite**
- **Tailwind CSS**
- **React Router 6**
- **Lucide React** (Icons)
- **Recharts** (Executive Analytics)
- **LocalStorage API** (Persistent interactive mock state)

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18 or higher recommended)
- npm or pnpm

### 2. Installation
```bash
# Clone or navigate to the repository folder
cd smart-mathugama

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will launch at `http://localhost:3000` (or `http://localhost:5173`).

### 3. Build for Production
```bash
npm run build
npm run preview
```

---

## 🔑 Demo Accounts & Pre-seeded Data

The application includes an instant **Role Switcher** in the top navigation bar. You can also use the quick sign-in buttons on the login screens:

| Role | Name | Identifier / Mobile | Department / Notes |
| :--- | :--- | :--- | :--- |
| **Citizen** | Kasun Perera | `077 123 4567` | GN 792 - Mathugama Town |
| **Field Officer** | Dr. Nimal Jayawardena | `officer.nimal@ps.gov.lk` | Public Health & Verification |
| **Chairman** | Hon. Chairman | `chairman@matugama.ps.gov.lk` | Executive Council Oversight |

### Pre-seeded Complaint Reference IDs for Testing:
- `MPS-2026-000125` – Street light broken near Base Hospital junction (In Progress)
- `MPS-2026-000118` – Commercial garbage dumped along Kandegoda Temple road (Resolved)
- `MPS-2026-000109` – Deep dangerous pothole on Neboda main road near bridge (In Progress)
- `MPS-2026-000104` – Heavy monsoon storm water overflowing into residential premises (Under Review)
- `MPS-2026-000098` – Large dried Albizia branch hanging above electricity wires (Resolved)

---

## ⚖️ Disclaimer
*This website is a **proposed concept UI prototype** developed for presentation and demonstration to Matugama Pradeshiya Sabha. Mock data and simulated OTP verification are used for demonstration purposes only. It is not connected to a live production database or official government gateway.*
