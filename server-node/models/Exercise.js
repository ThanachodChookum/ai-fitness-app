const mongoose = require('mongoose'); // ✅ ห้ามลืมบรรทัดนี้เด็ดขาด

const ExerciseSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    activity: { type: String, required: true },
    duration: { type: Number, required: true },
    caloriesBurned: { type: Number, required: true },
    date: { type: Date, default: Date.now }
}, { collection: 'workouts' }); // ✅ บังคับให้ใช้ตาราง workouts ตามที่คุณต้องการ

module.exports = mongoose.model('Exercise', ExerciseSchema);