<p align="center">
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind" />
  <img src="https://img.shields.io/badge/Vite-5.0-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
</p>

<h1 align="center">📊 Decision Dashboard</h1>

<p align="center">
  <strong>Dashboard analitik internal yang powerful untuk menganalisis retention, revenue, dan targeting pelanggan.</strong>
</p>

<p align="center">
  <a href="#-fitur-utama">Fitur</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-instalasi">Instalasi</a> •
  <a href="#-penggunaan">Penggunaan</a> •
  <a href="#-keamanan">Keamanan</a>
</p>

---

## ✨ Fitur Utama

<table>
  <tr>
    <td align="center">🔐</td>
    <td><strong>Passcode Gate</strong></td>
    <td>Keamanan sederhana tanpa backend - data Anda tetap aman</td>
  </tr>
  <tr>
    <td align="center">📤</td>
    <td><strong>Upload Data CSV</strong></td>
    <td>Import data users, events, dan rekomendasi dengan mudah</td>
  </tr>
  <tr>
    <td align="center">📈</td>
    <td><strong>Overview Dashboard</strong></td>
    <td>KPI utama dan tren dalam satu tampilan</td>
  </tr>
  <tr>
    <td align="center">🔄</td>
    <td><strong>Cohort Retention</strong></td>
    <td>Analisis retention matrix dengan visualisasi heatmap</td>
  </tr>
  <tr>
    <td align="center">🎯</td>
    <td><strong>Segmentasi</strong></td>
    <td>Breakdown metrik per segment pelanggan</td>
  </tr>
  <tr>
    <td align="center">💡</td>
    <td><strong>Rekomendasi</strong></td>
    <td>Kelola targeting recommendations dengan smart filtering</td>
  </tr>
  <tr>
    <td align="center">💰</td>
    <td><strong>Budget Simulator</strong></td>
    <td>Optimasi alokasi budget dengan simulasi real-time</td>
  </tr>
  <tr>
    <td align="center">📱</td>
    <td><strong>Responsive Design</strong></td>
    <td>Tampilan optimal di desktop, tablet, dan mobile</td>
  </tr>
</table>

---

## 🛠️ Tech Stack

<p align="center">
  <img src="https://skillicons.dev/icons?i=react,typescript,vite,tailwind" alt="Tech Stack Icons" />
</p>

| Layer | Teknologi | Deskripsi |
|:-----:|-----------|-----------|
| ⚛️ | **React 18** | Component-based UI dengan hooks modern |
| 📘 | **TypeScript** | Type-safe development untuk kode yang lebih robust |
| ⚡ | **Vite** | Lightning-fast builds & hot module replacement |
| 🎨 | **Tailwind CSS** | Utility-first styling untuk desain yang konsisten |
| 🎭 | **Framer Motion** | Animasi smooth untuk UX yang lebih baik |
| 📊 | **Recharts** | Visualisasi data dengan chart yang interaktif |
| 💾 | **IndexedDB** | Penyimpanan lokal untuk data persistence |

---

## 🚀 Instalasi

```bash
# 1. Clone repository
git clone https://github.com/username/decision-dashboard.git

# 2. Masuk ke direktori
cd decision-dashboard

# 3. Install dependencies
npm install

# 4. Jalankan development server
npm run dev
```

---

## 📖 Penggunaan

<table>
  <tr>
    <td align="center" width="80">
      <img src="https://img.shields.io/badge/1-4CAF50?style=for-the-badge" alt="Step 1" />
    </td>
    <td>
      <strong>🔓 Setup Passcode</strong><br/>
      <sub>Buat passcode untuk keamanan data dashboard kamu</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="https://img.shields.io/badge/2-2196F3?style=for-the-badge" alt="Step 2" />
    </td>
    <td>
      <strong>📤 Upload Data</strong><br/>
      <sub>Import file CSV atau gunakan "Data Contoh" untuk demo</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="https://img.shields.io/badge/3-9C27B0?style=for-the-badge" alt="Step 3" />
    </td>
    <td>
      <strong>📊 Eksplorasi Dashboard</strong><br/>
      <sub>Jelajahi semua fitur analitik dan insight yang tersedia</sub>
    </td>
  </tr>
</table>

### 📋 Format CSV

| File | Kolom yang Diperlukan |
|------|----------------------|
| `users.csv` | `user_id`, `signup_date`, `segment`, `total_revenue` |
| `events.csv` | `user_id`, `event_date`, `event_type` |
| `recommendations.csv` | `user_id`, `recommendation_type`, `priority` |

---

## 🔒 Keamanan

<table>
  <tr>
    <td align="center" width="60">✅</td>
    <td><strong>100% Client-Side</strong> — Semua data disimpan lokal di browser</td>
  </tr>
  <tr>
    <td align="center">✅</td>
    <td><strong>Zero Server</strong> — Data tidak pernah dikirim ke server manapun</td>
  </tr>
  <tr>
    <td align="center">✅</td>
    <td><strong>Passcode Protected</strong> — Akses dilindungi dengan enkripsi bcrypt</td>
  </tr>
  <tr>
    <td align="center">✅</td>
    <td><strong>IndexedDB Storage</strong> — Data tersimpan aman & persistent di browser</td>
  </tr>
</table>

---

## 📁 Struktur Proyek

```
src/
├── 📂 components/
│   ├── common/        # Komponen reusable
│   ├── layout/        # Layout components
│   ├── ui/            # UI primitives (shadcn)
│   └── onboarding/    # Onboarding flow
├── 📂 contexts/       # React contexts
├── 📂 hooks/          # Custom hooks
├── 📂 lib/            # Utilities & helpers
└── 📂 pages/          # Page components
```

---

## 🚢 Deployment

```bash
# Build untuk production
npm run build

# Preview build
npm run preview
```

> ✅ Siap deploy ke **Vercel**, **Netlify**, atau platform hosting statis lainnya.

---

## ⚠️ Catatan

> Dashboard ini dioptimalkan untuk dataset **< 10.000 baris**. Untuk dataset yang lebih besar, pertimbangkan solusi backend.

---

## 📄 Lisensi

MIT License — Silakan gunakan dan modifikasi sesuai kebutuhan.

---

<p align="center">
  <img src="https://img.shields.io/badge/Status-Active-success?style=flat-square" alt="Status" />
  <img src="https://img.shields.io/badge/PRs-Welcome-brightgreen?style=flat-square" alt="PRs Welcome" />
  <img src="https://img.shields.io/badge/Made_in-Indonesia-red?style=flat-square" alt="Made in Indonesia" />
</p>
