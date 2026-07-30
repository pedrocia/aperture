import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Cadastro() {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try { await register({ name, username, email, password }); navigate('/feed'); }
    catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível cadastrar.'); }
    finally { setLoading(false); }
  };

  return <div className="auth-container"><div className="auth-card"><h1>Aperture</h1><h2>Cadastro</h2>
    <form onSubmit={handleSubmit}>
      <div className="form-group"><label>Nome</label><input value={name} onChange={e=>setName(e.target.value)} placeholder="Seu nome" required minLength={3}/></div>
      <div className="form-group"><label>Username</label><input value={username} onChange={e=>setUsername(e.target.value.toLowerCase())} placeholder="pedrofotos" required minLength={3} pattern="[a-zA-Z0-9._]+"/></div>
      <div className="form-group"><label>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="seu@email.com" required/></div>
      <div className="form-group"><label>Senha</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="mínimo 6 caracteres" required minLength={6}/></div>
      <button type="submit" disabled={loading}>{loading?'Cadastrando...':'Cadastrar'}</button>{error&&<p className="error-msg">{error}</p>}
    </form><p className="auth-link">Já tem conta? <Link to="/login">Faça login</Link></p></div></div>;
}
export default Cadastro;
