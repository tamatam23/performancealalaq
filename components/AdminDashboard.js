function AdminDashboard({ students, setActiveTab, setTriggerAddModal }) {
  const totalSiswa = students.length;
  const totalHadir = students.filter(s => s.status === 'Hadir').length;
  const totalBelumHadir = students.filter(s => s.status === 'Belum Hadir').length;
  const totalPendamping = students.reduce((acc, curr) => acc + curr.pendamping, 0);

  const stats = [
    { label: 'Total Siswa', value: totalSiswa, icon: 'users', color: 'blue' },
    { label: 'Hadir', value: totalHadir, icon: 'user-check', color: 'green' },
    { label: 'Belum Hadir', value: totalBelumHadir, icon: 'user-minus', color: 'orange' },
    { label: 'Total Pendamping', value: totalPendamping, icon: 'users-round', color: 'purple' },
  ];

  const recentActivity = students.filter(s => s.status === 'Hadir').reverse().slice(0, 3);

  return (
    <div className="space-y-6" data-name="admin-dashboard" data-file="components/AdminDashboard.js">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Dashboard</h1>
        <p className="text-gray-500">Ringkasan kehadiran tamu wisuda hari ini.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="card p-6 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center bg-${stat.color}-100 text-${stat.color}-600`}>
              <div className={`icon-${stat.icon} text-xl`}></div>
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="card p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Aktivitas Terakhir</h3>
          <div className="space-y-4">
            {recentActivity.length === 0 ? (
              <p className="text-sm text-gray-500 italic">Belum ada riwayat aktivitas.</p>
            ) : (
              recentActivity.map((student) => (
                <div key={student.id} className="flex items-center gap-3 border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <div className="icon-check text-sm"></div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{student.nama} ({student.grade})</p>
                    <p className="text-xs text-gray-500">Hadir bersama {student.pendamping} pendamping</p>
                  </div>
                  <div className="ml-auto text-xs text-gray-400">
                    {student.waktuHadir || 'Baru Saja'}
                  </div>
                </div>
              ))
            )}
          </div>
          <button 
            onClick={() => setActiveTab('history')}
            className="w-full mt-4 py-2 text-sm text-[var(--primary-color)] font-medium hover:bg-teal-50 rounded-lg transition-colors"
          >
            Lihat Semua Riwayat
          </button>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Aksi Cepat</h3>
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => setActiveTab('scan')}
              className="p-4 border border-gray-200 rounded-xl hover:border-[var(--primary-color)] hover:bg-teal-50 transition-colors flex flex-col items-center justify-center gap-2 text-gray-700 hover:text-[var(--primary-color)]"
            >
              <div className="icon-scan text-2xl"></div>
              <span className="text-sm font-medium">Scan QR Baru</span>
            </button>
            <button 
              onClick={() => { setActiveTab('students'); setTriggerAddModal(true); }}
              className="p-4 border border-gray-200 rounded-xl hover:border-[var(--primary-color)] hover:bg-teal-50 transition-colors flex flex-col items-center justify-center gap-2 text-gray-700 hover:text-[var(--primary-color)]"
            >
              <div className="icon-user-plus text-2xl"></div>
              <span className="text-sm font-medium">Tambah Siswa</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}