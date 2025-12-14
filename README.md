# ProfitKu AI

Aplikasi "Business Suite" berbasis web untuk UMKM Kuliner dengan integrasi Google Gemini AI.

## Fitur Utama
*   **HPP Calculator**: Hitung modal Trading & Manufacturing.
*   **Smart Pricing**: Analisis harga jual dengan AI.
*   **BEP Analysis**: Hitung titik impas.
*   **Food Chef**: Ide bisnis kuliner viral.
*   **Menu Magic**: Generate & Edit foto makanan (Fitur Pro).
*   **Google Sign-In**: Login aman tanpa password.

## Cara Menggunakan (Development)
Saat ini aplikasi berjalan di mode development.

## Panduan Deployment ke Domain Sendiri (Hosting)

Karena aplikasi ini sudah menggunakan **Google Sign-In** (tanpa Backend PHP/MySQL sendiri), Anda bisa menghostingnya dengan mudah di hosting manapun (cPanel, Vercel, Netlify, dll).

### 1. Build Aplikasi
Aplikasi React harus di-"build" menjadi file statis (HTML/CSS/JS) sebelum diupload ke hosting.
Jalankan perintah berikut di terminal komputer Anda:
```bash
npm install
npm run build
```
Folder hasil build (biasanya bernama `dist` atau `build`) adalah yang harus Anda upload ke `public_html` di hosting Anda.

### 2. Konfigurasi Google Cloud
Agar Login berfungsi di domain Anda (`profitkuai.site`):
1.  Buka [Google Cloud Console](https://console.cloud.google.com/).
2.  Masuk ke **APIs & Services** > **Credentials**.
3.  Edit **OAuth 2.0 Client ID** yang Anda gunakan.
4.  Pada bagian **Authorized JavaScript origins**, tambahkan domain Anda:
    *   `https://www.profitkuai.site`
    *   `https://profitkuai.site`
5.  Simpan.

### 3. Update Client ID
File `App.tsx` sudah dikonfigurasi dengan Client ID: `939880986434-gmkg0duq4dikn1bd388rvetavaneserg.apps.googleusercontent.com`

### 4. API Key (Penting!)
Pastikan environment variable `API_KEY` (Gemini AI) sudah diatur di hosting atau saat proses build agar fitur AI berfungsi.