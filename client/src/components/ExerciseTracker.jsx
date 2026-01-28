import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const ExerciseTracker = () => {
    const [activity, setActivity] = useState('');
    const [duration, setDuration] = useState('');
    const [exercises, setExercises] = useState([]);
    const [loading, setLoading] = useState(false);

    // 🛡️ ดึง userId จาก localStorage
    const userId = localStorage.getItem('userId');

    // ฟังก์ชันดึงข้อมูลกิจกรรม
    const fetchExercises = useCallback(async () => {
        if (!userId) {
            console.warn("No userId found");
            return;
        }

        try {
            // ✅ ดึงข้อมูลโดยระบุ userId เพื่อให้ได้ข้อมูลที่ถูกต้องของคนนั้น
            const res = await axios.get(`http://localhost:5000/api/exercises?userId=${userId}`);
            setExercises(res.data || []);
        } catch (err) {
            console.error("Error fetching exercises:", err);
        }
    }, [userId]);

    useEffect(() => {
        fetchExercises();
    }, [fetchExercises]);

    // ฟังก์ชันเพิ่มกิจกรรมใหม่
    const handleAddExercise = async (e) => {
        e.preventDefault();

        if (!activity || !duration) return alert("กรุณากรอกข้อมูลให้ครบ");
        
        if (!userId) {
            return alert("ไม่พบข้อมูลผู้ใช้ กรุณาออกจากระบบแล้วเข้าสู่ระบบใหม่อีกครั้ง");
        }

        setLoading(true);
        try {
            // 1. วิเคราะห์แคลอรี่ผ่าน AI Python
            const aiRes = await axios.post('http://localhost:8000/ai-analyze-exercise', {
                activity, 
                duration: parseInt(duration)
            });

            // ตรวจสอบค่าที่ได้จาก AI (ป้องกันกรณี AI return ค่าแปลกๆ)
            const calories = aiRes.data.burned || 0;

            // 2. บันทึกลง MongoDB (Node.js)
            await axios.post('http://localhost:5000/api/exercises', {
                userId, 
                activity, 
                duration: parseInt(duration),
                caloriesBurned: calories // ✅ ใช้ค่าแคลอรี่ที่คำนวณมา
            });

            // 3. รีเซ็ตฟอร์มและอัปเดตหน้าจอ
            setActivity('');
            setDuration('');
            fetchExercises();
            alert(`บันทึกสำเร็จ! เผาผลาญไป ${calories} kcal`);

        } catch (err) {
            console.error("Add exercise failed:", err);
            alert("วิเคราะห์หรือบันทึกไม่สำเร็จ (ตรวจสอบว่า Server AI ทำงานอยู่หรือไม่)");
        } finally {
            setLoading(false);
        }
    };

    // ฟังก์ชันลบกิจกรรม
    const handleDelete = async (id) => {
        if (window.confirm("ต้องการลบรายการนี้ใช่หรือไม่?")) {
            try {
                await axios.delete(`http://localhost:5000/api/exercises/${id}`);
                fetchExercises(); 
            } catch (err) {
                alert("ลบข้อมูลไม่สำเร็จ");
            }
        }
    };

    // คำนวณยอดรวม (ใช้ toLocaleString เพื่อความสวยงาม)
    const totalBurned = exercises.reduce((sum, item) => sum + (Number(item.caloriesBurned) || 0), 0);

    return (
        <div className="max-w-4xl mx-auto p-4 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h2 className="text-3xl font-black text-amber-500 italic tracking-tighter uppercase">💪 Exercise Tracker</h2>
                    <p className="text-slate-500 text-sm">บันทึกการเผาผลาญพลังงานรายวัน</p>
                </div>
                <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl text-right">
                    <p className="text-xs text-amber-500/60 uppercase font-bold">Total Burned</p>
                    <p className="text-3xl font-black text-amber-500">{totalBurned.toLocaleString()} <span className="text-sm">KCAL</span></p>
                </div>
            </div>

            {/* Input Form */}
            <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-2xl mb-8">
                <form onSubmit={handleAddExercise} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input 
                        type="text" 
                        placeholder="ทำกิจกรรมอะไร? (เช่น วิ่ง)" 
                        value={activity}
                        onChange={(e) => setActivity(e.target.value)}
                        className="w-full bg-slate-800 p-4 rounded-2xl outline-none border border-transparent focus:border-amber-500 transition-all text-white"
                        disabled={loading}
                    />
                    <input 
                        type="number" 
                        placeholder="เวลา (นาที)" 
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className="w-full bg-slate-800 p-4 rounded-2xl outline-none border border-transparent focus:border-amber-500 transition-all text-white"
                        disabled={loading}
                    />
                    <button 
                        type="submit" 
                        disabled={loading}
                        className="bg-amber-500 hover:bg-amber-400 text-black font-black py-4 rounded-2xl shadow-lg shadow-amber-900/20 transition-all disabled:opacity-50"
                    >
                        {loading ? 'ANALYZING...' : 'SAVE ACTIVITY'}
                    </button>
                </form>
            </div>

            {/* List */}
            <div className="space-y-3">
                <h3 className="text-slate-400 font-bold text-sm tracking-widest mb-4 uppercase">Recent Activities</h3>
                {exercises.length > 0 ? exercises.map((ex) => (
                    <div key={ex._id} className="bg-slate-900/50 p-5 rounded-2xl border border-slate-800 flex justify-between items-center hover:border-slate-700 transition-all group">
                        <div className="flex items-center gap-4">
                            <div className="bg-amber-500/10 p-3 rounded-xl text-amber-500 text-xl">🔥</div>
                            <div>
                                <span className="font-bold text-lg block text-slate-200">{ex.activity}</span>
                                <span className="text-xs text-slate-500">
                                    {new Date(ex.date).toLocaleDateString('th-TH')} - {new Date(ex.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center gap-6">
                            <div className="text-right">
                                <p className="font-black text-amber-500 text-xl">-{Number(ex.caloriesBurned).toLocaleString()} <span className="text-xs">kcal</span></p>
                                <p className="text-xs text-slate-500">{ex.duration} mins</p>
                            </div>
                            <button 
                                onClick={() => handleDelete(ex._id)} 
                                className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-rose-500 transition-all p-2 bg-slate-800 rounded-lg"
                                title="ลบรายการ"
                            >
                                🗑️
                            </button>
                        </div>
                    </div>
                )) : (
                    <div className="text-center py-12 border border-dashed border-slate-800 rounded-3xl text-slate-600">
                        <p className="mb-2">ยังไม่มีข้อมูลการออกกำลังกาย</p>
                        <p className="text-xs">เริ่มบันทึกกิจกรรมแรกของคุณได้ด้านบน!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ExerciseTracker;