# HHRMA Hotel Bali
React (Vite) + Supabase. Jalankan: `npm i && npm run dev`. Tanpa `.env` app memakai data contoh.
Supabase: jalankan `supabase/schema.sql`, lalu isi `.env` (lihat `.env.example`).
Fuzzy engine: lihat `src/lib/ads.jsx` — ganti `policy` via `setAdPolicy(fn)`; sinyal dari `useAdSignals`, log dari tabel `ad_events`.
