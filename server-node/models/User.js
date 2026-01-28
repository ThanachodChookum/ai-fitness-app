const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  // ใช้เก็บ Gmail ตามที่คุณต้องการ
  username: { 
    type: String, 
    required: true, 
    unique: true,
    lowercase: true 
  },
  password: { 
    type: String, 
    required: true 
  },
  // ข้อมูลส่วนตัวที่เพิ่มมาใหม่
  fullName: { 
    type: String, 
    required: true 
  },
  age: { 
    type: Number, 
    required: true 
  },
  goal: { 
    type: String, 
    enum: ['lose_weight', 'build_muscle', 'healthy', ''], // บังคับค่าตามที่เลือกจากหน้าบ้าน
    default: 'healthy'
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('User', userSchema);