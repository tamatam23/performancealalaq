function AdminStudents({ students, setStudents, triggerAddModal, setTriggerAddModal }) {
  const [loading, setLoading] = React.useState(false);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [modalMode, setModalMode] = React.useState('add'); // 'add' or 'edit'
  const [editId, setEditId] = React.useState(null);
  
  // QR Modal State
  const [qrModal, setQrModal] = React.useState({ isOpen: false, student: null });
  
  const [searchQuery, setSearchQuery] = React.useState('');
  const [filterClass, setFilterClass] = React.useState('');
  const [formData, setFormData] = React.useState({
    nama: '',
    grade: '6A',
    pendamping: 0,
    ticketImage: null
  });

  const fileInputRef = React.useRef(null);
  const imageInputRef = React.useRef(null);

  React.useEffect(() => {
    if (triggerAddModal) {
      setModalMode('add');
      setFormData({ nama: '', grade: '6A', pendamping: 0, ticketImage: null });
      setIsModalOpen(true);
      setTriggerAddModal(false);
    }
  }, [triggerAddModal, setTriggerAddModal]);

  const handleOpenAddModal = () => {
    setModalMode('add');
    setFormData({ nama: '', grade: '6A', pendamping: 0, ticketImage: null });
    setIsModalOpen(true);
  };

  const handleEditClick = (student) => {
    setModalMode('edit');
    setEditId(student.id);
    setFormData({ nama: student.nama, grade: student.grade, pendamping: student.pendamping, ticketImage: student.ticketImage || null });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Yakin ingin menghapus data siswa ini? Tindakan ini tidak dapat dibatalkan.")) {
      try {
        await trickleDeleteObject('siswa', id);
        setStudents(students.filter(s => s.id !== id));
      } catch (error) {
        if (String(error).includes('NoPermission')) {
          alert("Akses ditolak (NoPermission). Anda tidak memiliki izin untuk menghapus data.");
        } else {
          alert("Gagal menghapus data siswa. Periksa koneksi internet Anda.");
        }
      }
    }
  };

  const handleShowQR = (student) => {
    setQrModal({ isOpen: true, student });
  };

  const handleDownloadQR = () => {
    if (!qrModal.student) return;
    
    const targetUrl = encodeURIComponent(`https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${qrModal.student.qrId}&bgcolor=ffffff&color=0d9488`);
    const qrUrl = `https://proxy-api.trickle-app.host/?url=${targetUrl}`;
    
    const img = new Image();
    img.crossOrigin = "Anonymous"; // To prevent canvas tainting issues
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const padding = 40;
      const textSpace = 60;
      
      canvas.width = img.width + (padding * 2);
      canvas.height = img.height + (padding * 2) + textSpace;
      
      const ctx = canvas.getContext('2d');
      
      // Draw white background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Draw QR Code
      ctx.drawImage(img, padding, padding);
      
      // Draw Text (QR ID)
      ctx.fillStyle = '#1f2937'; // text-gray-800
      ctx.font = 'bold 28px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(qrModal.student.qrId, canvas.width / 2, canvas.height - (padding + 10));
      
      // Trigger download
      const link = document.createElement('a');
      link.download = `Tiket_QR_${qrModal.student.nama.replace(/\s+/g, '_')}.png`;
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
    
    img.onerror = () => {
      alert("Gagal memuat gambar QR Code untuk didownload. Periksa koneksi internet Anda.");
    };
    
    img.src = qrUrl;
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          // Reduce max dimensions to prevent 413 Payload Too Large from server
          const MAX_WIDTH = 200;
          const MAX_HEIGHT = 200;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          // Compress to JPEG with lower quality to ensure base64 is small enough
          const dataUrl = canvas.toDataURL('image/jpeg', 0.3);
          setFormData({ ...formData, ticketImage: dataUrl });
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Strict size limit to prevent server HTML errors (approx 50KB base64 max)
    if (formData.ticketImage && formData.ticketImage.length > 50000) {
      alert("Ukuran gambar tiket masih terlalu besar. Silakan gunakan gambar yang lebih sederhana atau hapus gambar tiket.");
      return;
    }

    setLoading(true);
    try {
      const pendampingNum = parseInt(formData.pendamping) || 0;
      
      if (modalMode === 'add') {
        const uniqueNumber = Date.now().toString().slice(-4);
        const newQrId = `QR-${uniqueNumber}`;
        
        const dbData = {
          NamaSiswa: formData.nama,
          Grade: formData.grade,
          Pendamping: pendampingNum,
          QRID: newQrId,
          QRImage: formData.ticketImage || '',
          StatusHadir: 'Belum Hadir'
        };
        
        const created = await trickleCreateObject('siswa', dbData);
        
        const newStudent = {
          id: created.objectId,
          nama: created.objectData.NamaSiswa,
          grade: created.objectData.Grade,
          pendamping: created.objectData.Pendamping,
          status: created.objectData.StatusHadir,
          qrId: created.objectData.QRID,
          waktuHadir: null,
          ticketImage: created.objectData.QRImage || null
        };
        
        setStudents([...students, newStudent]);
      } else {
        const dbData = {
          NamaSiswa: formData.nama,
          Grade: formData.grade,
          Pendamping: pendampingNum,
          QRImage: formData.ticketImage || ''
        };
        
        await trickleUpdateObject('siswa', editId, dbData);
        
        setStudents(students.map(s => 
          s.id === editId 
            ? { ...s, nama: formData.nama, grade: formData.grade, pendamping: pendampingNum, ticketImage: formData.ticketImage || null } 
            : s
        ));
      }
      setIsModalOpen(false);
    } catch (error) {
      if (String(error).includes('NoPermission')) {
        alert("Akses ditolak (NoPermission). Anda tidak memiliki izin untuk menyimpan data.");
      } else if (String(error).includes('Unexpected token')) {
        alert("Terjadi kesalahan: Ukuran data (gambar tiket) mungkin terlalu besar untuk disimpan di server. Coba gunakan gambar lain dengan resolusi lebih kecil.");
      } else {
        alert("Terjadi kesalahan saat menyimpan data. Periksa koneksi internet Anda.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTemplate = () => {
    if (typeof XLSX === 'undefined') {
      alert("Library Excel belum dimuat. Silakan muat ulang halaman.");
      return;
    }
    const ws_data = [
      ["No", "Nama Siswa", "Kelas", "Pendamping"],
      [1, "Contoh Nama (Hapus Baris Ini)", "6A", 2]
    ];
    const ws = XLSX.utils.aoa_to_sheet(ws_data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template Data Siswa");
    XLSX.writeFile(wb, "Template_Data_Siswa.xlsx");
  };

  const handleUploadExcel = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (typeof XLSX === 'undefined') {
      alert("Library Excel belum dimuat. Silakan muat ulang halaman.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
      
      if (data.length > 1) {
        const importedStudents = [];
        let currentMaxId = students.length ? Math.max(...students.map(s => s.id)) : 0;

        for (let i = 1; i < data.length; i++) {
          const row = data[i];
          if (row.length >= 3 && row[1]) { 
            currentMaxId++;
            importedStudents.push({
              id: currentMaxId,
              nama: row[1],
              grade: row[2] || '6A',
              pendamping: parseInt(row[3]) || 0,
              status: 'Belum Hadir',
              qrId: `QR-${String(currentMaxId).padStart(3, '0')}`,
              waktuHadir: null,
              ticketImage: null
            });
          }
        }
        
        if (importedStudents.length > 0) {
          setStudents([...students, ...importedStudents]);
          alert(`${importedStudents.length} data siswa berhasil diimpor!`);
        } else {
          alert("Tidak ada data valid yang ditemukan pada file.");
        }
      }
    };
    reader.readAsBinaryString(file);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const filteredStudents = students.filter(s => {
    const matchName = s.nama.toLowerCase().includes(searchQuery.toLowerCase()) || s.qrId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchClass = filterClass ? s.grade === filterClass : true;
    return matchName && matchClass;
  });

  return (
    <div className="space-y-6" data-name="admin-students" data-file="components/AdminStudents.js">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Data Siswa</h1>
          <p className="text-gray-500">Kelola data siswa dan tamu undangan.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={handleDownloadTemplate} className="btn btn-outline bg-white flex-1 sm:flex-none">
            <div className="icon-download text-lg"></div>
            Template
          </button>
          
          <input 
            type="file" 
            accept=".xlsx, .xls" 
            ref={fileInputRef} 
            onChange={handleUploadExcel} 
            className="hidden" 
          />
          <button onClick={() => fileInputRef.current?.click()} className="btn btn-outline bg-white flex-1 sm:flex-none">
            <div className="icon-upload text-lg"></div>
            Upload Data
          </button>

          <button onClick={handleOpenAddModal} className="btn btn-primary flex-1 sm:flex-none">
            <div className="icon-plus text-lg"></div>
            Tambah Siswa
          </button>
        </div>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative w-full sm:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <div className="icon-search text-gray-400"></div>
            </div>
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama atau QR ID..." 
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:border-transparent text-sm"
            />
          </div>
          <select 
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] bg-white w-full sm:w-auto"
          >
            <option value="">Semua Kelas</option>
            <option value="6A">Kelas 6A</option>
            <option value="6B">Kelas 6B</option>
            <option value="6C">Kelas 6C</option>
          </select>
        </div>

        <div className="max-h-[400px] overflow-y-auto relative">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-gray-50 shadow-sm z-10">
              <tr className="text-gray-500 text-sm">
                <th className="p-4 font-medium border-b border-gray-200 w-16 text-center">No</th>
                <th className="p-4 font-medium border-b border-gray-200">Nama Siswa</th>
                <th className="p-4 font-medium border-b border-gray-200">Kelas</th>
                <th className="p-4 font-medium border-b border-gray-200">Pendamping</th>
                <th className="p-4 font-medium border-b border-gray-200 text-center">Gambar Tiket</th>
                <th className="p-4 font-medium border-b border-gray-200 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">
                    <div className="icon-loader animate-spin text-2xl mx-auto mb-2 text-[var(--primary-color)]"></div>
                    Memuat data...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-500">
                    Tidak ada data siswa ditemukan.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student, index) => (
                  <tr key={student.id} className="hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors">
                    <td className="p-4 text-center text-gray-500">{index + 1}</td>
                    <td className="p-4">
                      <div className="font-medium text-gray-900">{student.nama}</div>
                      <div className="text-xs text-gray-500">{student.qrId}</div>
                    </td>
                    <td className="p-4 text-gray-600">{student.grade}</td>
                    <td className="p-4 text-gray-600">{student.pendamping} Orang</td>
                    <td className="p-4 text-center">
                      {student.ticketImage ? (
                        <img src={student.ticketImage} alt="Tiket" className="w-12 h-12 object-cover rounded mx-auto border border-gray-200" />
                      ) : (
                        <span className="text-xs text-gray-400 italic">Belum Ada</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleShowQR(student)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Lihat QR">
                          <div className="icon-qr-code text-lg"></div>
                        </button>
                        <button onClick={() => handleEditClick(student)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors" title="Edit">
                          <div className="icon-pencil text-lg"></div>
                        </button>
                        <button onClick={() => handleDelete(student.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Hapus">
                          <div className="icon-trash text-lg"></div>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {!loading && filteredStudents.length > 0 && (
          <div className="p-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
            <div>Menampilkan {filteredStudents.length} dari {students.length} total data</div>
            <div className="flex gap-1">
              <button className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50" disabled>Sebelumnya</button>
              <button className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50" disabled>Selanjutnya</button>
            </div>
          </div>
        )}
      </div>

      {/* Modal Form Siswa (Tambah / Edit) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md overflow-hidden animate-[fadeIn_0.2s_ease-out]">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-gray-900 text-lg">
                {modalMode === 'add' ? 'Tambah Siswa Baru' : 'Edit Data Siswa'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-lg hover:bg-gray-200">
                <div className="icon-x text-xl"></div>
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
                <input 
                  type="text" 
                  required
                  value={formData.nama}
                  onChange={(e) => setFormData({...formData, nama: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:border-transparent transition-all"
                  placeholder="Masukkan nama siswa"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kelas</label>
                <select 
                  value={formData.grade}
                  onChange={(e) => setFormData({...formData, grade: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:border-transparent bg-white transition-all"
                >
                  <option value="6A">Kelas 6A</option>
                  <option value="6B">Kelas 6B</option>
                  <option value="6C">Kelas 6C</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Jumlah Pendamping</label>
                <input 
                  type="number" 
                  required
                  min="0"
                  max="10"
                  value={formData.pendamping}
                  onChange={(e) => setFormData({...formData, pendamping: e.target.value})}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:border-transparent transition-all"
                  placeholder="Contoh: 2"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gambar Tiket (Opsional)</label>
                <div className="mt-1 flex items-center gap-4">
                  <input 
                    type="file" 
                    accept="image/*"
                    ref={imageInputRef}
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button 
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    className="btn btn-outline bg-white py-2 text-sm"
                  >
                    <div className="icon-image text-lg"></div>
                    Upload Gambar
                  </button>
                  {formData.ticketImage && (
                    <img src={formData.ticketImage} alt="Preview" className="h-12 w-12 object-cover rounded border border-gray-200" />
                  )}
                </div>
              </div>
              
              <div className="pt-6 flex gap-3 justify-end border-t border-gray-100">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="btn btn-outline bg-white"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                >
                  <div className="icon-save text-lg"></div>
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal QR Code */}
      {qrModal.isOpen && qrModal.student && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-sm overflow-hidden animate-[fadeIn_0.2s_ease-out] flex flex-col items-center p-6 text-center">
            <h3 className="text-xl font-bold text-gray-900 mb-1">{qrModal.student.nama}</h3>
            <div className="flex items-center justify-center gap-4 text-sm text-gray-600 mb-6 w-full">
              <span className="flex items-center gap-1"><div className="icon-school text-gray-400"></div> Kelas {qrModal.student.grade}</span>
              <span className="w-1 h-1 rounded-full bg-gray-300"></span>
              <span className="flex items-center gap-1"><div className="icon-users text-gray-400"></div> {qrModal.student.pendamping} Pendamping</span>
            </div>

            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col items-center justify-center w-full">
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${qrModal.student.qrId}&bgcolor=ffffff&color=0d9488`} 
                alt="QR Code" 
                className="w-48 h-48 object-contain"
                crossOrigin="Anonymous"
              />
              <p className="text-base font-bold text-center text-gray-800 mt-4 font-mono tracking-widest">{qrModal.student.qrId}</p>
            </div>

            <div className="flex gap-3 w-full">
              <button 
                onClick={() => setQrModal({ isOpen: false, student: null })} 
                className="btn btn-outline flex-1 text-gray-600 hover:bg-gray-50"
              >
                Tutup
              </button>
              <button 
                onClick={handleDownloadQR}
                className="btn btn-primary flex-1"
              >
                <div className="icon-download text-lg"></div>
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}