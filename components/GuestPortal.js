function GuestPortal() {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [students, setStudents] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [errorMsg, setErrorMsg] = React.useState('');
  const [selectedStudent, setSelectedStudent] = React.useState(null);

  React.useEffect(() => {
    const fetchStudents = async () => {
      try {
        const response = await trickleListObjects('siswa', 100, false);
        if (response && response.items) {
          const mappedData = response.items.map(item => ({
            id: item.objectId,
            nama: item.objectData.NamaSiswa || '',
            grade: item.objectData.Grade || '',
            pendamping: item.objectData.Pendamping || 0,
            status: item.objectData.StatusHadir || 'Belum Hadir',
            qrId: item.objectData.QRID || ''
          }));
          setStudents(mappedData);
        }
      } catch (error) {
        if (String(error).includes('NoPermission')) {
          setErrorMsg('Akses data ditolak.');
        } else if (String(error).includes('Unexpected token')) {
          setErrorMsg('Terjadi gangguan pada server saat mengambil data. Silakan coba lagi nanti.');
        } else {
          setErrorMsg('Gagal memuat data. Periksa koneksi Anda.');
        }
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchStudents();
  }, []);

  const handleLogout = () => {
    window.location.href = 'index.html';
  };

  // Derive search results directly
  const searchResults = searchQuery.length >= 2 
    ? students.filter(s => s.nama.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col" data-name="guest-portal" data-file="components/GuestPortal.js">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--secondary-color)] rounded-full flex items-center justify-center text-[var(--primary-color)]">
              <div className="icon-graduation-cap text-xl"></div>
            </div>
            <div>
              <h1 className="font-bold text-gray-900 leading-tight">Wisuda Ke-VI</h1>
              <p className="text-xs text-gray-500">Portal Tamu Undangan</p>
            </div>
          </div>
          <button onClick={handleLogout} className="text-gray-500 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-gray-100">
            <div className="icon-log-out text-xl"></div>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto p-4 flex flex-col">
        {!selectedStudent ? (
          <div className="space-y-6 mt-4">
            <div className="text-center max-w-md mx-auto">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Cari Undangan Anda</h2>
              <p className="text-gray-500 text-sm">Masukkan minimal 2 huruf dari nama lengkap siswa untuk mengecek data dan menampilkan QR Code akses masuk ke area wisuda.</p>
            </div>

            <div className="relative max-w-md mx-auto">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <div className="icon-search text-gray-400 text-lg"></div>
              </div>
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Contoh: Ahmad Fauzi" 
                className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:border-transparent text-gray-800 text-lg transition-shadow"
              />
            </div>

            {/* Error Message */}
            {errorMsg && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 text-center text-sm max-w-md mx-auto">
                <div className="icon-triangle-alert inline-block mr-2"></div>
                {errorMsg}
              </div>
            )}

            {/* Search Results Table */}
            {searchQuery.length >= 2 && !isLoading && (
              <div className="card animate-[fadeIn_0.3s_ease-out] overflow-hidden mt-6">
                {searchResults.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-gray-50 text-gray-500 border-b border-gray-200">
                          <th className="p-4 font-medium w-16 text-center">No</th>
                          <th className="p-4 font-medium">Nama Lengkap</th>
                          <th className="p-4 font-medium text-center">Kelas</th>
                          <th className="p-4 font-medium text-center">Pendamping</th>
                        </tr>
                      </thead>
                      <tbody>
                        {searchResults.map((student, idx) => (
                          <tr 
                            key={student.id} 
                            onClick={() => setSelectedStudent(student)}
                            className="hover:bg-teal-50 border-b border-gray-100 last:border-0 transition-colors cursor-pointer group"
                            title="Klik untuk melihat QR Code"
                          >
                            <td className="p-4 text-center text-gray-500">{idx + 1}</td>
                            <td className="p-4 font-medium text-gray-900 group-hover:text-[var(--primary-color)]">
                              {student.nama}
                            </td>
                            <td className="p-4 text-center text-gray-600">{student.grade}</td>
                            <td className="p-4 text-center text-gray-600">{student.pendamping}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center p-8">
                    <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <div className="icon-user-x text-2xl text-gray-400"></div>
                    </div>
                    <h3 className="font-semibold text-gray-800 mb-1">Nama Tidak Ditemukan</h3>
                    <p className="text-sm text-gray-500">Pastikan ejaan nama siswa sudah benar, atau hubungi panitia jika mengalami kendala.</p>
                  </div>
                )}
              </div>
            )}

            {isLoading && searchQuery.length >= 2 && (
              <div className="text-center p-8">
                <div className="icon-loader animate-spin text-3xl text-[var(--primary-color)] mx-auto"></div>
                <p className="text-gray-500 mt-2 text-sm">Mencari data...</p>
              </div>
            )}
          </div>
        ) : (
          /* Student Detail & QR Code */
          <div className="mt-4 animate-[fadeIn_0.3s_ease-out] max-w-md mx-auto w-full">
            <button 
              onClick={() => setSelectedStudent(null)}
              className="flex items-center gap-2 text-gray-500 hover:text-[var(--primary-color)] transition-colors mb-6 font-medium"
            >
              <div className="icon-arrow-left text-lg"></div>
              Kembali
            </button>

            <div className="card border-0 shadow-lg overflow-hidden relative">
              <div className="h-32 bg-[var(--primary-color)] relative">
                <div className="absolute inset-0 bg-black opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
              </div>
              
              <div className="px-6 pb-8 pt-0 relative flex flex-col items-center text-center">
                <div className="w-24 h-24 bg-white p-2 rounded-full shadow-md -mt-12 mb-4">
                  <div className="w-full h-full bg-[var(--secondary-color)] rounded-full flex items-center justify-center text-[var(--primary-color)]">
                    <div className="icon-user text-4xl"></div>
                  </div>
                </div>
                
                <h2 className="text-2xl font-bold text-gray-900 mb-1">{selectedStudent.nama}</h2>
                <div className="flex items-center justify-center gap-4 text-sm text-gray-600 mb-6 w-full">
                  <span className="flex items-center gap-1"><div className="icon-school text-gray-400"></div> Kelas {selectedStudent.grade}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                  <span className="flex items-center gap-1"><div className="icon-users text-gray-400"></div> {selectedStudent.pendamping} Pendamping</span>
                </div>

                <div className="w-full border-t border-dashed border-gray-300 my-4 relative">
                  <div className="absolute -left-8 -top-3 w-6 h-6 bg-gray-50 rounded-full"></div>
                  <div className="absolute -right-8 -top-3 w-6 h-6 bg-gray-50 rounded-full"></div>
                </div>

                <p className="text-gray-500 text-sm mb-4">Tunjukkan QR Code ini kepada panitia penerima tamu di pintu masuk</p>
                
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col items-center justify-center">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${selectedStudent.qrId}&bgcolor=ffffff&color=0d9488`} 
                    alt="QR Code" 
                    className="w-48 h-48 object-contain"
                  />
                  <p className="text-xs text-center text-gray-400 mt-3 font-mono tracking-widest">{selectedStudent.qrId}</p>
                </div>

                <div className={`px-4 py-2 rounded-full text-sm font-medium ${
                  selectedStudent.status === 'Hadir' 
                    ? 'bg-green-100 text-green-700 border border-green-200' 
                    : 'bg-orange-50 text-orange-600 border border-orange-100'
                }`}>
                  <div className="flex items-center gap-2">
                    <div className={selectedStudent.status === 'Hadir' ? 'icon-circle-check' : 'icon-clock'}></div>
                    Status: {selectedStudent.status}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      
      <footer className="py-6 text-center text-gray-400 text-sm mt-auto">
        &copy; {new Date().getFullYear()} SD Al Alaq. All rights reserved.
      </footer>
    </div>
  );
}