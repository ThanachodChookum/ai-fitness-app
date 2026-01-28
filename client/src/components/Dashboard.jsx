import React from 'react';

const Dashboard = ({ 
  currentUser, 
  weight, setWeight, height, setHeight, calculateBMI, bmiResult, 
  activity, setActivity, duration, setDuration, handleAddWorkout, 
  workouts, handleDeleteWorkout 
}) => {
  
  // คำนวณแคลอรี่รวมทั้งหมดจากรายการในฐานข้อมูล (ถ้ามี)
  const totalBurned = workouts?.reduce((sum, item) => sum + (item.caloriesBurned || 0), 0) || 0;

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-10 font-sans">
      
      {/* --- Header Section --- */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-black text-cyan-400 italic tracking-tighter">MAKE ME FIT</h1>
          <p className="text-slate-500 text-sm">Welcome back, <span className="text-cyan-400/80 font-bold">{currentUser || 'User'}</span></p>
        </div>

        {/* แสดงยอดรวมแคลอรี่ที่ทำได้จริงที่หน้า Dashboard */}
        <div className="bg-cyan-500/10 border border-cyan-500/20 px-6 py-3 rounded-2xl hidden md:block text-right">
          <p className="text-[10px] text-cyan-500 uppercase font-black tracking-widest">Total Burned</p>
          <p className="text-2xl font-black text-cyan-400">{totalBurned.toLocaleString()} <span className="text-xs">KCAL</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* BMI Calculator Card */}
        <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-xl">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <span className="text-purple-500">📊</span> BMI Calculator
          </h2>
          <div className="space-y-4">
            <input 
              type="number" 
              value={weight} 
              onChange={(e)=>setWeight(e.target.value)} 
              placeholder="Weight (kg)" 
              className="w-full bg-slate-800 p-4 rounded-2xl outline-none border border-transparent focus:border-purple-500 transition-all" 
            />
            <input 
              type="number" 
              value={height} 
              onChange={(e)=>setHeight(e.target.value)} 
              placeholder="Height (cm)" 
              className="w-full bg-slate-800 p-4 rounded-2xl outline-none border border-transparent focus:border-purple-500 transition-all" 
            />
            <button 
              onClick={calculateBMI} 
              className="w-full bg-purple-600 hover:bg-purple-500 py-4 rounded-2xl font-bold shadow-lg shadow-purple-900/20 transition-all active:scale-[0.98]"
            >
              Calculate BMI
            </button>
          </div>

          {bmiResult && (
            <div className="mt-6 p-6 bg-slate-800/50 rounded-2xl text-center border-t-4 border-purple-500 animate-in fade-in slide-in-from-top-2">
              <h3 className="text-4xl font-black text-white">{bmiResult.bmi}</h3>
              <p className="text-purple-400 font-bold uppercase tracking-widest text-sm mt-1">{bmiResult.category}</p>
            </div>
          )}
        </div>

        {/* Add Activity Card (เชื่อมกับระบบบันทึกที่คุณแก้ไว้) */}
        <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-xl">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <span className="text-cyan-500">➕</span> Add Activity
          </h2>
          <form onSubmit={handleAddWorkout} className="space-y-4">
            <input 
              value={activity} 
              onChange={(e)=>setActivity(e.target.value)} 
              placeholder="Exercise Name (e.g. Running)" 
              className="w-full bg-slate-800 p-4 rounded-2xl outline-none border border-transparent focus:border-cyan-500 transition-all" 
            />
            <input 
              value={duration} 
              onChange={(e)=>setDuration(e.target.value)} 
              type="number" 
              placeholder="Duration (min)" 
              className="w-full bg-slate-800 p-4 rounded-2xl outline-none border border-transparent focus:border-cyan-500 transition-all" 
            />
            <button 
              type="submit" 
              className="w-full bg-cyan-500 text-black py-4 rounded-2xl font-black shadow-lg shadow-cyan-900/20 hover:bg-cyan-400 transition-all active:scale-[0.98]"
            >
              Save Activity
            </button>
          </form>
          <p className="text-[10px] text-slate-600 mt-3 text-center uppercase tracking-widest font-bold italic">Powered by AI Analysis</p>
        </div>
      </div>

      {/* History Section */}
      <div className="mt-12 mb-20">
        <div className="flex justify-between items-end mb-6">
          <h2 className="text-2xl font-black text-slate-400 tracking-tighter uppercase italic">Recent Activities</h2>
          <span className="text-slate-600 text-xs font-bold uppercase tracking-widest">{workouts?.length || 0} sessions recorded</span>
        </div>
        
        <div className="grid gap-4">
          {workouts && workouts.length > 0 ? (
            workouts.map((w) => (
              <div key={w._id} className="bg-slate-900/60 p-5 rounded-3xl border border-slate-800 flex justify-between items-center hover:border-cyan-500/30 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="bg-cyan-500/10 p-3 rounded-2xl text-cyan-400">🔥</div>
                  <div>
                    <span className="font-bold text-lg block text-slate-200">{w.activity}</span>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                      {new Date(w.date).toLocaleDateString('th-TH')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    {/* เปลี่ยนจากการคูณ 7 เป็นการโชว์ค่า caloriesBurned จาก Database */}
                    <p className="font-black text-cyan-400 text-xl">-{w.caloriesBurned || 0} <span className="text-[10px]">KCAL</span></p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase">{w.duration} min</p>
                  </div>
                  <button 
                    onClick={() => handleDeleteWorkout(w._id)} 
                    className="text-slate-700 hover:text-red-500 hover:bg-red-500/10 p-3 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-16 bg-slate-900/30 rounded-[40px] border-2 border-dashed border-slate-800">
              <p className="text-slate-600 font-bold uppercase tracking-widest text-sm">No activities found. Start exercising!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;