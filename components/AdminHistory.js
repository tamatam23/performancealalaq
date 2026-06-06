function AdminHistory({ students, refreshData }) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    if (refreshData) await refreshData();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Get only students who are marked as 'Hadir'
  const history = students.filter(s => s.status === 'Hadir').filter(s => {
    return s.nama.toLowerCase().includes(searchQuery.toLowerCase()) || 
           s.qrId.toLowerCase().includes(searchQuery.toLowerCase());
  }).sort((a, b) => b.id - a.id); // Simple sort to show latest added logic, though better handled with proper timestamp in real app

  return (
    <div className="space-y-6" data-name="admin-history" data-file="components/AdminHistory.js">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Riwayat Hadir</h1>
          <p className="text-gray-500">Daftar tamu undangan yang telah melakukan scan kehadiran.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button 
            onClick={handleRefresh} 
            className="btn btn-outline bg-white flex-1 sm:flex-none"
            disabled={isRefreshing}
          >
            <div className={`icon-refresh-cw text-lg ${isRefreshing ? 'animate-spin' : ''}`}></div>
            Muat Ulang
          </button>
          <button className="btn btn-outline bg-white flex-1 sm:flex-none">
            <div className="icon-download text-lg"></div>
            Export Data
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
              placeholder="Cari riwayat..." 
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:border-transparent text-sm"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-sm">
                <th className="p-4 font-medium border-b border-gray-200 w-16 text-center">No</th>
                <th className="p-4 font-medium border-b border-gray-200">Nama Siswa/Tamu</th>
                <th className="p-4 font-medium border-b border-gray-200">Pendamping</th>
                <th className="p-4 font-medium border-b border-gray-200">Status</th>
                <th className="p-4 font-medium border-b border-gray-200 text-right">Waktu Hadir</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-500">
                    Belum ada tamu yang hadir atau tidak ada yang sesuai pencarian.
                  </td>
                </tr>
              ) : (
                history.map((item, index) => (
                  <tr key={item.id} className="hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors">
                    <td className="p-4 text-center text-gray-500">{index + 1}</td>
                    <td className="p-4">
                      <div className="font-medium text-gray-900">{item.nama}</div>
                      <div className="text-xs text-gray-500">Kelas {item.grade} • {item.qrId}</div>
                    </td>
                    <td className="p-4 text-gray-600">{item.pendamping} Orang</td>
                    <td className="p-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {item.status}
                      </span>
                    </td>
                    <td className="p-4 text-right text-gray-500 text-sm">
                      {item.waktuHadir || 'Tercatat'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {history.length > 0 && (
          <div className="p-4 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
            <div>Menampilkan {history.length} data</div>
            <div className="flex gap-1">
              <button className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50" disabled>Sebelumnya</button>
              <button className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50" disabled>Selanjutnya</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}