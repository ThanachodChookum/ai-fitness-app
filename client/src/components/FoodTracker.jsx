import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const FoodTracker = ({ onBack }) => {
  const [foodName, setFoodName] = useState('');
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🛡️ ดึง userId จาก localStorage
  const userId = localStorage.getItem('userId');

  // ฟังก์ชันดึงข้อมูลอาหาร (เฉพาะของ User คนนี้)
  const fetchFoods = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/foods?userId=${userId}`);
      setFoods(res.data || []);
    } catch (err) {
      console.error("Fetch error:", err);
    }
  }, [userId]);

  useEffect(() => {
    fetchFoods();
  }, [fetchFoods]);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!foodName.trim()) return;
    if (!userId) return alert("กรุณาเข้าสู่ระบบใหม่");

    setLoading(true);
    try {
      // 1. ส่งไปให้ Python AI (Port 8000)
      // หมายเหตุ: ตรวจสอบว่าใน Python ใช้ชื่อตัวแปร "text" หรือ "food_name" ให้ตรงกัน
      const aiRes = await axios.post('http://localhost:8000/ai-analyze-food', { 
        text: foodName 
      });
      
      const calories = aiRes.data.calories || aiRes.data.estimated_calories || 0;

      // 2. นำผลลัพธ์จาก AI ส่งไปเก็บใน Node.js Database (Port 5000)
      await axios.post('http://localhost:5000/api/foods', {
        userId: userId, // ✅ บันทึก ID ผู้ใช้กำกับไว้
        food: foodName,
        estimated_calories: calories
      });

      setFoodName(''); 
      fetchFoods();
    } catch (err) { 
      // ดักจับ Error 429 (Quota เต็ม)
      if (err.response?.status === 429) {
        alert("ขออภัย! โควตา AI เต็มชั่วคราว กรุณารอ 1 นาทีแล้วลองใหม่ครับ");
      } else {
        alert("AI Service Error - ตรวจสอบ Terminal ของ Python"); 
      }
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/foods/${id}`);
      fetchFoods();
    } catch (err) { alert("Delete failed"); }
  };

  const totalToday = foods.reduce((sum, item) => sum + (Number(item.estimated_calories) || 0), 0);

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-4xl mx-auto">
        <button onClick={onBack} className="mb-6 text-slate-400 hover:text-cyan-400 flex items-center gap-2 transition-colors">
          <span className="text-xl">←</span> Back to Dashboard
        </button>
        
        <div className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-3xl font-black text-cyan-400 italic tracking-tighter uppercase">🥗 AI FOOD TRACKER</h2>
            <p className="text-slate-500 text-sm">วิเคราะห์แคลอรี่อาหารด้วยระบบ AI</p>
          </div>
          <div className="bg-cyan-500/10 p-4 rounded-2xl border border-cyan-500/20 text-center min-w-[150px]">
             <span className="text-[10px] text-cyan-500/60 block uppercase font-bold tracking-widest">Total Today</span>
             <span className="text-3xl font-black text-cyan-400">{totalToday.toLocaleString()} <small className="text-xs">KCAL</small></span>
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="flex gap-4 mb-10">
          <input 
            value={foodName} 
            onChange={e => setFoodName(e.target.value)} 
            className="bg-slate-900 p-5 rounded-2xl flex-1 outline-none border border-slate-800 focus:border-cyan-500 transition-all text-white shadow-inner" 
            placeholder="ทานอะไรไปครับ? (เช่น ข้าวมันไก่, กาแฟดำ)" 
            disabled={loading}
          />
          <button 
            disabled={loading} 
            className="bg-cyan-500 text-black px-10 rounded-2xl font-black uppercase hover:bg-cyan-400 disabled:opacity-50 transition-all active:scale-95 shadow-lg shadow-cyan-500/20"
          >
            {loading ? 'Analyzing...' : 'Analyze'}
          </button>
        </form>

        <div className="space-y-4">
          <h3 className="text-slate-500 font-bold text-xs uppercase tracking-[0.2em] mb-4">Eating History</h3>
          {foods.length > 0 ? foods.map((f) => (
            <div key={f._id} className="bg-slate-900/50 p-5 rounded-3xl flex justify-between items-center group border border-slate-800 hover:border-slate-700 transition-all">
              <div className="flex items-center gap-4">
                <div className="bg-slate-800 w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-lg">🍲</div>
                <div>
                  <span className="text-lg font-bold block text-slate-200">{f.food}</span>
                  <span className="text-xs text-slate-500 font-medium">
                    {new Date(f.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <span className="text-2xl font-black text-cyan-400">{f.estimated_calories}</span>
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">kcal</span>
                </div>
                <button 
                  onClick={() => handleDelete(f._id)} 
                  className="text-slate-600 hover:text-red-500 opacity-0 group-hover:opacity-100 hover:scale-110 transition-all p-2 bg-slate-800 rounded-xl"
                >
                  🗑️
                </button>
              </div>
            </div>
          )) : (
            <div className="text-center py-20 border-2 border-dashed border-slate-900 rounded-[40px]">
              <p className="text-slate-600 font-bold uppercase tracking-widest">No food logs yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FoodTracker;