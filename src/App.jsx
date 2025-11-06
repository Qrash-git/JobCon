import { useState, } from 'react'
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import MainContent from './pages/MainContent';
import Aboutus from './pages/Aboutus';
import Home from './pages/Home';
import MySelection from './pages/MySelection';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLogin from './pages/AdminLogin';
import AdminHome from './pages/AdminHome';
import Dashboard from './components/Dashboard';
import Profile from './pages/Profile'


function App() {
  const [favoritesJob, setFavoritesJob] = useState([]);
  return (
    <>

      <Routes>
        <Route path="/" element={<MainContent setFavoritesJob={setFavoritesJob} />} />
        <Route path="aboutus" element={<Aboutus/>}/>
        <Route path='home' element={<Home/>}/>
        <Route path='myselection' element={<MySelection favoritesJob={favoritesJob} setFavoritesJob={setFavoritesJob} />}/>
        <Route path='login' element={<Login/>}/>
        <Route path='register' element={<Register/>}/>
        <Route path='admin' element={<AdminHome/>}/>
        <Route path='admin-login' element={<AdminLogin/>}/>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element ={<Profile/>} />

      </Routes>
    </>
  );
}

export default App
