# Login ID + password (Google kekal)

1. Upload fail kemas kini ke root GitHub, kekalkan folder app, components dan lib. Tunggu Netlify deploy.
2. Firebase projek rtmedia-9bcfd > Authentication > Sign-in method > Email/Password: aktifkan Email/Password dan simpan. Google kekal aktif. Tidak perlu aktifkan email link.
3. Netlify > Environment variables: tambah ADMIN_LOGIN_IDS dengan nilai rtmedia2026=zarrulhelmy96@gmail.com. Pilih scope Functions (atau All scopes) dan Production. Pastikan ADMIN_EMAILS masih mengandungi zarrulhelmy96@gmail.com. Deploy semula.
4. Website > Log masuk admin > Tetapkan / lupa password. Masukkan zarrulhelmy96@gmail.com. Buka pautan dalam email Firebase dan tetapkan password sendiri. Gunakan akaun Firebase yang sama seperti login Google; jangan cipta akaun pendua. Jika email belum diterima, semak spam dan pastikan Email/Password aktif.
5. Login menggunakan ID rtmedia2026 dan password yang baru ditetapkan. Login Google masih boleh digunakan.

ID ini bukan password. Jangan masukkan password dalam environment variables, GitHub atau chat. Password hanya dihantar melalui HTTPS kepada endpoint login dan Firebase, tidak disimpan dalam Firestore atau log aplikasi.

## Manager tambahan
Setiap manager perlu akaun Firebase dengan email disahkan (boleh login Google dahulu), email dalam ADMIN_EMAILS dan password ditetapkan melalui pautan reset. Tambah padanan ID dalam ADMIN_LOGIN_IDS, dipisahkan koma, contohnya rtmedia2026=zarrulhelmy96@gmail.com,manager1=manager@example.com. Buang email daripada ADMIN_EMAILS untuk membatalkan akses panel; pemetaan ID sahaja tidak memberi akses.

## Jika gagal
- ID/password salah, email belum disahkan atau email tiada dalam ADMIN_EMAILS: login ditolak.
- Had 10 cubaan bagi akaun dan 30 bagi alamat IP setiap 15 minit. Google boleh digunakan semasa had ini aktif. Counter disimpan dalam koleksi loginAttempts yang hanya diakses server; tidak perlu membuka Firestore rules.
- API key web perlu membenarkan API Firebase Authentication. Jika key browser dihadkan kepada HTTP referrers, gunakan key khusus server bagi projek Firebase yang sama melalui FIREBASE_WEB_API_KEY (Functions), dengan sekatan API yang sesuai. Jangan buang sekatan key browser semata-mata untuk login ini.
- Build dan ujian automatik boleh berjalan tanpa kredential sebenar. Pengesahan login production memerlukan langkah setup di atas.

Rujukan Firebase: https://firebase.google.com/docs/auth/admin/create-custom-tokens
REST password authentication: https://firebase.google.com/docs/reference/rest/auth#section-sign-in-email-password
