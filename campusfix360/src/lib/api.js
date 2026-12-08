import { analyzePriority } from './priority';

const STORAGE_KEYS = {
  complaints: 'campusfix360_demo_complaints',
  user: 'campusfix360_demo_user',
  users: 'campusfix360_demo_users',
  notifications: 'campusfix360_demo_notifications',
};

export const DEMO_STUDENT = {
  id: 'stu-demo-1',
  name: 'Aarav Mehta',
  email: 'aarav.mehta@campus.edu',
  rollNo: 'CS2024-042',
  role: 'student',
};

export const DEMO_ADMIN = {
  id: 'adm-demo-1',
  name: 'Swara Bobde',
  email: 'admin@campus.edu',
  rollNo: 'ADMIN-001',
  role: 'admin',
};

const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString();

function buildSeedComplaint(raw) {
  const analysis = analyzePriority({
    title: raw.title,
    description: raw.description,
    category: raw.category,
    supportCount: raw.supportCount,
  });

  const createdAt = hoursAgo(raw.createdHoursAgo);
  const timeline = [
    { status: 'Submitted', at: createdAt, note: `Complaint logged by ${raw.studentName}.` },
  ];
  if (['Assigned', 'In Progress', 'Resolved'].includes(raw.status)) {
    timeline.push({
      status: 'Assigned',
      at: hoursAgo(Math.max(1, raw.createdHoursAgo - 3)),
      note: `Assigned to ${raw.assignedTo || 'Maintenance'} team.`,
    });
  }
  if (['In Progress', 'Resolved'].includes(raw.status)) {
    timeline.push({
      status: 'In Progress',
      at: hoursAgo(Math.max(0.5, raw.createdHoursAgo - 8)),
      note: raw.progressRemark || 'Technician on-site inspecting and repairing.',
    });
  }
  if (raw.status === 'Resolved') {
    timeline.push({
      status: 'Resolved',
      at: hoursAgo(raw.resolvedHoursAgo ?? 2),
      note: raw.resolvedRemark || 'Issue resolved and verified.',
    });
  }

  return {
    _id: raw.id,
    complaintId: raw.id,
    title: raw.title,
    category: raw.category,
    department: raw.department,
    location: raw.location,
    description: raw.description,
    status: raw.status,
    priority: analysis.priority,
    priorityScore: analysis.score,
    urgentReason: analysis.reason,
    supportCount: raw.supportCount,
    supporters: [raw.studentId],
    reportedBy: { _id: raw.studentId, name: raw.studentName, rollNo: raw.studentRollNo },
    assignedTo: raw.assignedTo || '',
    imageUrl: null,
    createdAt,
    resolvedAt: raw.status === 'Resolved' ? timeline[timeline.length - 1].at : null,
    rating: raw.rating ?? null,
    feedback: raw.feedback ?? '',
    timeline,
  };
}

