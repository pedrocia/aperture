import { useEffect,useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePosts } from '../context/PostContext';
import type { Post } from '../types';
export default function Profile(){const{user}=useAuth();const{loadUserPosts}=usePosts();const[posts,setPosts]=useState<Post[]>([]);useEffect(()=>{if(user)loadUserPosts(user.username).then(setPosts)},[user]);if(!user)return null;return <div style={{maxWidth:800,margin:'0 auto'}}><div style={{display:'flex',gap:24,alignItems:'center',marginBottom:28}}><img src={user.avatarUrl ?? `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}`} width={120} height={120} style={{borderRadius:'50%'}}/><div><h1>{user.name}</h1><p>@{user.username}</p><p>{user.bio ?? 'Fotógrafo da comunidade Aperture.'}</p><strong>{posts.length} posts</strong></div></div><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))',gap:12}}>{posts.map(p=><Link key={p.id} to={`/post/${p.id}`}><img src={p.imageUrl} alt={p.caption} style={{width:'100%',aspectRatio:'1',objectFit:'cover',borderRadius:8}}/></Link>)}</div></div>}
