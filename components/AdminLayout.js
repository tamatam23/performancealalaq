function AdminLayout() {
  const [activeTab, setActiveTab] = React.useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  // Global state for sharing data between tabs
  const [students, setStudents] = React.useState([]);
  const [isLoadingData, setIsLoadingData] = React.useState(true);
  const [connectionError, setConnectionError] = React.useState(false);
  const [permissionError, setPermissionError] = React.useState(false);

  const errorCountRef = React.useRef(0);
  const permissionErrorRef = React.useRef(false);

  const fetchStudents = async () => {
    try {
      const response = await trickleListObjects('siswa', 100, false);
      if (response && response.items) {
        const mappedData = response.items.map(item => ({
          id: item.objectId,
          nama: item.objectData.NamaSiswa || '',
          grade: item.objectData.Grade || '6A',
          pendamping: item.objectData.Pendamping || 0,
          status: item.objectData.StatusHadir || 'Belum Hadir',
          qrId: item.objectData.QRID || '',
          ticketImage: item.objectData.QRImage || null,
          waktuHadir: item.objectData.StatusHadir === 'Hadir' ? new Date(item.updatedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB' : null
        }));
        setStudents(mappedData);
        errorCountRef.current = 0; // Reset error count on success
        setConnectionError(false);
        setPermissionError(false);
        permissionErrorRef.current = false;
      }
    } catch (error) {
      if (String(error).includes('NoPermission')) {
        setPermissionError(true);
        permissionErrorRef.current = true;
        setConnectionError(false);
      } else {
        errorCountRef.current += 1;
        setConnectionError(true);
      }
    } finally {
      setIsLoadingData(false);
    }
  };

  React.useEffect(() => {
    fetchStudents();
    const interval = setInterval(() => {
      // Pause polling if too many consecutive errors occur or if there's a permission error
      if (errorCountRef.current < 5 && !permissionErrorRef.current) {
        fetchStudents();
      }
    }, 3000);
    return () => clearInterval(interval);
  }, []);
  const [triggerAddModal, setTriggerAddModal] = React.useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
    { id: 'students', label: 'Data Siswa', icon: 'users' },
    { id: 'scan', label: 'Scan QR', icon: 'scan' },
    { id: 'history', label: 'Riwayat Hadir', icon: 'clipboard-list' },
  ];

  const handleLogout = () => {
    window.location.href = 'index.html';
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <AdminDashboard students={students} setActiveTab={setActiveTab} setTriggerAddModal={setTriggerAddModal} refreshData={fetchStudents} />;
      case 'students':
        return <AdminStudents students={students} setStudents={setStudents} triggerAddModal={triggerAddModal} setTriggerAddModal={setTriggerAddModal} refreshData={fetchStudents} />;
      case 'scan':
        return <AdminScanQR students={students} setStudents={setStudents} refreshData={fetchStudents} />;
      case 'history':
        return <AdminHistory students={students} refreshData={fetchStudents} />;
      default:
        return <AdminDashboard students={students} setActiveTab={setActiveTab} setTriggerAddModal={setTriggerAddModal} refreshData={fetchStudents} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex" data-name="admin-layout" data-file="components/AdminLayout.js">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 w-64 bg-white border-r border-gray-200 z-30 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} flex flex-col`}>
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[var(--secondary-color)] rounded-full flex items-center justify-center text-[var(--primary-color)]">
              <div className="icon-graduation-cap text-xl"></div>
            </div>
            <div>
              <h2 className="font-bold text-gray-900 leading-tight">Wisuda</h2>
              <p className="text-xs text-gray-500">Portal Admin</p>
            </div>
          </div>
          <button className="lg:hidden text-gray-500" onClick={() => setIsSidebarOpen(false)}>
            <div className="icon-x text-xl"></div>
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsSidebarOpen(false);
              }}
              className={`sidebar-item ${activeTab === item.id ? 'active' : ''}`}
            >
              <div className={`icon-${item.icon} text-lg`}></div>
              {item.label}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
          >
            <div className="icon-log-out text-lg"></div>
            Keluar
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <header className="bg-white border-b border-gray-200 p-4 flex items-center justify-between lg:hidden z-10">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(true)} className="text-gray-600 p-2 -ml-2 rounded-lg hover:bg-gray-100">
              <div className="icon-menu text-xl"></div>
            </button>
            <h1 className="font-semibold text-gray-800">Admin Wisuda</h1>
            {connectionError && !permissionError && (
              <div className="flex items-center gap-1 text-xs text-orange-500 bg-orange-50 px-2 py-1 rounded-full">
                <div className="icon-wifi-off text-sm"></div>
                <span>Offline</span>
              </div>
            )}
            {permissionError && (
              <div className="flex items-center gap-1 text-xs text-red-500 bg-red-50 px-2 py-1 rounded-full">
                <div className="icon-shield-alert text-sm"></div>
                <span>Akses Ditolak</span>
              </div>
            )}
          </div>
          <div className="w-8 h-8 rounded-full bg-[var(--primary-color)] text-white flex items-center justify-center">
            <div className="icon-user text-sm"></div>
          </div>
        </header>

        {connectionError && !permissionError && (
          <div className="hidden lg:flex items-center justify-center gap-2 bg-orange-50 text-orange-600 text-sm py-2 px-4 border-b border-orange-100">
            <div className="icon-wifi-off text-lg"></div>
            Koneksi ke server terputus. Mencoba menyambungkan kembali...
          </div>
        )}

        {permissionError && (
          <div className="hidden lg:flex items-center justify-center gap-2 bg-red-50 text-red-600 text-sm py-2 px-4 border-b border-red-100">
            <div className="icon-shield-alert text-lg"></div>
            Akses database ditolak (NoPermission). Pastikan Anda memiliki izin yang sesuai.
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="max-w-6xl mx-auto">
            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
}