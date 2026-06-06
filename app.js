class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center p-8 bg-white rounded-xl shadow-sm max-w-md w-full">
            <div className="icon-circle-alert text-4xl text-red-500 mb-4 mx-auto"></div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Terjadi Kesalahan</h1>
            <p className="text-gray-600 mb-6">Maaf, terjadi kesalahan yang tidak terduga.</p>
            <button
              onClick={() => window.location.reload()}
              className="btn btn-primary w-full"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function Login() {
  const [showPasswordPrompt, setShowPasswordPrompt] = React.useState(false);
  const [passwordInput, setPasswordInput] = React.useState('');
  const [passwordError, setPasswordError] = React.useState('');

  const handleSelectRole = (selectedRole) => {
    if (selectedRole === 'admin') {
      setShowPasswordPrompt(true);
    } else {
      window.location.href = 'guest.html';
    }
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (passwordInput === 'alalaqoke') {
      window.location.href = 'admin.html';
    } else {
      setPasswordError('Password salah. Silakan coba lagi.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50 bg-[url('https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center bg-no-repeat relative">
      <div className="absolute inset-0 bg-black bg-opacity-60 backdrop-blur-sm"></div>
      
      <div className="relative z-10 w-full max-w-md" data-name="login-container" data-file="app.js">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <div className="icon-graduation-cap text-4xl text-[var(--primary-color)]"></div>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-2 tracking-tight">Al Alaq Performance 2026</h1>
        </div>

        <div className="card p-8">
          {!showPasswordPrompt ? (
            <>
              <h2 className="text-xl font-semibold text-center mb-6 text-gray-800">Pilih Akses Masuk</h2>
              
              <div className="space-y-4">
            <button 
              onClick={() => handleSelectRole('admin')}
              className="w-full btn btn-primary py-4 text-lg group"
            >
              <div className="icon-user-cog text-2xl mr-2 group-hover:scale-110 transition-transform"></div>
              Masuk sebagai Admin
            </button>
            
            <div className="relative py-2 flex items-center">
              <div className="flex-grow border-t border-gray-200"></div>
              <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">atau</span>
              <div className="flex-grow border-t border-gray-200"></div>
            </div>

                <button 
                  onClick={() => handleSelectRole('guest')}
                  className="w-full btn btn-outline py-4 text-lg group bg-white"
                >
                  <div className="icon-users text-2xl mr-2 group-hover:scale-110 transition-transform"></div>
                  Portal Tamu Undangan
                </button>
              </div>
            </>
          ) : (
            <div className="animate-[fadeIn_0.2s_ease-out]">
              <button 
                onClick={() => { setShowPasswordPrompt(false); setPasswordError(''); setPasswordInput(''); }}
                className="flex items-center gap-2 text-gray-500 hover:text-[var(--primary-color)] mb-4 text-sm font-medium transition-colors"
              >
                <div className="icon-arrow-left text-base"></div> Kembali
              </button>
              <h2 className="text-xl font-semibold text-center mb-2 text-gray-800">Login Admin</h2>
              <p className="text-gray-500 text-sm text-center mb-6">Masukkan password untuk melanjutkan</p>
              
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div>
                  <input 
                    type="password" 
                    value={passwordInput}
                    onChange={(e) => { setPasswordInput(e.target.value); setPasswordError(''); }}
                    placeholder="Password Admin" 
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:border-transparent transition-all"
                    autoFocus
                  />
                  {passwordError && <p className="text-red-500 text-xs mt-2 flex items-center gap-1"><div className="icon-triangle-alert"></div>{passwordError}</p>}
                </div>
                <button type="submit" className="w-full btn btn-primary py-3 text-base">
                  Masuk
                </button>
              </form>
            </div>
          )}
        </div>
        
        <p className="text-center text-gray-300 text-sm mt-8">
          &copy; 2026 SD Al Alaq. All rights reserved.
        </p>
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <ErrorBoundary>
    <Login />
  </ErrorBoundary>
);