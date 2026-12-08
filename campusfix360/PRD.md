# Product Requirements Document (PRD)

## CampusFix 360 – Smart Campus Problem Solver

| | |
|---|---|
| **Version** | 1.0 (Hackathon MVP) |
| **Status** | Draft |
| **Product type** | Web application (responsive, mobile-first) |
| **Theme** | Purple and black, dark mode only |

---

## 1. Overview

CampusFix 360 is a centralized platform where students and faculty report campus problems and administrators resolve them, with live tracking, smart prioritization and a data-driven heatmap showing where problems concentrate.

## 2. Problem Statement

Students regularly face broken fans and lights, dirty washrooms, faulty water coolers, Wi-Fi outages, damaged furniture and unclean areas. There is no single channel to report them:

- Students don't know **whom to contact**.
- Students cannot **track** whether a complaint was resolved.
- Admins receive **duplicate and scattered** complaints.
- Urgent issues (water failure, electrical hazards) are **not prioritized**.
- The college has **no visibility** into which areas need attention most.

## 3. Goals and Non-Goals

### Goals
1. Give students one easy place to report issues with photo proof.
2. Let students track complaints in real time.
3. Help admins assign, prioritize and resolve faster.
4. Reduce duplicate work by detecting repeat complaints.
5. Surface campus hotspots through a heatmap and analytics.
6. Deliver a polished, demo-ready MVP for the hackathon.

### Non-Goals (MVP)
- Real backend, database or server-side authentication
- Email, SMS or push notifications
- Payment, inventory or vendor management
- Native mobile apps

## 4. Target Users

| Persona | Description | Key needs |
|---|---|---|
| **Student** | Reports and tracks issues | Quick reporting, status visibility, no confusion about whom to contact |
| **Faculty** | Reports classroom and lab issues | Same as student, in few clicks |
| **Campus Admin** | Manages and resolves complaints | Prioritized queue, assignment, analytics, hotspot visibility |
| **Maintenance Staff** (assignee) | Electrician, plumber, housekeeping, IT, carpenter | Clear assigned tasks (managed via the admin in MVP) |

## 5. User Stories

**Student**
- As a student, I want to log in so my complaints are linked to me.
- As a student, I want to submit a complaint with a photo, department and location so the right team can act.
- As a student, I want a unique complaint ID so I can look it up later.
- As a student, I want to see live status updates so I know progress.
- As a student, I want to be warned about duplicates so I can support an existing complaint instead.
- As a student, I want to rate a resolved complaint so the college knows about service quality.

**Admin**
- As an admin, I want to see all complaints sorted by priority so I handle urgent ones first.
- As an admin, I want to assign complaints to staff and update status with remarks.
- As an admin, I want to see a heatmap and analytics so I know where problems concentrate.

## 6. Functional Requirements

Priority key: **P0** = must have, **P1** = should have, **P2** = nice to have

### 6.1 Authentication (P0)
- FR-1: Student sign-up and login (name, email, roll number, password).
- FR-2: Admin login.
- FR-3: One-click demo login buttons for Student and Admin.
- FR-4: Role-based routing (students cannot open admin pages).

### 6.2 Complaint Submission (P0)
- FR-5: Form fields: title, category, department, location, description, priority (auto-suggested).
- FR-6: Categories: Electrical, Water, Wi-Fi/Network, Cleanliness, Furniture, Other.
- FR-7: Image upload with drag-and-drop and live preview.
- FR-8: Form validation with friendly error messages.
- FR-9: Auto-generated unique ID in the format `CF-YYYY-NNNN`.
- FR-10: Animated success screen with the complaint ID.

### 6.3 Smart Priority System (P0)
- FR-11: Detect urgency from category and keywords (for example "water supply", "sparking", "short circuit", "leak", "no electricity").
- FR-12: Assign a level: Low, Medium, High or Critical.
- FR-13: Show an "Urgent" badge with a one-line reason.
- FR-14: Priority increases as more students report the same issue.

### 6.4 Duplicate Detection (P0)
- FR-15: Before submitting, compare with open complaints in the same location and category and with similar keywords.
- FR-16: If a match is found, show a modal: "Similar complaint already reported by N students."
- FR-17: Options: **Support existing (+1)** or **Submit anyway**.
- FR-18: Supporting increments the "reported by" counter.

### 6.5 Complaint Tracking (P0)
- FR-19: Search by complaint ID.
- FR-20: Timeline: Submitted → Assigned → In Progress → Resolved, with timestamps and admin remarks.
- FR-21: Detail view shows photo, priority, location, department and number of students affected.
- FR-22: Status changes by the admin reflect immediately for the student.

