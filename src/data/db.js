
const DB_KEY = "pulse_crm_db_v1";

function uid(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function addDays(dateStr, days) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

// ---------- Boshlang'ich  ma'lumotlar ----------

const seedPlans = [
  { id: "plan_1m", name: "1 oylik — cheklanmagan", durationDays: 30, price: 300000 },
  { id: "plan_3m_student", name: "3 oylik — talabalar uchun", durationDays: 90, price: 700000 },
  { id: "plan_1w", name: "1 haftalik — sinov", durationDays: 7, price: 90000 },
  { id: "plan_12m", name: "12 oylik — yillik", durationDays: 365, price: 2800000 },
];

const seedUsers = [
  { id: "u_admin", role: "superadmin", fullName: "Aziz Karimov", phone: "+998901112233", password: "admin123" },
  { id: "u_reception", role: "reception", fullName: "Dilnoza Yusupova", phone: "+998907778899", password: "reception123" },
];

function randomPastDate(maxDaysAgo) {
  return addDays(todayISO(), -Math.floor(Math.random() * maxDaysAgo));
}

function buildSeedClients() {
  const names = [
    "Sardor Aliyev", "Madina Tosheva", "Jasur Nematov", "Gulnoza Rashidova",
    "Bekzod Yusupov", "Nilufar Qodirova", "Otabek Mirzayev", "Sevinch Abdullayeva",
    "Farrux Toshmatov", "Zarina Saidova", "Davron Ergashev", "Malika Norova",
    "Sherzod Xolmatov", "Kamola Ibragimova", "Anvar Sodiqov",
  ];
  const avatarPalette = ["FCA5A5","FDE68A","A7F3D0","93C5FD","C4B5FD","F9A8D4","FCD34D","6EE7B7"];

  return names.map((fullName, idx) => {
    const plan = seedPlans[idx % seedPlans.length];

    let startOffset;
    const mod = idx % 5;
    if (mod === 0) startOffset = -2; 
    else if (mod === 1) startOffset = -(plan.durationDays - 2);
    else if (mod === 2) startOffset = -(plan.durationDays - 1); 
    else if (mod === 3) startOffset = -(plan.durationDays + 5); 
    else startOffset = -10; 

    const startDate = addDays(todayISO(), startOffset);
    const endDate = addDays(startDate, plan.durationDays);
    const color = avatarPalette[idx % avatarPalette.length];

    return {
      id: uid("cli"),
      fullName,
      phone: `+99890${(1000000 + idx * 137).toString().slice(0, 7)}`,
      photoUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(fullName)}&backgroundColor=${color}&fontFamily=Arial`,
      planId: plan.id,
      subscriptionStart: startDate,
      subscriptionEnd: endDate,
      paid: true,
      debt: mod === 3 ? Math.round(plan.price * 0.3) : 0,
      createdAt: startDate,
    };
  });
}

function buildSeedVisits(clients) {
  const visits = [];
  const inGymNow = clients.slice(0, 3);

  clients.forEach((c, idx) => {
    const visitsCount = 2 + (idx % 4);
    for (let i = 0; i < visitsCount; i++) {
      const date = randomPastDate(20);
      const inHour = 7 + Math.floor(Math.random() * 13);
      const inMinute = Math.floor(Math.random() * 60);
      const checkIn = `${date}T${String(inHour).padStart(2, "0")}:${String(inMinute).padStart(2, "0")}:00`;
      const durationMin = 30 + Math.floor(Math.random() * 90);
      const checkOutDate = new Date(checkIn);
      checkOutDate.setMinutes(checkOutDate.getMinutes() + durationMin);

      const isToday = date === todayISO();
      const isCurrentlyIn = isToday && inGymNow.includes(c) && i === visitsCount - 1;

      visits.push({
        id: uid("visit"),
        clientId: c.id,
        clientName: c.fullName,
        checkInAt: checkIn,
        checkOutAt: isCurrentlyIn ? null : checkOutDate.toISOString(),
      });
    }
  });

  return visits.sort((a, b) => new Date(b.checkInAt) - new Date(a.checkInAt));
}

function buildSeed() {
  const clients = buildSeedClients();
  const visits = buildSeedVisits(clients);
  return {
    users: seedUsers,
    plans: seedPlans,
    clients,
    visits,
  };
}

// ---------- Yuklash / saqlash ----------

function load() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      const seeded = buildSeed();
      localStorage.setItem(DB_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw);
  } catch {
    const seeded = buildSeed();
    localStorage.setItem(DB_KEY, JSON.stringify(seeded));
    return seeded;
  }
}

function save(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

export function resetDb() {
  const seeded = buildSeed();
  save(seeded);
  return seeded;
}

// ---------- Hisoblash yordamchilari ----------

export function daysLeft(subscriptionEnd) {
  const end = new Date(subscriptionEnd + "T23:59:59");
  const now = new Date();
  const diffMs = end - now;
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function clientStatus(client) {
  if (client.debt > 0) return "debt";
  const left = daysLeft(client.subscriptionEnd);
  if (left < 0) return "expired";
  if (left <= 3) return "warning";
  return "active";
}

// ---------- Auth ----------

export function login(phone, password) {
  const db = load();
  const user = db.users.find((u) => u.phone === phone && u.password === password);
  return user || null;
}

// ---------- Tariflar ----------

export function getPlans() {
  return load().plans;
}

export function addPlan(plan) {
  const db = load();
  const newPlan = { id: uid("plan"), ...plan };
  db.plans.push(newPlan);
  save(db);
  return newPlan;
}

export function deletePlan(planId) {
  const db = load();
  db.plans = db.plans.filter((p) => p.id !== planId);
  save(db);
}

// ---------- Mijozlar ----------

export function getClients() {
  return load().clients;
}

export function getClientById(id) {
  return load().clients.find((c) => c.id === id) || null;
}

export function searchClientByIdOrPhone(query) {
  const db = load();
  const q = query.trim().toLowerCase();
  if (!q) return null;
  return (
    db.clients.find(
      (c) =>
        c.id.toLowerCase() === q ||
        c.phone.replace(/\s/g, "").includes(q.replace(/\s/g, "")) ||
        c.fullName.toLowerCase().includes(q)
    ) || null
  );
}

export function addClient({ fullName, phone, photoUrl, planId, paid }) {
  const db = load();
  const plan = db.plans.find((p) => p.id === planId);
  const start = todayISO();
  const end = addDays(start, plan ? plan.durationDays : 30);
  const client = {
    id: uid("cli"),
    fullName,
    phone,
    photoUrl:
      photoUrl ||
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(fullName)}&backgroundColor=C8FF3D&fontFamily=Arial`,
    planId,
    subscriptionStart: start,
    subscriptionEnd: end,
    paid: !!paid,
    debt: paid ? 0 : plan ? plan.price : 0,
    createdAt: start,
  };
  db.clients.unshift(client);
  save(db);
  return client;
}

export function renewSubscription(clientId, planId, paid) {
  const db = load();
  const client = db.clients.find((c) => c.id === clientId);
  const plan = db.plans.find((p) => p.id === planId);
  if (!client || !plan) return null;

  const base = daysLeft(client.subscriptionEnd) > 0 ? client.subscriptionEnd : todayISO();
  client.planId = planId;
  client.subscriptionEnd = addDays(base, plan.durationDays);
  client.paid = !!paid;
  client.debt = paid ? 0 : plan.price;
  save(db);
  return client;
}

export function updateClient(clientId, patch) {
  const db = load();
  const idx = db.clients.findIndex((c) => c.id === clientId);
  if (idx === -1) return null;
  db.clients[idx] = { ...db.clients[idx], ...patch };
  save(db);
  return db.clients[idx];
}

export function deleteClient(clientId) {
  const db = load();
  db.clients = db.clients.filter((c) => c.id !== clientId);
  save(db);
}

// ---------- Tashriflar (check-in / check-out) ----------

export function getVisits() {
  return load().visits;
}

export function getOpenVisitForClient(clientId) {
  const db = load();
  return db.visits.find((v) => v.clientId === clientId && !v.checkOutAt) || null;
}

export function getCurrentlyInGym() {
  const db = load();
  return db.visits.filter((v) => !v.checkOutAt);
}

export function checkIn(clientId) {
  const db = load();
  const client = db.clients.find((c) => c.id === clientId);
  if (!client) return null;

  const existingOpen = db.visits.find((v) => v.clientId === clientId && !v.checkOutAt);
  if (existingOpen) {
    // Allaqachon zalda — chiqish sifatida belgilaymiz (toggle)
    existingOpen.checkOutAt = new Date().toISOString();
    save(db);
    return { visit: existingOpen, action: "checkout" };
  }

  const visit = {
    id: uid("visit"),
    clientId,
    clientName: client.fullName,
    checkInAt: new Date().toISOString(),
    checkOutAt: null,
  };
  db.visits.unshift(visit);
  save(db);
  return { visit, action: "checkin" };
}

// ---------- Statistika ----------

export function getTodayStats() {
  const db = load();
  const today = todayISO();
  const todaysVisits = db.visits.filter((v) => v.checkInAt.slice(0, 10) === today);
  const uniqueClientsToday = new Set(todaysVisits.map((v) => v.clientId)).size;
  const currentlyInGym = db.visits.filter((v) => !v.checkOutAt).length;

  const monthPrefix = today.slice(0, 7);
  const monthlyRevenue = db.clients.reduce((sum, c) => {
    if (c.subscriptionStart && c.subscriptionStart.slice(0, 7) === monthPrefix && c.paid) {
      const plan = db.plans.find((p) => p.id === c.planId);
      return sum + (plan ? plan.price : 0);
    }
    return sum;
  }, 0);

  return {
    todayVisitors: uniqueClientsToday,
    currentlyInGym,
    monthlyRevenue,
  };
}

export { todayISO, addDays, uid };
