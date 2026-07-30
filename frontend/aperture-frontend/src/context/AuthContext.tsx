import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { AuthResponse, User } from '../types';
import { api } from '../services/api';

interface AuthContextType { user: User | null; token: string | null; isAuthenticated: boolean; loginWithCredentials: (email: string, password: string) => Promise<void>; register: (data: { name: string; username: string; email: string; password: string }) => Promise<void>; logout: () => void; }
const AuthContext = createContext<AuthContextType | undefined>(undefined);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => { const t=localStorage.getItem('aperture_token'); const u=localStorage.getItem('aperture_user'); if(t&&u){setToken(t);setUser(JSON.parse(u));} }, []);
  const store = (auth: AuthResponse) => { setToken(auth.token); setUser(auth.user); localStorage.setItem('aperture_token',auth.token); localStorage.setItem('aperture_user',JSON.stringify(auth.user)); };
  const loginWithCredentials = async (email:string,password:string) => store(await api.post<AuthResponse>('/auth/login',{email,password}));
  const register = async (data:{name:string;username:string;email:string;password:string}) => store(await api.post<AuthResponse>('/auth/register',data));
  const logout=()=>{setToken(null);setUser(null);localStorage.removeItem('aperture_token');localStorage.removeItem('aperture_user');};
  return <AuthContext.Provider value={{user,token,isAuthenticated:!!token&&!!user,loginWithCredentials,register,logout}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const c=useContext(AuthContext);if(!c)throw new Error('useAuth must be used within AuthProvider');return c;}
