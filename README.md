# FaceVision_Full — Website Computer Vision

**FaceVision – Face Detection System** merupakan aplikasi berbasis website yang digunakan untuk mendeteksi wajah manusia secara real-time melalui kamera laptop. Project ini dikembangkan menggunakan Python, Flask, JavaScript, HTML, CSS, dan teknologi MediaPipe.

## 1. Fitur Aplikasi

1. **Face Detection** – Mendeteksi wajah manusia secara real-time.
2. **Face Landmarks** – Mendeteksi titik-titik penting pada wajah.
3. **Expression Analysis** – Menampilkan analisis ekspresi wajah melalui nilai face blendshapes.
4. **Head Pose Estimation** – Estimasi sederhana arah kepala.
5. **Eye Landmark Detection** – Mendeteksi landmark mata dan keberadaan iris.
6. **Hand Detection** – Mendeteksi tangan dan 21 landmark pada tangan.
7. **Body Pose Detection** – Mendeteksi posisi dan landmark tubuh.
8. **Object Detection** – Mendeteksi objek menggunakan model MediaPipe EfficientDet Lite0.
9. **People Counting** – Menghitung jumlah wajah yang terlihat pada kamera.
10. **Screenshot** – Menyimpan hasil tangkapan kamera beserta overlay.
11. **Video Recording** – Merekam kamera dalam format WebM.
12. **Dashboard** – Menampilkan grafik sesi dan riwayat aktivitas lokal browser.

## 2. Teknologi yang Digunakan

- Python
- Flask
- HTML5
- CSS3
- JavaScript
- MediaPipe
- Chart.js
- Webcam / Kamera Laptop

## 3. Struktur Folder Project

```text
FaceVision_Full/
│
├── static/
│   ├── css/
│   │   └── style.css
│   │
│   └── js/
│       └── app.js
│
├── templates/
│   └── index.html
│
├── app.py
├── README.md
└── requirements.txt
```

## 4. Persyaratan Sistem

Sebelum menjalankan aplikasi, pastikan perangkat memiliki:

- Python versi 3.9 atau lebih baru.
- Webcam atau kamera laptop.
- Browser Google Chrome atau Microsoft Edge versi terbaru.
- Koneksi internet aktif untuk memuat MediaPipe, model AI, dan Chart.js dari CDN.

## 5. Cara Instalasi dan Menjalankan Project

### Langkah 1 – Download Project

Clone repository GitHub:

```bash
git clone https://github.com/SAHBUL123/FaceVision_Full.git
```

Masuk ke folder project:

```bash
cd FaceVision_Full
```

### Langkah 2 – Buka Project di VS Code

Buka folder `FaceVision_Full` menggunakan Visual Studio Code.

### Langkah 3 – Buat Virtual Environment (Opsional)

```bash
py -m venv venv
```

Aktifkan virtual environment:

```powershell
.\venv\Scripts\Activate.ps1
```

### Langkah 4 – Install Dependencies

```bash
pip install -r requirements.txt
```

### Langkah 5 – Jalankan Aplikasi

```bash
python app.py
```

### Langkah 6 – Buka Browser

Akses alamat berikut:

```text
http://127.0.0.1:5000
```

Klik tombol **Mulai Kamera** dan izinkan akses webcam pada browser.

## 6. Cara Menggunakan Aplikasi

1. Jalankan aplikasi menggunakan Flask.
2. Buka website melalui browser.
3. Izinkan akses kamera laptop.
4. Klik tombol Mulai Kamera.
5. Sistem akan melakukan deteksi wajah secara real-time.
6. Aktifkan fitur deteksi tambahan sesuai kebutuhan.
7. Gunakan fitur screenshot atau rekaman jika diperlukan.
8. Amati hasil deteksi melalui dashboard aplikasi.

## 7. Sumber Data dan Model

Project ini menggunakan teknologi MediaPipe untuk melakukan pemrosesan computer vision.

Komponen yang digunakan meliputi:

- MediaPipe Face Landmarker untuk deteksi wajah dan landmark wajah.
- MediaPipe Hand Landmarker untuk deteksi tangan.
- MediaPipe Pose Landmarker untuk estimasi pose tubuh.
- MediaPipe Object Detector EfficientDet Lite0 untuk deteksi objek.
- Face blendshapes untuk menampilkan indikator visual ekspresi wajah.

Model AI dimuat melalui CDN dan Google Storage saat aplikasi digunakan.

## 8. Pengujian Sistem

Pengujian dilakukan menggunakan kamera laptop dengan wajah pengguna sendiri sebagai objek pengujian.

Pengujian bertujuan untuk mengetahui apakah sistem dapat:

1. Mendeteksi wajah secara real-time.
2. Menampilkan titik landmark wajah.
3. Menampilkan indikator ekspresi wajah.
4. Mengestimasi arah kepala.
5. Mendeteksi tangan dan landmark tangan.
6. Mendeteksi pose tubuh.
7. Mendeteksi objek di sekitar kamera.
8. Menampilkan jumlah wajah yang terdeteksi.
9. Menyimpan screenshot dan rekaman kamera.

## 9. Catatan Teknis dan Batasan Sistem

- Flask berfungsi untuk menyajikan halaman website, sedangkan inferensi model dilakukan di browser.
- Model MediaPipe dimuat dari CDN dan Google Storage sehingga membutuhkan koneksi internet.
- Video kamera tidak diunggah ke server oleh kode aplikasi ini.
- Jika model gagal dimuat atau GPU tidak didukung, ubah konfigurasi `delegate: "GPU"` menjadi `delegate: "CPU"` pada file `static/js/app.js`, lalu refresh browser.
- Browser hanya mengizinkan akses webcam pada localhost atau HTTPS.
- Expression Analysis menampilkan skor blendshape, bukan kepastian emosi atau kondisi psikologis seseorang.
- Head pose merupakan estimasi sederhana berdasarkan posisi landmark.
- Eye gaze merupakan indikator sederhana dan bukan eye-tracking terkalibrasi.
- People Counting dihitung berdasarkan jumlah wajah yang terlihat pada frame, bukan jumlah individu unik.
- Object Detection menggunakan kelas objek yang tersedia pada model EfficientDet Lite0.
- Hasil deteksi dapat dipengaruhi pencahayaan, jarak objek, dan kualitas kamera.
- Screenshot menyimpan preview kamera dan overlay.
- Rekaman kamera disimpan dalam format WebM.

## 10. Pengembang

**Project Name:** FaceVision_Full  
**Application:** Face Detection System  
**Platform:** Website  
**Repository:** https://github.com/SAHBUL123/FaceVision_Full

---

*FaceVision_Full – Real-Time Face Detection System.*