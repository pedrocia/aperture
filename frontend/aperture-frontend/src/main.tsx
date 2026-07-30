import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PostProvider } from './context/PostContext';
import PrivateRoute from './components/PrivateRoute';
import App from './App';
import Home from './pages/Home';
import Login from './pages/Login';
import Cadastro from './pages/Cadastro';
import Feed from './pages/Feed';
import Upload from './pages/Upload';
import PostDetail from './pages/PostDetails';
import Profile from './pages/Profile';
import Error404 from './pages/Error404';
import './index.css';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/login', element: <Login /> },
      { path: '/cadastro', element: <Cadastro /> },
      { path: '/pagina_antiga', element: <Navigate to="/" replace /> },
      {
        path: '/',
        element: <PrivateRoute />,
        children: [
          { path: '/feed', element: <Feed /> },
          { path: '/upload', element: <Upload /> },
          { path: '/post/:id', element: <PostDetail /> },
          { path: '/profile', element: <Profile /> },
        ],
      },
      { path: '*', element: <Error404 /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <PostProvider>
        <RouterProvider router={router} />
      </PostProvider>
    </AuthProvider>
  </React.StrictMode>
);