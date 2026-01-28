import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Login from './components/Login'; 
import Dashboard from './components/Dashboard';
import FoodTracker from './components/FoodTracker';
import ExerciseTracker from './components/ExerciseTracker';

function App() {
  // เริ่มต้นด้วยการไม่ล็อกอินเพื่อให้หน้า Login แสดงก่อนเสมอ
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [view, setView] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState('');
  const [workouts, setWorkouts] = useState([]);
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [bmiResult, setBmiResult] = useState(null);

  // ตรวจสอบสถานะตอนเปิดเว็บ (ถ้าเคย Login แล้วให้ข้ามไป Dashboard)
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('username');
    if (token && savedUser) {
      setIsLoggedIn(true);
      setCurrentUser(savedUser);
      fetchWorkouts();
    }
  }, []);

  // ฟังก์ชันดึงข้อมูลการออกกำลังกาย
  const fetchWorkouts = useCallback(async () => {
    const userId = localStorage.getItem('userId');
    if (!userId) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/exercises?userId=${userId}`);
      setWorkouts(res.data || []);
    } catch (err) {
      console.error("Error fetching workouts:", err);
    }
  }, []);

  // ฟังก์ชัน Logout
  const handleLogout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    setCurrentUser('');
    setView('dashboard');
    window.location.reload(); // รีเฟรชเพื่อความสะอาดของข้อมูล
  };

  // --- หากยังไม่ได้ Login ให้แสดงหน้า Login เท่านั้น ---
  if (!isLoggedIn) {
    return (
      <Login 
        onLogin={(user) => { 
          setIsLoggedIn(true); 
          setCurrentUser(user); 
          fetchWorkouts(); 
        }} 
      />
    );
  }

  // --- หาก Login แล้วให้แสดงเนื้อหาหลัก ---
  const renderView = () => {
    switch(view) {
      case 'food':
        return <FoodTracker onBack={() => setView('dashboard')} />;
      case 'exercise':
        return <ExerciseTracker onBack={() => setView('dashboard')} />;
      default:
        return (
          <Dashboard 
            currentUser={currentUser} 
            setView={setView}
            workouts={workouts}
            weight={weight} setWeight={setWeight}
            height={height} setHeight={setHeight}
            bmiResult={bmiResult} setBmiResult={setBmiResult}
            calculateBMI={async () => {
              try {
                const res = await axios.post('http://localhost:8000/calculate', { 
                  weight: parseFloat(weight), 
                  height: parseFloat(height) 
                });
                setBmiResult(res.data);
              } catch (err) { alert("AI BMI Server Error"); }
            }}
          />
        );
    }
  };

  return (
    <div className="bg-slate-950 min-h-screen text-white">
      <nav className="bg-slate-900/80 backdrop-blur-md p-4 border-b border-slate-800 sticky top-0 z-50">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex gap-4">
            <button 
              onClick={() => setView('dashboard')}
              className={`px-4 py-2 rounded-xl transition text-xs font-bold ${view === 'dashboard' ? 'bg-cyan-500 text-black' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
            >
              🏠 Dashboard
            </button>
            <button 
              onClick={() => setView('food')}
              className={`px-4 py-2 rounded-xl transition text-xs font-bold ${view === 'food' ? 'bg-emerald-500 text-black' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
            >
              🥗 Food Tracker
            </button>
            <button 
              onClick={() => setView('exercise')}
              className={`px-4 py-2 rounded-xl transition text-xs font-bold ${view === 'exercise' ? 'bg-rose-500 text-black' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
            >
              💪 Exercise
            </button>
          </div>
          <button 
            onClick={handleLogout}
            className="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white px-4 py-2 rounded-xl border border-red-500/20 transition text-xs font-bold"
          >
            LOGOUT
          </button>
        </div>
      </nav>

      <div className="container mx-auto py-8 px-4">
        {renderView()}
      </div>
    </div>
  );
}

export default App;