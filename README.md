# PULSE — Fitnes Klub CRM (Frontend)

Fitnes zallari uchun mijozlar va obunalarni boshqarish tizimining **frontend** qismi.
React + Vite + Tailwind CSS asosida qurilgan. Backend yo'q — barcha ma'lumotlar brauzerning
`localStorage`'ida saqlanadi (real loyihada bu qism API chaqiruvlariga almashtiriladi).

## Texnologiyalar

- React 19 + Vite
- React Router v7
- Tailwind CSS v3
- localStorage asosidagi mock "backend" (`src/data/db.js`)

## O'rnatish va ishga tushirish

```bash
npm install
npm run dev
```

Brauzerda `http://localhost:5173` ochiladi.

Production build uchun:

```bash
npm run build
npm run preview
```

## Demo hisoblar

Login sahifasida tayyor demo tugmalari bor, yoki qo'lda kiriting:

| Rol         | Telefon          | Parol           |
|-------------|------------------|------------------|
| SuperAdmin  | +998901112233    | admin123         |
| Reception   | +998907778899    | reception123     |

## Loyiha tuzilmasi

```
src/
  components/        # Qayta ishlatiluvchi UI qismlari (modal, badge, route guard)
  context/            # AuthContext — sessiya boshqaruvi
  data/db.js          # Mock "backend": mijozlar, tariflar, tashriflar (localStorage)
  layouts/AppLayout.jsx  # Sidebar + asosiy joylashuv
  pages/              # Har bir sahifa (Login, Check-in, Clients, Dashboard, Plans, Visits)
  utils/              # Formatlash va status-rang yordamchilari
```

## Sahifalar

### Reception (Administrator)
- **Check-in** (`/checkin`) — markaziy qidiruv qatori (avtofokus, QR-skaner bilan ishlash uchun
  qulay), katta natija oynasi: yashil = ruxsat berildi, qizil = ruxsat yo'q.
- **Mijozlar** (`/clients`) — jadval, qidiruv, filtrlar, rangli qator indikatorlari
  (yashil/sariq/qizil), mijoz qo'shish va obuna sotish formasi (rasm yuklash bilan).

### SuperAdmin
- **Dashboard** (`/dashboard`) — bugungi tashriflar, hozir zaldagilar soni, joriy oy tushumi,
  obunalar holati bo'yicha statistika.
- **Tariflar** (`/plans`) — obuna paketlarini qo'shish/o'chirish.
- **Tashriflar tarixi** (`/visits`) — kirish/chiqish vaqtlari arxivi, sana va ism bo'yicha filtr.

## Ma'lumotlarni tozalash

Brauzer konsolida:

```js
localStorage.removeItem("pulse_crm_db_v1");
sessionStorage.removeItem("pulse_crm_session_v1");
```

keyin sahifani yangilang — barcha ma'lumotlar boshlang'ich (seed) holatga qaytadi.

## Keyingi qadam: backendga ulash

Hozir barcha ma'lumotlar `src/data/db.js` faylida localStorage orqali simulyatsiya qilingan.
Buni real backendga ulash uchun shu fayldagi funksiyalarni (masalan `getClients`, `addClient`,
`checkIn`, `login` va h.k.) mos API chaqiruvlariga (`fetch`/`axios`) almashtirish kifoya —
componentlar va sahifalar o'zgarishsiz qoladi, chunki ular faqat shu funksiyalarni chaqiradi.
