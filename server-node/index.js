require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('./models/User'); 
const Exercise = require('./models/Exercise'); 

const app = express();
app.use(cors()); 
app.use(express.json());

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fitness_app')
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => console.log("❌ DB Error:", err));

// --- Food Model ---
const foodSchema = new mongoose.Schema({ 
    userId: { type: String, required: true },
    food: String, 
    estimated_calories: Number, 
    date: { type: Date, default: Date.now } 
}, { collection: 'foods' });

const Food = mongoose.model('Food', foodSchema);

// --- Auth API ---
app.post('/api/login', async (req, res) => {
    const user = await User.findOne({ username: req.body.username });
    if (user && await bcrypt.compare(req.body.password, user.password)) {
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || "SECRET", { expiresIn: '1h' });
        res.json({ 
            token, 
            userId: user._id, // ✅ ส่งกลับไปให้ Frontend เก็บใน localStorage
            username: user.username,
            fullName: user.fullName 
        });
    } else res.status(401).send("Fail");
});

// --- EXERCISE API ---
app.get('/api/exercises', async (req, res) => {
    try {
        const { userId } = req.query; 
        const filter = userId ? { userId } : {};
        const exercises = await Exercise.find(filter).sort({ date: -1 });
        res.json(exercises);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/exercises', async (req, res) => {
    try {
        const { activity, duration, caloriesBurned, userId } = req.body;
        if (!userId) return res.status(400).json({ error: "Missing userId" });
        const newEx = new Exercise({ activity, duration, caloriesBurned, userId });
        await newEx.save();
        res.json(newEx);
    } catch (err) { res.status(500).json({ error: "Cannot save" }); }
});

app.delete('/api/exercises/:id', async (req, res) => {
    try {
        await Exercise.findByIdAndDelete(req.params.id);
        res.json({ message: "Deleted" });
    } catch (err) { res.status(500).send("Error"); }
});

// --- FOOD API ---
app.get('/api/foods', async (req, res) => {
    const { userId } = req.query;
    const filter = userId ? { userId } : {};
    res.json(await Food.find(filter).sort({ date: -1 }));
});

app.post('/api/foods', async (req, res) => {
    const { food, estimated_calories, userId } = req.body;
    const newFood = new Food({ food, estimated_calories, userId });
    await newFood.save();
    res.json(newFood);
});

app.listen(5000, () => console.log("🚀 Server running on port 5000"));