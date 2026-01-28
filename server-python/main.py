import os
import re
import google.generativeai as genai
from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

# --- 1. Data Schemas ---
class FoodData(BaseModel):
    food_name: str

class BodyData(BaseModel):
    weight: float
    height: float

# เพิ่ม Schema สำหรับการออกกำลังกาย
class ExerciseData(BaseModel):
    activity: str
    duration: int  # นาที

# --- 2. AI Model Setup ---
api_key = os.getenv("GEMINI_API_KEY")
genai.configure(api_key=api_key)

def get_working_model():
    try:
        available_models = [m.name for m in genai.list_models() if 'generateContent' in m.supported_generation_methods]
        print(f"DEBUG: Available models: {available_models}")
        
        targets = ['models/gemini-1.5-flash', 'models/gemini-pro', 'gemini-1.5-flash']
        for target in targets:
            if target in available_models:
                print(f"✅ Selected Model: {target}")
                return genai.GenerativeModel(target)
        if available_models:
            return genai.GenerativeModel(available_models[0])
    except Exception as e:
        print(f"⚠️ Model Discovery Error: {e}")
    return genai.GenerativeModel('gemini-pro')

model = get_working_model()

# --- 3. API Routes ---

# วิเคราะห์อาหาร (ของเดิม)
@app.post("/ai-analyze-food")
async def analyze_food(data: FoodData):
    water_keywords = ["น้ำ", "water", "น้ำเปล่า"]
    if any(word in data.food_name.lower() for word in water_keywords):
        return {"food": data.food_name, "estimated_calories": 0}

    prompt = f"How many calories are in 1 serving of '{data.food_name}'? Respond with ONLY the integer number."
    try:
        response = model.generate_content(prompt)
        raw_text = response.text.strip()
        match = re.search(r'\d+', raw_text)
        calories = int(match.group()) if match else 250
        print(f"🍴 Food AI: {data.food_name} -> {calories} kcal")
        return {"food": data.food_name, "estimated_calories": calories}
    except Exception as e:
        print(f"❌ Food AI Error: {e}")
        return {"food": data.food_name, "estimated_calories": 150}

# ✅ วิเคราะห์การออกกำลังกาย (เพิ่มใหม่)
@app.post("/ai-analyze-exercise")
async def analyze_exercise(data: ExerciseData):
    # Prompt ให้ AI คำนวณแคลอรี่ที่เผาผลาญตามประเภทกิจกรรมและเวลา
    prompt = f"Estimate calories burned for a person doing '{data.activity}' for {data.duration} minutes. Respond with ONLY the integer number."
    try:
        response = model.generate_content(prompt)
        raw_text = response.text.strip()
        
        match = re.search(r'\d+', raw_text)
        burned = int(match.group()) if match else (data.duration * 5) # Default: นาทีละ 5 kcal
        
        print(f"🔥 Exercise AI: {data.activity} ({data.duration} min) -> {burned} kcal")
        return {"activity": data.activity, "burned": burned}
    except Exception as e:
        print(f"❌ Exercise AI Error: {e}")
        # กรณี AI พัง ให้ใช้สูตรคำนวณพื้นฐาน (นาทีละ 5 แคลอรี่)
        return {"activity": data.activity, "burned": (data.duration * 5)}

# คำนวณ BMI (ของเดิม)
@app.post("/calculate")
async def calculate_bmi(data: BodyData):
    if data.height <= 0: return {"error": "Invalid height"}
    h_m = data.height / 100
    bmi = round(data.weight / (h_m * h_m), 2)
    return {"bmi": bmi, "category": "Normal" if 18.5 <= bmi <= 24.9 else "Other"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)