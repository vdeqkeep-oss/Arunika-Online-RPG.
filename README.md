# Arunika Online RPG

Starter game browser 2D top-down dengan multiplayer WebSocket melalui Cloudflare Durable Objects.

## Fitur demo
- Gerak karakter dengan WASD / tombol panah
- Pemain lain terlihat dalam satu world
- Chat dunia
- Serang slime dengan Space saat berada dekat
- EXP dan level sementara selama sesi

## Deploy Cloudflare
1. Buat project Cloudflare baru (jangan gunakan database SosmedKu).
2. Buat database D1 bernama `arunika-rpg-db`.
3. Salin `database_id` dari dashboard ke `wrangler.toml`.
4. Jalankan migrasi: `npx wrangler d1 execute arunika-rpg-db --remote --file=migrations/0001_init.sql`
5. Jalankan `npm install`.
6. Tes lokal: `npm run dev`.
7. Deploy: `npm run deploy`.

## Catatan
Ini adalah prototipe multiplayer yang dapat dimainkan setelah deploy. Sistem akun aman, penyimpanan progres permanen, inventaris, quest lengkap, anti-cheat, dan moderasi chat belum dibuat. Jangan gunakan untuk game publik komersial sebelum fitur keamanan dan persistensi ditambahkan.
