import { Outlet, Link } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

function App() {
  const { isAuthenticated, logout } = useAuth();

  return (
    <div className="App">
      <header className="app-header">
        <div className="header-logo">
          <h1>Aperture</h1>
        </div>
        <nav className="app-nav">
          <Link to="/">Home</Link>
          {isAuthenticated ? (
            <>
              <Link to="/feed">Feed</Link>
              <Link to="/upload">Upload</Link>
              <Link to="/profile">Perfil</Link>
              <button onClick={logout} className="nav-logout">Sair</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/cadastro">Cadastro</Link>
            </>
          )}
        </nav>
      </header>
      <main className="app-content">
        <div className="content-card">
          <Outlet />
        </div>
      </main>
      <footer className="app-footer">
        <p>© 2026 Aperture • Onde fotógrafos criam conexões.</p>
      </footer>
    </div>
  );
}

export default App;