# FaceVision Full — Website Computer Vision

## Isi fitur
1. Face detection dan face landmarks (MediaPipe Face Landmarker)
2. Ekspresi wajah melalui nilai face blendshapes (indikasi visual, bukan diagnosis)
3. Estimasi sederhana arah kepala dan keberadaan iris
4. Hand detection dan 21 landmark tangan (MediaPipe Hand Landmarker)
5. Body pose dan landmark tubuh (MediaPipe Pose Landmarker)
6. Object detection untuk kelas umum (MediaPipe Object Detector EfficientDet Lite0)
7. People count berbasis jumlah wajah yang terlihat pada frame (bukan pelacakan orang unik)
8. Screenshot hasil kamera dan overlay
9. Rekaman kamera format WebM
10. Dashboard, grafik sesi, dan riwayat lokal browser

## Persyaratan
- Python 3.9+
- Webcam
- Browser Chrome atau Edge terbaru
- Internet aktif untuk memuat MediaPipe, model AI, dan Chart.js dari CDN

## Cara menjalankan di Windows / VS Code
1. Ekstrak ZIP dan buka folder `FaceVision_Full` di VS Code.
2. Buka Terminal > New Terminal.
3. (Opsional) buat virtual environment:
   ```powershell
   py -m venv venv
   .\venv\Scripts\Activate.ps1
   ```
4. Install Flask:
   ```bash
   pip install -r requirements.txt
   ```
5. Jalankan server:
   ```bash
   python app.py
   ```
6. Buka browser: http://127.0.0.1:5000
7. Klik Mulai Kamera dan izinkan akses webcam.

## Catatan teknis dan batasan
- Flask hanya menyajikan halaman; inferensi model dilakukan di browser.
- Model MediaPipe dimuat dari CDN dan Google Storage saat aplikasi digunakan, sehingga koneksi internet diperlukan.
- Video tidak diunggah ke server oleh kode ini.
- Jika model gagal dimuat atau GPU tidak didukung, ubah `delegate:"GPU"` menjadi `delegate:"CPU"` pada `static/js/app.js`, lalu refresh.
- Browser hanya mengizinkan webcam di localhost atau HTTPS.
- Expression Analysis menampilkan skor blendshape (misalnya smile, brow, jaw), bukan kepastian emosi atau keadaan psikologis.
- Head pose merupakan estimasi kasar dari posisi landmark; eye gaze hanya indikator sederhana dan bukan eye-tracking terkalibrasi.
- People count di dashboard dihitung dari wajah yang terlihat, sehingga orang yang membelakangi kamera atau wajah tertutup bisa tidak terhitung. Tidak ada pengenalan identitas atau pelacakan unik lintas frame.
- Object detector menggunakan kelas objek yang tersedia pada model EfficientDet Lite0; hasil dapat berbeda tergantung pencahayaan, jarak, dan kualitas kamera.
- Beberapa model bisa membutuhkan waktu saat pertama kali dimuat. Jika ada model yang gagal, fitur terkait tidak akan menghasilkan deteksi.
- Perekaman menyimpan aliran kamera sebagai WebM. Screenshot menyimpan preview kamera dan overlay.