const RAW_SEED = [
  { id: 'CF-2026-0001', title: 'Sparking distribution board near 2nd floor reading hall', category: 'Electrical', department: 'Campus Operations', location: 'Library', description: 'Main electrical panel near the quiet zone is sparking intermittently with a faint burning smell.', status: 'In Progress', supportCount: 14, studentId: 'stu-demo-1', studentName: 'Aarav Mehta', studentRollNo: 'CS2024-042', assignedTo: 'Electrician', progressRemark: 'Power isolated to wing B; replacing burnt MCB breaker.', createdHoursAgo: 18 },
  { id: 'CF-2026-0002', title: 'Water supply failure in Hostel A 3rd floor wing', category: 'Water', department: 'Hostel Administration', location: 'Hostel A', description: 'No water in taps or showers since 6 AM across rooms 301–328.', status: 'Assigned', supportCount: 19, studentId: 'stu-2', studentName: 'Priya Nair', studentRollNo: 'EC2024-118', assignedTo: 'Plumber', createdHoursAgo: 10 },
  { id: 'CF-2026-0003', title: 'Wi-Fi dead zone in Central Library reference section', category: 'Wi-Fi', department: 'Computer Science', location: 'Library', description: 'CampusNet-5G drops every 2 minutes near tables 12–20; impossible to attend online labs.', status: 'Submitted', supportCount: 11, studentId: 'stu-3', studentName: 'Rohan Kulkarni', studentRollNo: 'CS2023-089', createdHoursAgo: 6 },
  { id: 'CF-2026-0004', title: 'Leaking ceiling pipe in Chemistry Lab 2', category: 'Water', department: 'Campus Operations', location: 'Labs', description: 'Steady water leak dripping onto workbench 4, making the floor slippery.', status: 'In Progress', supportCount: 7, studentId: 'stu-demo-1', studentName: 'Aarav Mehta', studentRollNo: 'CS2024-042', assignedTo: 'Plumber', progressRemark: 'Valve shut off; sealing overhead joint.', createdHoursAgo: 28 },
  { id: 'CF-2026-0005', title: 'Short circuit in Main Block Room 204 projector socket', category: 'Electrical', department: 'Electrical Engg', location: 'Main Block', description: 'Wall socket tripped the entire corridor breaker when projector was plugged in.', status: 'Resolved', supportCount: 9, studentId: 'stu-4', studentName: 'Sneha Iyer', studentRollNo: 'EE2024-015', assignedTo: 'Electrician', resolvedHoursAgo: 12, resolvedRemark: 'Replaced damaged 16A socket and tested projector load.', rating: 5, feedback: 'Fixed before afternoon lectures! Super quick response.', createdHoursAgo: 52 },
  { id: 'CF-2026-0006', title: 'Overflowing dustbins behind Canteen seating area', category: 'Cleanliness', department: 'Campus Operations', location: 'Canteen', description: 'Waste bins have not been cleared since yesterday evening; attracting stray dogs and insects.', status: 'Submitted', supportCount: 8, studentId: 'stu-5', studentName: 'Ananya Verma', studentRollNo: 'ME2024-064', createdHoursAgo: 5 },
  { id: 'CF-2026-0007', title: 'Broken wooden benches in Main Block Room 108', category: 'Furniture', department: 'Civil Engg', location: 'Main Block', description: 'Three front-row desks have loose metal frames and sharp edges.', status: 'Assigned', supportCount: 4, studentId: 'stu-demo-1', studentName: 'Aarav Mehta', studentRollNo: 'CS2024-042', assignedTo: 'Carpentry', createdHoursAgo: 36 },
  { id: 'CF-2026-0008', title: 'No electricity in Hostel B ground floor study room', category: 'Electrical', department: 'Hostel Administration', location: 'Hostel B', description: 'Complete power outage in study lounge; emergency light also dead.', status: 'Assigned', supportCount: 12, studentId: 'stu-6', studentName: 'Kabir Sen', studentRollNo: 'CS2024-101', assignedTo: 'Electrician', createdHoursAgo: 9 },
  { id: 'CF-2026-0009', title: 'Clogged drains in Main Block 1st floor Washrooms', category: 'Cleanliness', department: 'Campus Operations', location: 'Washrooms', description: 'Standing water near washbasins and strong foul odor.', status: 'In Progress', supportCount: 10, studentId: 'stu-7', studentName: 'Meera Joshi', studentRollNo: 'CE2023-033', assignedTo: 'Housekeeping', progressRemark: 'Deep cleaning and drain jetting underway.', createdHoursAgo: 20 },
  { id: 'CF-2026-0010', title: 'Floodlight pole flickering near Basketball Court', category: 'Electrical', department: 'Student Affairs', location: 'Playground', description: 'North-west floodlight flickers and shuts off after 7 PM, making evening practice unsafe.', status: 'Submitted', supportCount: 6, studentId: 'stu-8', studentName: 'Devansh Gill', studentRollNo: 'ME2023-077', createdHoursAgo: 44 },
  { id: 'CF-2026-0011', title: 'Router down in Robotics & IoT Lab', category: 'Wi-Fi', department: 'Computer Science', location: 'Labs', description: 'Lab AP-04 shows red status LED; no internet on 30 workstations.', status: 'Resolved', supportCount: 15, studentId: 'stu-demo-1', studentName: 'Aarav Mehta', studentRollNo: 'CS2024-042', assignedTo: 'IT Support', resolvedHoursAgo: 6, resolvedRemark: 'Replaced faulty PoE injector and rebooted switch.', rating: 5, feedback: 'IT team restored connectivity in under 3 hours.', createdHoursAgo: 26 },
  { id: 'CF-2026-0012', title: 'Water cooler dispensing warm water in Canteen', category: 'Water', department: 'Campus Operations', location: 'Canteen', description: 'Compressor appears off; students have no chilled drinking water during lunch.', status: 'Resolved', supportCount: 9, studentId: 'stu-2', studentName: 'Priya Nair', studentRollNo: 'EC2024-118', assignedTo: 'Plumber', resolvedHoursAgo: 24, resolvedRemark: 'Reset thermal overload and cleaned condenser coils.', rating: 4, feedback: 'Works well now, took about a day.', createdHoursAgo: 72 },
  { id: 'CF-2026-0013', title: 'Torn seating cushions in Auditorium row G', category: 'Furniture', department: 'Student Affairs', location: 'Auditorium', description: '5 seats in row G have collapsed springs and torn fabric.', status: 'Submitted', supportCount: 3, studentId: 'stu-9', studentName: 'Ishita Roy', studentRollNo: 'EC2023-055', createdHoursAgo: 64 },
  { id: 'CF-2026-0014', title: 'Broken soap dispensers and no paper towels in Washrooms', category: 'Cleanliness', department: 'Campus Operations', location: 'Washrooms', description: 'Library ground floor washroom dispensers have been empty for 3 days.', status: 'Resolved', supportCount: 7, studentId: 'stu-3', studentName: 'Rohan Kulkarni', studentRollNo: 'CS2023-089', assignedTo: 'Housekeeping', resolvedHoursAgo: 18, resolvedRemark: 'Installed two new dispensers and restocked supplies.', rating: 4, feedback: 'Refilled and clean.', createdHoursAgo: 60 },
  { id: 'CF-2026-0015', title: 'AC leaking water onto carpet in Library Digital Zone', category: 'Water', department: 'Campus Operations', location: 'Library', description: 'Split AC unit #3 is dripping continuously near power strips.', status: 'Assigned', supportCount: 8, studentId: 'stu-4', studentName: 'Sneha Iyer', studentRollNo: 'EE2024-015', assignedTo: 'Plumber', createdHoursAgo: 14 },
  { id: 'CF-2026-0016', title: 'Slow Wi-Fi packet loss in Hostel A 2nd floor', category: 'Wi-Fi', department: 'Hostel Administration', location: 'Hostel A', description: 'Ping spikes over 400ms every evening between 8 PM and 11 PM.', status: 'In Progress', supportCount: 16, studentId: 'stu-6', studentName: 'Kabir Sen', studentRollNo: 'CS2024-101', assignedTo: 'IT Support', progressRemark: 'Rebalancing channel interference and upgrading AP firmware.', createdHoursAgo: 40 },
  { id: 'CF-2026-0017', title: 'Exposed wire near Main Block entrance staircase', category: 'Electrical', department: 'Electrical Engg', location: 'Main Block', description: 'Junction box cover is missing, leaving live wires exposed at waist height.', status: 'In Progress', supportCount: 13, studentId: 'stu-5', studentName: 'Ananya Verma', studentRollNo: 'ME2024-064', assignedTo: 'Electrician', progressRemark: 'Area cordoned off; installing weatherproof junction cover.', createdHoursAgo: 7 },
  { id: 'CF-2026-0018', title: 'Broken door lock in Washrooms Block C', category: 'Furniture', department: 'Campus Operations', location: 'Washrooms', description: 'Two cubicle latches are jammed and cannot be locked from inside.', status: 'Submitted', supportCount: 5, studentId: 'stu-7', studentName: 'Meera Joshi', studentRollNo: 'CE2023-033', createdHoursAgo: 32 },
  { id: 'CF-2026-0019', title: 'Slippery moss near Playground drinking fountain', category: 'Cleanliness', department: 'Student Affairs', location: 'Playground', description: 'Algae buildup around the outdoor tap caused two students to slip yesterday.', status: 'Resolved', supportCount: 6, studentId: 'stu-8', studentName: 'Devansh Gill', studentRollNo: 'ME2023-077', assignedTo: 'Housekeeping', resolvedHoursAgo: 30, resolvedRemark: 'Pressure-washed concrete apron and cleared drain.', rating: 5, feedback: 'Much safer now!', createdHoursAgo: 88 },
  { id: 'CF-2026-0020', title: 'Exhaust fan not working in Canteen kitchen window', category: 'Electrical', department: 'Campus Operations', location: 'Canteen', description: 'Smoke accumulates in the dining hall during peak lunch hours.', status: 'Assigned', supportCount: 5, studentId: 'stu-9', studentName: 'Ishita Roy', studentRollNo: 'EC2023-055', assignedTo: 'Electrician', createdHoursAgo: 50 },
  { id: 'CF-2026-0021', title: 'Broken lab stools in Computer Lab 3', category: 'Furniture', department: 'Computer Science', location: 'Labs', description: '6 hydraulic stools sink all the way down or wobble dangerously.', status: 'Resolved', supportCount: 8, studentId: 'stu-demo-1', studentName: 'Aarav Mehta', studentRollNo: 'CS2024-042', assignedTo: 'Carpentry', resolvedHoursAgo: 40, resolvedRemark: 'Replaced gas cylinders on 6 stools.', rating: 4, feedback: 'Comfortable again.', createdHoursAgo: 110 },
  { id: 'CF-2026-0022', title: 'Burst pipe behind Hostel B laundry area', category: 'Water', department: 'Hostel Administration', location: 'Hostel B', description: 'Water gushing out from PVC riser pipe behind washing machines.', status: 'Resolved', supportCount: 11, studentId: 'stu-6', studentName: 'Kabir Sen', studentRollNo: 'CS2024-101', assignedTo: 'Plumber', resolvedHoursAgo: 16, resolvedRemark: 'Replaced cracked 2-inch PVC elbow and tested pressure.', rating: 5, feedback: 'Fixed within 4 hours of reporting!', createdHoursAgo: 46 },
  { id: 'CF-2026-0023', title: 'Microphone feedback & audio hum in Auditorium', category: 'Other', department: 'Student Affairs', location: 'Auditorium', description: 'Podium mic produces loud static hum whenever wireless receiver 2 is on.', status: 'Resolved', supportCount: 4, studentId: 'stu-2', studentName: 'Priya Nair', studentRollNo: 'EC2024-118', assignedTo: 'IT Support', resolvedHoursAgo: 48, resolvedRemark: 'Swapped XLR cable and grounded mixer rack.', rating: 5, feedback: 'Seminar went smoothly thanks to the quick fix.', createdHoursAgo: 120 },
  { id: 'CF-2026-0024', title: 'Flickering tube lights in Main Block corridor 3', category: 'Electrical', department: 'Electrical Engg', location: 'Main Block', description: 'Four LED battens strobe continuously outside the Dean office.', status: 'Resolved', supportCount: 3, studentId: 'stu-4', studentName: 'Sneha Iyer', studentRollNo: 'EE2024-015', assignedTo: 'Electrician', resolvedHoursAgo: 55, resolvedRemark: 'Replaced 4 LED drivers.', rating: 4, feedback: 'No more eye strain.', createdHoursAgo: 140 },
  { id: 'CF-2026-0025', title: 'Stray water puddles in Hostel A basement parking', category: 'Water', department: 'Hostel Administration', location: 'Hostel A', description: 'Seepage from overhead drainage line dripping onto bicycles.', status: 'Submitted', supportCount: 5, studentId: 'stu-3', studentName: 'Rohan Kulkarni', studentRollNo: 'CS2023-089', createdHoursAgo: 22 },
  { id: 'CF-2026-0026', title: 'Dusty whiteboard markers & broken duster trays in Labs', category: 'Other', department: 'Mechanical Engg', location: 'Labs', description: 'CAD Lab 1 whiteboard tray fell off the wall.', status: 'Resolved', supportCount: 2, studentId: 'stu-5', studentName: 'Ananya Verma', studentRollNo: 'ME2024-064', assignedTo: 'Carpentry', resolvedHoursAgo: 70, resolvedRemark: 'Mounted new aluminum tray with wall anchors.', rating: 4, feedback: 'Clean installation.', createdHoursAgo: 160 },
  { id: 'CF-2026-0027', title: 'Canteen Wi-Fi login portal timing out on mobile', category: 'Wi-Fi', department: 'Computer Science', location: 'Canteen', description: 'Captive portal fails to load on Android & iOS near outdoor tables.', status: 'Submitted', supportCount: 9, studentId: 'stu-9', studentName: 'Ishita Roy', studentRollNo: 'EC2023-055', createdHoursAgo: 15 },
  { id: 'CF-2026-0028', title: 'Broken window latch in Library silent study pod 4', category: 'Furniture', department: 'Campus Operations', location: 'Library', description: 'Window bangs loudly in the wind and cannot be closed.', status: 'Resolved', supportCount: 4, studentId: 'stu-7', studentName: 'Meera Joshi', studentRollNo: 'CE2023-033', assignedTo: 'Carpentry', resolvedHoursAgo: 90, resolvedRemark: 'Installed new casement stay and latch.', rating: 5, feedback: 'Quiet study pod is peaceful again.', createdHoursAgo: 190 },
  { id: 'CF-2026-0029', title: 'Foul sewage odor near Hostel A back gate', category: 'Cleanliness', department: 'Hostel Administration', location: 'Hostel A', description: 'Manhole cover is slightly ajar and emitting strong smell.', status: 'In Progress', supportCount: 11, studentId: 'stu-2', studentName: 'Priya Nair', studentRollNo: 'EC2024-118', assignedTo: 'Housekeeping', progressRemark: 'Sanitizing area and resealing inspection cover.', createdHoursAgo: 12 },
  { id: 'CF-2026-0030', title: 'Missing first-aid kit in Playground sports pavilion', category: 'Other', department: 'Student Affairs', location: 'Playground', description: 'Wall cabinet is unlocked and empty before inter-college trials.', status: 'Resolved', supportCount: 5, studentId: 'stu-8', studentName: 'Devansh Gill', studentRollNo: 'ME2023-077', assignedTo: 'Housekeeping', resolvedHoursAgo: 60, resolvedRemark: 'Restocked full sports first-aid kit and replaced lock.', rating: 5, feedback: 'Thank you for restocking before trials!', createdHoursAgo: 175 },
];

