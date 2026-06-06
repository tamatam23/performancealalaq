function AdminScanQR({ students, setStudents, refreshData }) {
  const [scanResult, setScanResult] = React.useState(null);
  const [manualInput, setManualInput] = React.useState('');
  const [isScanning, setIsScanning] = React.useState(false);
  const [showTicketModal, setShowTicketModal] = React.useState(false);
  const [imgError, setImgError] = React.useState(false);

  React.useEffect(() => {
    if (isScanning) {
      try {
        const html5QrcodeScanner = new Html5QrcodeScanner(
          "qr-reader",
          { fps: 10, qrbox: { width: 250, height: 250 } },
          /* verbose= */ false
        );
        html5QrcodeScanner.render(onScanSuccess, onScanFailure);

        return () => {
          html5QrcodeScanner.clear().catch(error => {
            console.error("Failed to clear html5QrcodeScanner. ", error);
          });
        };
      } catch (error) {
        console.error("QR Scanner initialization error:", error);
      }
    }
  }, [isScanning]);

  const handleProcessScan = (decodedText) => {
    const student = students.find(s => s.qrId === decodedText);
    if (student) {
      setScanResult({ success: true, data: student });
      // Automatically show ticket modal if the user has a ticket image
      if (student.ticketImage) {
        setImgError(false);
        setShowTicketModal(true);
      }
    } else {
      setScanResult({ success: false, message: 'QR Code tidak dikenali atau tidak valid.' });
    }
    setIsScanning(false);
  };

  const onScanSuccess = (decodedText, decodedResult) => {
    handleProcessScan(decodedText);
  };

  const onScanFailure = (error) => {
    // handle scan failure, usually better to ignore and keep scanning
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualInput.trim()) {
      handleProcessScan(manualInput.trim());
    }
  };

  const handleConfirmAttendance = async () => {
    try {
      await trickleUpdateObject('siswa', scanResult.data.id, { StatusHadir: 'Hadir' });
      
      if (refreshData) {
        await refreshData();
      } else {
        const now = new Date();
        const timeString = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
        setStudents(students.map(s => 
          s.id === scanResult.data.id ? { ...s, status: 'Hadir', waktuHadir: timeString } : s
        ));
      }

      alert(`Kehadiran ${scanResult.data.nama} berhasil dikonfirmasi!`);
      
      // Close modal and reset to scanning mode
      setShowTicketModal(false);
      setScanResult(null);
      setManualInput('');
      setIsScanning(true);
    } catch (error) {
      if (String(error).includes('NoPermission')) {
        alert("Akses ditolak (NoPermission). Anda tidak memiliki izin untuk mengonfirmasi kehadiran.");
      } else {
        alert("Gagal mengonfirmasi kehadiran. Periksa koneksi internet Anda lalu coba lagi.");
      }
    }
  };

  return (
    <div className="space-y-6" data-name="admin-scan-qr" data-file="components/AdminScanQR.js">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Scan QR Code</h1>
        <p className="text-gray-500">Pindai QR Code tamu undangan untuk memverifikasi kehadiran dan menampilkan tiket.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scanner Section */}
        <div className="card p-6 flex flex-col items-center">
          {!scanResult ? (
            <div className="w-full">
              {isScanning ? (
                <div className="space-y-4">
                  <div id="qr-reader" className="w-full overflow-hidden rounded-lg border-2 border-dashed border-gray-300"></div>
                  <button 
                    onClick={() => setIsScanning(false)}
                    className="btn btn-outline w-full text-red-500 border-red-500 hover:bg-red-50"
                  >
                    Batal Scan
                  </button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-24 h-24 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <div className="icon-scan text-4xl text-[var(--primary-color)]"></div>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Siap Memindai</h3>
                  <p className="text-gray-500 text-sm mb-6">Arahkan kamera ke QR Code tamu untuk memverifikasi data.</p>
                  <button 
                    onClick={() => setIsScanning(true)}
                    className="btn btn-primary w-full max-w-xs mx-auto"
                  >
                    Mulai Scan Kamera
                  </button>
                </div>
              )}

              <div className="relative py-6 flex items-center">
                <div className="flex-grow border-t border-gray-200"></div>
                <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">atau input manual</span>
                <div className="flex-grow border-t border-gray-200"></div>
              </div>

              <form onSubmit={handleManualSubmit} className="flex gap-2">
                <input 
                  type="text" 
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  placeholder="Masukkan ID QR (mis. QR-001)" 
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)]"
                />
                <button type="submit" className="btn btn-primary" disabled={!manualInput.trim()}>
                  Cek
                </button>
              </form>
            </div>
          ) : (
            <div className="w-full text-center py-4 animate-[fadeIn_0.3s_ease-out]">
              {scanResult.success ? (
                <div className="space-y-4">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600 mb-4">
                    <div className="icon-circle-check text-4xl"></div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Scan Berhasil</h3>
                  <p className="text-gray-600">Tiket tamu valid.</p>
                  
                  {!scanResult.data.ticketImage && (
                    <div className="p-4 bg-yellow-50 text-yellow-800 rounded-lg text-sm border border-yellow-100 text-left">
                      <strong>Tamu ini belum memiliki gambar tiket.</strong><br/>
                      Silakan ke menu "Data Siswa", edit data siswa ini, dan unggah gambar tiket terlebih dahulu sebelum melakukan scan.
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <button onClick={() => { setScanResult(null); setIsScanning(true); }} className="btn btn-outline flex-1">Lanjut Scan</button>
                    {scanResult.data.status !== 'Hadir' && (
                      <button onClick={handleConfirmAttendance} className="btn btn-primary flex-1">Konfirmasi Hadir</button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4 py-6">
                  <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto text-red-600 mb-4">
                    <div className="icon-circle-x text-4xl"></div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">Scan Gagal</h3>
                  <p className="text-gray-600">{scanResult.message}</p>
                  <button onClick={() => { setScanResult(null); setIsScanning(true); }} className="btn btn-primary w-full mt-4">
                    Coba Lagi
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* History / Info Section */}
        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold text-gray-800 mb-4">Informasi Scan</h3>
            <ul className="space-y-3 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <div className="icon-info text-[var(--primary-color)] mt-0.5"></div>
                Pastikan pencahayaan cukup saat memindai QR code.
              </li>
              <li className="flex items-start gap-2">
                <div className="icon-info text-[var(--primary-color)] mt-0.5"></div>
                Posisikan QR code tepat di dalam kotak pemindai kamera.
              </li>
              <li className="flex items-start gap-2">
                <div className="icon-info text-[var(--primary-color)] mt-0.5"></div>
                Jika tamu memiliki gambar tiket di datanya, popup tiket akan muncul otomatis saat QR Code berhasil dipindai.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Full Screen Ticket Image Popup Modal */}
      {showTicketModal && scanResult?.data?.ticketImage && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black bg-opacity-95 animate-[fadeIn_0.2s_ease-out]">
          
          <div className="w-full h-full flex items-center justify-center p-4 pb-48">
            {imgError ? (
              <div className="flex flex-col items-center justify-center text-gray-400">
                <div className="icon-image-off text-6xl mb-4"></div>
                <p className="text-lg font-medium text-white">Gambar tiket gagal dimuat</p>
              </div>
            ) : (
              <img 
                src={scanResult.data.ticketImage} 
                alt="Gambar Tiket" 
                className="max-w-full max-h-full object-contain rounded-lg"
                onError={() => setImgError(true)}
              />
            )}
          </div>
          
          <div className="absolute bottom-6 w-full max-w-md px-6 flex flex-col gap-3">
            <div className="bg-black bg-opacity-50 text-white px-6 py-2 rounded-full text-sm font-medium text-center mb-2 mx-auto">
              Tiket: {scanResult.data.nama}
            </div>
            
            {scanResult.data.status !== 'Hadir' ? (
              <button 
                onClick={handleConfirmAttendance}
                className="w-full bg-[var(--primary-color)] text-white font-medium py-3.5 rounded-xl hover:bg-[var(--accent-color)] flex items-center justify-center gap-2 shadow-lg"
              >
                <div className="icon-circle-check text-xl"></div>
                Konfirmasi Kehadiran
              </button>
            ) : (
              <div className="w-full bg-green-600 text-white font-medium py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-lg">
                <div className="icon-check text-xl"></div>
                Tamu Sudah Dikonfirmasi
              </div>
            )}
            
            <button 
              onClick={() => { setShowTicketModal(false); setScanResult(null); setIsScanning(true); }}
              className="w-full bg-gray-800 text-white font-medium py-3.5 rounded-xl hover:bg-gray-700 flex items-center justify-center gap-2"
            >
              Batal & Lanjut Scan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}