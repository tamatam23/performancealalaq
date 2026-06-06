[README.md](https://github.com/user-attachments/files/28673928/README.md)
# Sistem Penerima Tamu Wisuda

Aplikasi web berbasis PWA untuk manajemen kehadiran tamu wisuda kelas 6 SD.

## Fitur Utama:
- Portal Login & Pemilihan Peran
- Portal Admin (Dashboard, Data Siswa, Scan QR, Riwayat Hadir)
- Portal Tamu (Pencarian nama, QR Code)

## Fitur Terbaru yang Ditambahkan:
- **Proteksi Admin:** Tambahan fitur password saat masuk ke portal admin.
- **Portal Tamu Real-time:** Pencarian tamu otomatis (tanpa tombol submit) jika tamu mengetikkan minimal 2 karakter, data diambil langsung dari database. Menampilkan hasil dalam bentuk tabel presisi (No, Nama Lengkap, Kelas, Pendamping).
- **Tampilan QR Code Standar & Download:** Menggunakan desain kode QR standar yang lebih familiar. Admin juga dapat mendownload QR Code beserta ID teksnya sebagai file gambar yang siap dibagikan ke tamu.
- **Upload dan Tampil Gambar Tiket:** Admin dapat mengunggah gambar tiket saat menambahkan atau mengedit data siswa. Gambar ini akan muncul secara otomatis sebagai pop-up ketika QR Code siswa berhasil di-scan oleh kamera di menu Scan QR. Tombol konfirmasi kehadiran tersedia di pop-up.
- **Integrasi Database & Sinkronisasi Real-time:** Data siswa dan file gambar kini tersimpan langsung pada Trickle Database dan otomatis tersinkronisasi antar perangkat tanpa delay.
- **Import/Export Data Excel:** Fitur untuk mendownload template dan upload file Excel (offline mode) pada menu Data Siswa.
- **Perbaikan Tabel Data Siswa:** Penambahan kolom "No", kolom "Gambar Tiket", penghapusan kolom "Status", serta fitur scrolling otomatis jika data lebih dari 5 baris.

## Aturan Pemeliharaan:
- Pastikan semua halaman mendukung tampilan Mobile-First.
- Setiap kali menambahkan fitur baru, perbarui file README ini.
- Semua ikon menggunakan Lucide.
- Pisahkan logika tiap halaman dalam file `.html` dan `.js` masing-masing.