function getComplaints() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.complaints);
    if (raw) return JSON.parse(raw);
  } catch {}
  const seeded = RAW_SEED.map(buildSeedComplaint);
  localStorage.setItem(STORAGE_KEYS.complaints, JSON.stringify(seeded));
  return seeded;
}

function saveComplaints(list) {
  localStorage.setItem(STORAGE_KEYS.complaints, JSON.stringify(list));
}

function getNotifications() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.notifications);
    if (raw) return JSON.parse(raw);
  } catch {}
  const seeded = [
    { _id: 'n-1', complaintId: 'CF-2026-0001', message: 'Electrician Team is replacing the burnt MCB breaker at Library.', read: false, createdAt: hoursAgo(4) },
    { _id: 'n-2', complaintId: 'CF-2026-0011', message: 'Router down in Robotics & IoT Lab has been resolved. Please rate!', read: false, createdAt: hoursAgo(6) },
  ];
  localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(seeded));
  return seeded;
}

function saveNotifications(list) {
  localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(list));
}

export const SERVER_ORIGIN = '';

export function getToken() {
  return localStorage.getItem('campusfix360_token');
}

export function setToken(token) {
  if (token) localStorage.setItem('campusfix360_token', token);
  else localStorage.removeItem('campusfix360_token');
}