### 6.6 Student Dashboard (P0)
- FR-23: Summary cards: My Complaints, Pending, In Progress, Resolved.
- FR-24: List of own complaints with status badges and progress bars.

### 6.7 Resolution Feedback (P1)
- FR-25: Students can give a 1–5 star rating and optional comment on resolved complaints.
- FR-26: Ratings feed into analytics (average rating).

### 6.8 Admin Dashboard (P0)
- FR-27: KPI cards: total, unresolved, urgent, average resolution time, average rating.
- FR-28: Table of all complaints, filterable by status, priority, category and location; sorted by smart priority by default.
- FR-29: Assign to staff type (electrician, plumber, housekeeping, IT, carpentry).
- FR-30: Change status and add remarks.
- FR-31: "Reset demo data" button.

### 6.9 Analytics and Problem Heatmap (P0)
- FR-32: Stylized SVG campus map; each area colored from dark purple (few unresolved) to bright magenta (many unresolved).
- FR-33: Hover tooltip: area name, open complaints, top issue.
- FR-34: Click an area to filter complaints.
- FR-35: Charts: complaints by category (donut), complaints over time (line or area), resolved vs pending by location (bar), top 5 hotspots.
- FR-36: Auto-generated insight text (for example "Hostel A has the most unresolved electrical complaints this week").

### 6.10 Extras (P2)
- FR-37: Notification bell for status changes.
- FR-38: "Campus Heroes" leaderboard of top reporters.
- FR-39: Sidebar navigation.

## 7. Non-Functional Requirements

| Area | Requirement |
|---|---|
| **Performance** | Initial load under 3 seconds on a normal connection; interactions feel instant |
| **Responsiveness** | Works on phones, tablets and desktops |
| **Usability** | A student can submit a complaint in under 60 seconds |
| **Visual design** | Purple (#8B5CF6, #A855F7, #C084FC) and black (#0A0A0F); glassmorphism cards; smooth animations |
| **Reliability** | No dead buttons; validation on all forms |
| **Data** | localStorage with seeded demo data (30+ complaints) |
| **Accessibility** | Sufficient color contrast, keyboard-friendly controls, alt text on images |
| **Maintainability** | Component-based code; logic separated into `lib/` modules |

## 8. Data Model (MVP)

**User**
`id, name, email, rollNo, password, role (student | admin)`

**Complaint**
`id (CF-2026-0042), title, category, department, location, description, imageBase64, priority, urgentReason, status, reportedBy[], supportCount, assignedTo, remarks[], timeline[], rating, feedback, createdAt, resolvedAt`

**Notification**
`id, userId, complaintId, message, read, createdAt`

## 9. Key User Flows

1. **Report:** Login → New Complaint → Fill form and upload photo → (duplicate check) → Submit → Get ID.
2. **Track:** Dashboard or Track page → Enter ID → View timeline.
3. **Resolve (admin):** Admin Dashboard → Open complaint → Assign → Update status → Add remark → Resolved.
4. **Feedback:** Resolved complaint → Rate and comment.
5. **Insight:** Analytics → Heatmap → Click hotspot → See filtered complaints.

## 10. Success Metrics

| Metric | Target (demo and pilot) |
|---|---|
| Time to submit a complaint | Under 60 seconds |
| Duplicate complaints caught | 80% or more of repeat reports flagged |
| Average resolution time | Decreases over time (tracked in analytics) |
| Average resolution rating | 4.0 or higher |
| Urgent issues flagged correctly | 90% or more |

## 11. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Fake or spam complaints | Verified college login (future), duplicate merging |
| Data loss (localStorage only) | Backend database in future scope; reset and seed option for demo |
| Poor adoption by students | Simple mobile-first UI, QR code posters on campus (future) |
| Admin overload | Smart priority sorting and duplicate grouping |

## 12. Milestones

| Phase | Deliverable |
|---|---|
| **Phase 1** | Project setup, theme, routing, seeded data store |
| **Phase 2** | Login, complaint form, image upload, ID generation |
| **Phase 3** | Smart priority and duplicate detection |
| **Phase 4** | Tracking timeline, student dashboard, feedback |
| **Phase 5** | Admin dashboard and assignment flow |
| **Phase 6** | Analytics, heatmap, polish and demo rehearsal |

## 13. Future Roadmap

- Firebase or Supabase backend and real authentication
- College email OTP verification
- Email, SMS and push notifications
- AI photo classification and auto-categorization
- Predictive maintenance
- PWA and native mobile apps
- Multi-campus and multi-college support

## 14. Out of Scope for the MVP

Real-time server sync, role management beyond student and admin, staff-facing mobile app, billing, and third-party integrations.
