JARVIS MOBILE PWA — PANDUAN INSTALASI

Isi:
- Dashboard Iron Man-style cyan HUD
- Antarmuka mikrofon dan pengenalan suara browser
- Ucapan balasan Text-to-Speech Bahasa Indonesia
- Perintah lokal: waktu, tanggal, YouTube, Google, status
- PWA manifest dan service worker untuk instalasi/offline shell

PENTING:
1. Pengenalan suara memerlukan browser yang mendukung Web Speech API. Chrome Android biasanya mendukungnya, tetapi ketersediaan dapat berbeda menurut perangkat/versi.
2. Akses mikrofon memerlukan HTTPS atau localhost. Membuka index.html langsung dari file manager (file://) tidak cukup untuk mikrofon/PWA.
3. Frasa "Hey JARVIS" saat ini diperiksa setelah browser mengembalikan hasil ucapan; ini bukan mesin wake-word always-on khusus. Browser dapat menghentikan sesi pengenalan suara dan layar harus tetap aktif.
4. AI generatif belum terhubung. Jangan menaruh API key rahasia di JavaScript sisi klien. Untuk percakapan AI sungguhan diperlukan backend aman.
5. Kontrol Android terbatas pada kemampuan browser dan izin yang diberikan pengguna.

Publikasi termudah:
- Unggah isi folder ini ke repositori GitHub.
- Aktifkan Settings > Pages > Deploy from a branch > main / root.
- Buka URL HTTPS GitHub Pages di Chrome Android.
- Menu Chrome (⋮) > Add to Home screen / Install app.
- Izinkan mikrofon ketika menekan Aktifkan Mikrofon.

Tes awal:
Ucapkan "Hey JARVIS jam berapa" atau gunakan tombol QUICK COMMANDS.