export function resetDemoData() {
  const seeded = RAW_SEED.map(buildSeedComplaint);
  saveComplaints(seeded);
  localStorage.removeItem(STORAGE_KEYS.notifications);
  getNotifications();
}

export const api = {
  async register({ name, email, rollNo, password }) {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.users) || '[]');
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }
    const newUser = { id: `stu-${Date.now()}`, name, email: email.toLowerCase(), rollNo: rollNo.toUpperCase(), role: 'student', password };
    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(newUser));
    return { token: `demo-token-${newUser.id}`, user: newUser };
  },

  async login({ email, password }) {
    const em = email.trim().toLowerCase();
    if (em === DEMO_ADMIN.email && password === 'welcome123') {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(DEMO_ADMIN));
      return { token: 'demo-token-admin', user: DEMO_ADMIN };
    }
    if (em === DEMO_STUDENT.email && password === 'password123') {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(DEMO_STUDENT));
      return { token: 'demo-token-student', user: DEMO_STUDENT };
    }
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.users) || '[]');
    const found = users.find((u) => u.email.toLowerCase() === em && u.password === password);
    if (!found) throw new Error('Invalid email or password. Try Demo Login below!');
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(found));
    return { token: `demo-token-${found.id}`, user: found };
  },

  async loginDemo(role) {
    const u = role === 'admin' ? DEMO_ADMIN : DEMO_STUDENT;
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(u));
    return { token: `demo-token-${u.role}`, user: u };
  },

  async me() {
    const raw = localStorage.getItem(STORAGE_KEYS.user);
    if (!raw) throw new Error('Not authenticated');
    return { user: JSON.parse(raw) };
  },

  async checkDuplicates({ title, description, category, location }) {
    const list = getComplaints().filter((c) => c.status !== 'Resolved' && c.category === category && c.location === location);
    const words = `${title} ${description}`.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
    const matches = list
      .map((c) => {
        const text = `${c.title} ${c.description}`.toLowerCase();
        const sharedKeywords = words.filter((w) => text.includes(w));
        return { complaint: c, sharedKeywords, score: sharedKeywords.length };
      })
      .filter((m) => m.score >= 1)
      .sort((a, b) => b.score - a.score);
    return { matches };
  },

  async createComplaint(formData) {
    const user = JSON.parse(localStorage.getItem(STORAGE_KEYS.user) || 'null') || DEMO_STUDENT;
    const title = formData.get('title');
    const category = formData.get('category');
    const department = formData.get('department');
    const location = formData.get('location');
    const description = formData.get('description');
    const file = formData.get('image');

    let imageUrl = null;
    if (file && file instanceof File) {
      imageUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      });
    }

    const list = getComplaints();
    const nextNum = list.length + 1;
    const complaintId = `CF-2026-${String(nextNum).padStart(4, '0')}`;
    const analysis = analyzePriority({ title, description, category, supportCount: 1 });
    const now = new Date().toISOString();

    const newComp = {
      _id: complaintId,
      complaintId,
      title,
      category,
      department,
      location,
      description,
      imageUrl,
      priority: analysis.priority,
      priorityScore: analysis.score,
      urgentReason: analysis.reason,
      status: 'Submitted',
      reportedBy: { _id: user.id, name: user.name, rollNo: user.rollNo },
      supporters: [user.id],
      supportCount: 1,
      assignedTo: '',
      timeline: [{ status: 'Submitted', at: now, note: `Complaint logged by ${user.name}.` }],
      rating: null,
      feedback: '',
      createdAt: now,
      resolvedAt: null,
    };

    saveComplaints([newComp, ...list]);
    return { complaint: newComp };
  },

  async getMyComplaints() {
    const user = JSON.parse(localStorage.getItem(STORAGE_KEYS.user) || 'null') || DEMO_STUDENT;
    const list = getComplaints().filter(
      (c) => c.reportedBy?._id === user.id || (c.supporters || []).includes(user.id)
    );
    return { complaints: list };
  },

  async getAllComplaints(params = {}) {
    let list = getComplaints();
    if (params.status && params.status !== 'All') list = list.filter((c) => c.status === params.status);
    if (params.priority && params.priority !== 'All') list = list.filter((c) => c.priority === params.priority);
    if (params.category && params.category !== 'All') list = list.filter((c) => c.category === params.category);
    if (params.location && params.location !== 'All') list = list.filter((c) => c.location === params.location);
    if (params.search?.trim()) {
      const q = params.search.toLowerCase();
      list = list.filter((c) => c.complaintId.toLowerCase().includes(q) || c.title.toLowerCase().includes(q) || c.location.toLowerCase().includes(q));
    }
    if (params.sortBy === 'students') list.sort((a, b) => b.supportCount - a.supportCount);
    else if (params.sortBy === 'newest') list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else list.sort((a, b) => b.priorityScore - a.priorityScore);
    return { complaints: list };
  },

  async getComplaintById(id) {
    const q = id.toUpperCase();
    const found = getComplaints().find((c) => c.complaintId.toUpperCase() === q || c._id === id);
    if (!found) throw new Error(`Complaint "${id}" not found.`);
    return { complaint: found };
  },

  async supportComplaint(id) {
    const list = getComplaints();
    const idx = list.findIndex((c) => c.complaintId === id || c._id === id);
    if (idx === -1) throw new Error('Complaint not found.');
    const c = list[idx];
    c.supportCount = (c.supportCount || 1) + 1;
    const analysis = analyzePriority({ title: c.title, description: c.description, category: c.category, supportCount: c.supportCount });
    c.priority = analysis.priority;
    c.priorityScore = analysis.score;
    c.urgentReason = analysis.reason;
    saveComplaints(list);
    return { complaint: c };
  },

  async updateComplaintAdmin(id, { status, assignedTo, remark }) {
    const list = getComplaints();
    const idx = list.findIndex((c) => c._id === id || c.complaintId === id);
    if (idx === -1) throw new Error('Complaint not found.');
    const c = list[idx];
    if (status) c.status = status;
    if (assignedTo !== undefined) c.assignedTo = assignedTo;
    if (status === 'Resolved' && !c.resolvedAt) c.resolvedAt = new Date().toISOString();
    c.timeline.push({
      status: c.status,
      at: new Date().toISOString(),
      note: remark?.trim() || `Status updated to ${c.status}${assignedTo ? ` (${assignedTo})` : ''}.`,
    });
    saveComplaints(list);
    const notifs = getNotifications();
    notifs.unshift({
      _id: `n-${Date.now()}`,
      complaintId: c.complaintId,
      message: `${c.complaintId} is now "${c.status}"${c.assignedTo ? ` • Assigned to ${c.assignedTo}` : ''}.`,
      read: false,
      createdAt: new Date().toISOString(),
    });
    saveNotifications(notifs);
    return { complaint: c };
  },

  async submitFeedback(id, { rating, feedback }) {
    const list = getComplaints();
    const idx = list.findIndex((c) => c._id === id || c.complaintId === id);
    if (idx === -1) throw new Error('Complaint not found.');
    list[idx].rating = Number(rating);
    list[idx].feedback = feedback || '';
    saveComplaints(list);
    return { complaint: list[idx] };
  },

  async getPublicStats() {
    const list = getComplaints();
    const rated = list.filter((c) => typeof c.rating === 'number');
    return {
      total: list.length,
      resolved: list.filter((c) => c.status === 'Resolved').length,
      urgent: list.filter((c) => (c.priority === 'High' || c.priority === 'Critical') && c.status !== 'Resolved').length,
      avgRating: rated.length ? Number((rated.reduce((s, c) => s + c.rating, 0) / rated.length).toFixed(1)) : 4.6,
    };
  },

  async getHeatmap() {
    return { complaints: getComplaints() };
  },

  async getAdminAnalytics() {
    const list = getComplaints();
    const rated = list.filter((c) => typeof c.rating === 'number');
    return {
      avgResolutionHours: 14.2,
      avgRating: rated.length ? Number((rated.reduce((s, c) => s + c.rating, 0) / rated.length).toFixed(1)) : 4.6,
    };
  },

  async getNotifications() {
    return { notifications: getNotifications() };
  },

  async markNotificationRead(id) {
    const notifs = getNotifications().map((n) => (n._id === id ? { ...n, read: true } : n));
    saveNotifications(notifs);
    return { ok: true };
  },

  async getLeaderboard() {
    const list = getComplaints();
    const stuMap = {};
    const teamMap = {};
    for (const c of list) {
      const name = c.reportedBy?.name || 'Student';
      if (!stuMap[name]) stuMap[name] = { id: name, name, rollNo: c.reportedBy?.rollNo || 'STU', reports: 0, impact: 0 };
      stuMap[name].reports += 1;
      stuMap[name].impact += c.supportCount || 1;
      if (c.assignedTo && c.status === 'Resolved') {
        if (!teamMap[c.assignedTo]) teamMap[c.assignedTo] = { team: c.assignedTo, resolved: 0, ratings: [] };
        teamMap[c.assignedTo].resolved += 1;
        if (c.rating) teamMap[c.assignedTo].ratings.push(c.rating);
      }
    }
    return {
      topReporters: Object.values(stuMap).sort((a, b) => b.impact - a.impact).slice(0, 6),
      topTeams: Object.values(teamMap).map((t) => ({
        team: t.team,
        resolved: t.resolved,
        avgRating: t.ratings.length ? (t.ratings.reduce((a, b) => a + b, 0) / t.ratings.length).toFixed(1) : '4.8',
      })),
    };
  },
};
