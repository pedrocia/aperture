import { Link } from 'react-router-dom';

function Error404() {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: '#fff' }}>
      <h1 style={{ fontSize: '6rem', marginBottom: 0, color: '#61dafb' }}>404</h1>
      <h2 style={{ fontSize: '2rem', fontWeight: 300 }}>Página não encontrada</h2>
      <p style={{ color: '#aaa', marginBottom: 30 }}>
        A página que você está procurando pode ter sido removida, renomeada ou estar temporariamente indisponível.
      </p>
      <Link
        to="/"
        style={{
          padding: '12px 30px',
          background: '#61dafb',
          color: '#000',
          borderRadius: 30,
          textDecoration: 'none',
          fontWeight: 'bold',
          display: 'inline-block',
        }}
      >
        Voltar para a Home
      </Link>
    </div>
  );
}

export default Error404;