# NUSA-ART — Penjaga Warisan Seni Nusantara

Game edukasi **Tarik Tambang 2 Tim** interaktif untuk mata pelajaran **Seni Budaya SMP/MTs (Kelas 7, 8, & 9)** mencakup Seni Rupa, Seni Musik, Seni Tari, dan Seni Teater Nusantara.

## Cara Publikasi ke GitHub Pages

1. Push seluruh kode proyek ini ke repository GitHub Anda (branch `main` atau `master`).
2. Buka tab **Settings > Pages** di repository GitHub Anda.
3. Pada bagian **Build and deployment > Source**, pilih **GitHub Actions**.
4. Workflow `.github/workflows/deploy.yml` akan otomatis menjalankan `npm run build` dan menayangkan hasil build `dist/` ke URL GitHub Pages (`https://<username>.github.io/<nama-repo>/`).

## Menjalankan Secara Lokal (Full-Stack + Astra AI)

```bash
npm install
npm run dev
```

Untuk mengaktifkan **Mode Astra AI** secara penuh (chat mentor & generator soal), jalankan aplikasi dengan server Node.js (`npm run dev` atau `npm start`) dan atur `GEMINI_API_KEY` pada environment server.
