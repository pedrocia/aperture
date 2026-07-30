import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home-container">
      <div className="home-hero">
        <span className="hero-icon">📸</span>
        <h1>Aperture</h1>
        <p className="hero-subtitle">Enquadre sua melhor imagem.</p>
        <p className="hero-description">
          Uma rede social para fotógrafos profissionais compartilharem suas obras,
          trocarem experiências e inspirarem o mundo através da fotografia.
        </p>
        <div className="hero-actions">
          {isAuthenticated ? (
            <Link to="/feed" className="btn-primary">Ver Feed</Link>
          ) : (
            <>
              <Link to="/login" className="btn-primary">Entrar</Link>
              <Link to="/cadastro" className="btn-secondary">Criar conta</Link>
            </>
          )}
        </div>
      </div>
      <div className="home-features">
        <div className="feature-card">
          <span>🖼️</span>
          <h3>Compartilhe</h3>
          <p>Mostre suas melhores fotos para a comunidade</p>
        </div>
        <div className="feature-card">
          <span>📊</span>
          <h3>Metadados</h3>
          <p>EXIF completo: abertura, ISO, câmera, lente</p>
        </div>
        <div className="feature-card">
          <span>❤️</span>
          <h3>Interaja</h3>
          <p>Curtidas, comentários e compartilhamentos</p>
        </div>
      </div>
    </div>
  );
}

export default Home;