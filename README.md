# Live Bola — GitHub + Netlify + Firestore

Aplikasi Next.js untuk booking live bola sepak. Customer tidak perlu login. Admin menggunakan Google Sign-In Firebase, dan backend mengesahkan ID token serta email admin. Database diakses melalui Firebase Admin SDK sahaja.

## Setup Firebase
1. Cipta/pilih Firebase project dan tambah Web App. Salin konfigurasi web ke empat NEXT_PUBLIC_FIREBASE_* dalam .env.example.
2. Cipta Cloud Firestore database (default) dalam production mode.
3. Aktifkan Authentication > Sign-in method > Google.
4. Tambah domain Netlify anda dalam Authentication > Settings > Authorized domains. Tambah localhost untuk ujian tempatan.
5. Terbitkan firestore.rules pada database. Semua akses browser terus ditolak; backend menggunakan service account.
6. Project Settings > Service accounts: dapatkan service account secara selamat. Masukkan project_id, client_email dan private_key ke environment server. Jangan commit JSON private key.

## Setup Netlify
1. Upload kandungan folder ini ke root repo GitHub.
2. Netlify > Add new project > Import an existing project > GitHub > pilih repo.
3. Build command: npm run build. Publish directory: .next. Node: 22. netlify.toml sudah disediakan.
4. Isi semua variable dalam .env.example menggunakan Netlify Environment variables sebelum build. NEXT_PUBLIC_* diperlukan semasa build; FIREBASE_* dan ADMIN_EMAILS diperlukan pada runtime Functions. Simpan private key sebagai secret, termasuk BEGIN/END PRIVATE KEY. Escape literal \\n juga disokong.
5. ADMIN_EMAILS=zarrulhelmy96@gmail.com. Tambah manager dengan koma jika diperlukan.
6. Deploy semula selepas mengubah environment. Login menggunakan Google account yang emailnya disenaraikan dan telah disahkan.

Netlify mengesan Next.js dan memasang adapter secara automatik: https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/
Firebase token verification: https://firebase.google.com/docs/auth/admin/verify-id-tokens

## Tempatan
Salin .env.example kepada .env.local, isi konfigurasi, kemudian npm ci dan npm run dev. npm run build untuk build production.

## Aliran dan keselamatan
- Booking baharu pending; kalendar awam hanya menerima medan perlawanan confirmed.
- Confirm/cancel memerlukan verified Firebase token dan email allowlist pada server.
- slotLocks dikemas kini dalam transaksi Firestore bersama booking; satu kru untuk semua padang.
- Audit mencatat perubahan status. Rate limit setiap nombor telefon adalah 60 saat (bukan perlindungan bot menyeluruh).
- Firestore rules sengaja menolak semua direct client access. Jangan tukar kepada allow read, write: if true.

## Batas versi ini
WhatsApp/email automatik belum disambungkan. Butang WhatsApp manual tersedia; tiada mesej dihantar secara automatik. Pengurusan manager melalui ADMIN_EMAILS, bukan UI. Ujian end-to-end Firestore sebenar memerlukan konfigurasi Firebase pengguna.
