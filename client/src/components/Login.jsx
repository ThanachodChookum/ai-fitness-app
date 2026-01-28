import React, { useState } from 'react';
import axios from 'axios';

const Login = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ 
    username: '', 
    password: '',
    fullName: '', 
    age: '',      
    goal: ''      
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. ตรวจสอบเงื่อนไข @gmail.com
    if (!form.username.toLowerCase().endsWith('@gmail.com')) {
      alert("กรุณาใช้ Gmail (@gmail.com) เท่านั้นในการสมัครและเข้าใช้งาน");
      return;
    }

    try {
      const path = isRegister ? 'register' : 'login';
      const res = await axios.post(`http://localhost:5000/api/${path}`, form);
      
      if (isRegister) {
        alert("สร้างบัญชีสำเร็จ! กรุณาเข้าสู่ระบบด้วย Gmail ของคุณ");
        setIsRegister(false);
      } else {
        // ✅ แก้ไขจุดนี้: บันทึกข้อมูลสำคัญลงใน localStorage ให้ครบ
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('userId', res.data.userId); // บันทึก ID เพื่อใช้ใน Exercise/Food Tracker
        localStorage.setItem('username', res.data.username);
        localStorage.setItem('fullName', res.data.fullName);

        // แจ้ง App.js ว่า Login สำเร็จ
        onLogin(res.data.username);
      }
    } catch (err) {
      alert(err.response?.data || "เกิดข้อผิดพลาด: โปรดตรวจสอบการเชื่อมต่อหรือข้อมูล");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-white font-sans">
      <div className={`bg-slate-900 p-10 rounded-3xl border border-slate-800 w-full shadow-2xl transition-all duration-500 ${isRegister ? 'max-w-lg' : 'max-w-md'}`}>
        <h1 className="text-4xl font-black text-cyan-400 mb-2 italic tracking-tighter">MAKE ME FIT</h1>
        <p className="text-slate-500 mb-8">
          {isRegister ? "สร้างประวัติส่วนตัว (เฉพาะ Gmail)" : "เข้าสู่ระบบเพื่อใช้งาน"}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email / Username */}
          <input 
            type="email"
            placeholder="Gmail (เช่น name@gmail.com)" 
            required 
            className="w-full bg-slate-800 p-4 rounded-2xl outline-none focus:border-cyan-500 border border-transparent transition-all" 
            onChange={e => setForm({...form, username: e.target.value})} 
          />
          
          {/* Password */}
          <input 
            type="password" 
            placeholder="รหัสผ่าน" 
            required 
            className="w-full bg-slate-800 p-4 rounded-2xl outline-none focus:border-cyan-500 border border-transparent transition-all" 
            onChange={e => setForm({...form, password: e.target.value})} 
          />

          {/* ช่องกรอกประวัติส่วนตัว (จะปรากฏเฉพาะตอน Register) */}
          {isRegister && (
            <div className="space-y-4 pt-2 animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="border-t border-slate-800 my-4 pt-4 text-xs text-slate-500 uppercase font-bold tracking-widest">
                ข้อมูลส่วนตัว
              </div>
              
              <input 
                placeholder="ชื่อ-นามสกุล" 
                required 
                className="w-full bg-slate-800 p-4 rounded-2xl outline-none focus:border-cyan-500 border border-transparent transition-all" 
                onChange={e => setForm({...form, fullName: e.target.value})} 
              />
              
              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="number"
                  placeholder="อายุ" 
                  required 
                  className="bg-slate-800 p-4 rounded-2xl outline-none focus:border-cyan-500 border border-transparent transition-all" 
                  onChange={e => setForm({...form, age: e.target.value})} 
                />
                <select 
                  required
                  className="bg-slate-800 p-4 rounded-2xl outline-none focus:border-cyan-500 border border-transparent transition-all text-slate-400"
                  onChange={e => setForm({...form, goal: e.target.value})}
                >
                  <option value="">เลือกเป้าหมาย</option>
                  <option value="lose_weight">ลดน้ำหนัก</option>
                  <option value="build_muscle">เพิ่มกล้ามเนื้อ</option>
                  <option value="healthy">สุขภาพดี</option>
                </select>
              </div>
            </div>
          )}

          <button className="w-full bg-cyan-500 text-black py-4 rounded-2xl font-black uppercase hover:bg-cyan-400 transition-all active:scale-95 shadow-lg shadow-cyan-500/20 mt-4">
            {isRegister ? "ลงทะเบียน" : "เข้าสู่ระบบ"}
          </button>
        </form>

        <button 
          onClick={() => setIsRegister(!isRegister)} 
          className="w-full mt-6 text-slate-500 text-sm hover:text-slate-300 transition-colors"
        >
          {isRegister ? "มีบัญชีอยู่แล้ว? กลับไปหน้าล็อกอิน" : "ยังไม่มีบัญชี? สมัครสมาชิกและกรอกข้อมูลส่วนตัว"}
        </button>
      </div>
    </div>
  );
};

export default Login;