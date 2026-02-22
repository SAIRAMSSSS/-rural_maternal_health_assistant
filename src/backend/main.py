"""
MAMA-SAFE Backend API
FastAPI server for maternal health risk assessment
Optimized for edge deployment with fallback mechanisms
"""

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict
import sqlite3
import json
import hashlib
from datetime import datetime
import os
from contextlib import contextmanager

# Model inference imports
try:
    from llama_cpp import Llama
except ImportError:
    Llama = None
    print("Warning: llama-cpp-python not found. Running in fallback mode.")

import numpy as np

app = FastAPI(
    title="MAMA-SAFE API",
    description="Maternal health risk assessment using MedGemma",
    version="1.0.0"
)

# CORS Setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Constants
DB_PATH = "assessments.db"

CLINICAL_PROMPT = """You are an expert obstetrician and maternal health specialist. 
Assess the maternal health risk based on the following patient data:

Age: {age}
Gestational Age: {gestational_age} weeks
Parity: {parity}
Blood Pressure: {bp}
Heart Rate: {heart_rate}
reported Symptoms: {symptoms}
Medical History: {history}
Fetal Movement: {fetal_movement}

Provide a risk assessment in JSON format with the following keys:
- risk_score (0-100)
- risk_level (LOW, MEDIUM, HIGH, CRITICAL)
- immediate_action
- recommendations (list of strings)
- confidence (0.0-1.0)
- red_flags (list of strings)
- patient_friendly_explanation

Response:
"""

# Database Initialization
def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS patients (
            id TEXT PRIMARY KEY,
            encrypted_data TEXT
        )
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS assessments (
            id TEXT PRIMARY KEY,
            patient_id TEXT,
            risk_score REAL,
            risk_level TEXT,
            recommendations TEXT,
            raw_output TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(patient_id) REFERENCES patients(id)
        )
    """)
    conn.commit()
    conn.close()

# Initialize DB on start
init_db()

# Models
class PatientData(BaseModel):
    age: int = Field(..., ge=10, le=60)
    gestational_age_weeks: int = Field(..., ge=0, le=45)
    parity: int = Field(0, ge=0)
    systolic_bp: Optional[int] = None
    diastolic_bp: Optional[int] = None
    heart_rate: Optional[int] = None
    symptoms: List[str] = []
    medical_history: List[str] = []
    fetal_movement: Optional[str] = None

class RiskAssessment(BaseModel):
    risk_score: float
    risk_level: str
    immediate_action: str
    recommendations: List[str]
    confidence: float
    red_flags: List[str]
    patient_friendly_explanation: str

# Model initialization (lazy loading for memory efficiency)
_model = None

def get_model():
    """Load quantized MedGemma model"""
    global _model
    if Llama is None:
        return None

    if _model is None:
        model_path = "models/medgemma-4b-it-q4_k_m.gguf"
        if not os.path.exists(model_path):
            print(f"Model not found at {model_path}. Using fallback mode.")
            return None
            
        print("Loading MedGemma-4B-IT (quantized)...")
        try:
            _model = Llama(
                model_path=model_path,
                n_ctx=4096,
                n_threads=4,  # Optimize for Raspberry Pi 5
                n_batch=512,
                verbose=False
            )
            print("Model loaded successfully")
        except Exception as e:
            print(f"Failed to load model: {e}")
            return None
    return _model

def fallback_risk_assessment(data: PatientData) -> RiskAssessment:
    """Rule-based fallback for safety"""
    score = 0
    red_flags = []

    # Age risks
    if data.age < 18 or data.age > 35:
        score += 15
        red_flags.append("Advanced maternal age or adolescent pregnancy")

    # BP risks (preeclampsia indicators)
    if data.systolic_bp and data.systolic_bp >= 140:
        score += 25
        red_flags.append("Hypertension (systolic > 140)")
    if data.diastolic_bp and data.diastolic_bp >= 90:
        score += 25
        red_flags.append("Hypertension (diastolic > 90)")

    # Symptom analysis
    high_risk_symptoms = ["severe headache", "vision changes", "chest pain", "bleeding", "decreased fetal movement"]
    for symptom in data.symptoms:
        if any(hrs in symptom.lower() for hrs in high_risk_symptoms):
            score += 20
            red_flags.append(f"High-risk symptom: {symptom}")

    # History
    if "preeclampsia" in [h.lower() for h in data.medical_history]:
        score += 15
        red_flags.append("History of preeclampsia")

    risk_level = "LOW" if score < 30 else "MEDIUM" if score < 60 else "HIGH" if score < 80 else "CRITICAL"

    return RiskAssessment(
        risk_score=min(score, 100),
        risk_level=risk_level,
        immediate_action="Refer to hospital immediately" if score > 70 else "Schedule follow-up within 1 week",
        recommendations=["Monitor blood pressure daily", "Rest and hydration"] if score < 60 else ["Immediate specialist referral"],
        confidence=0.7,
        red_flags=red_flags,
        patient_friendly_explanation="Some risk factors detected based on standard clinical guidelines. Please follow recommendations closely."
    )

def calculate_risk_score(data: PatientData) -> RiskAssessment:
    """Run MedGemma inference for risk assessment"""
    
    # Check if model is available
    model = get_model()
    if model is None:
        return fallback_risk_assessment(data)

    # Format inputs
    bp = f"{data.systolic_bp}/{data.diastolic_bp}" if data.systolic_bp and data.diastolic_bp else "Unknown"

    prompt = CLINICAL_PROMPT.format(
        age=data.age,
        gestational_age=data.gestational_age_weeks,
        parity=data.parity,
        bp=bp,
        heart_rate=data.heart_rate or "Unknown",
        symptoms=", ".join(data.symptoms) if data.symptoms else "None reported",
        history=", ".join(data.medical_history) if data.medical_history else "None",
        fetal_movement=data.fetal_movement or "Unknown"
    )

    # Run inference
    response = model(
        prompt,
        max_tokens=1024,
        temperature=0.1,  # Low temperature for clinical precision
        stop=["}"],
        echo=False
    )

    # Parse JSON response
    try:
        output = response['choices'][0]['text']
        # Extract JSON if wrapped in markdown
        if "```json" in output:
            output = output.split("```json")[1].split("```")[0]
        elif "```" in output:
            output = output.split("```")[1].split("```")[0]

        result = json.loads(output.strip() + "}")

        return RiskAssessment(
            risk_score=result.get("risk_score", 50.0),
            risk_level=result.get("risk_level", "MEDIUM"),
            immediate_action=result.get("immediate_action", "Continue routine monitoring"),
            recommendations=result.get("recommendations", []),
            confidence=result.get("confidence", 0.8),
            red_flags=result.get("red_flags", []),
            patient_friendly_explanation=result.get("patient_friendly_explanation", "")
        )
    except Exception as e:
        print(f"Parsing error: {e}")
        # Fallback to rule-based if model fails
        return fallback_risk_assessment(data)

@app.post("/assess", response_model=RiskAssessment)
async def assess_patient(data: PatientData):
    """Main endpoint for maternal risk assessment"""
    try:
        result = calculate_risk_score(data)

        # Save to database (encrypted)
        patient_id = hashlib.sha256(f"{data.age}{data.gestational_age_weeks}{datetime.now()}".encode()).hexdigest()[:16]

        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()

        # Encrypt patient data (simplified - use proper encryption in production)
        encrypted_data = hashlib.sha256(json.dumps(data.dict()).encode()).hexdigest()

        cursor.execute(
            "INSERT INTO patients (id, encrypted_data) VALUES (?, ?)",
            (patient_id, encrypted_data)
        )

        cursor.execute(
            """INSERT INTO assessments 
               (id, patient_id, risk_score, risk_level, recommendations, raw_output) 
               VALUES (?, ?, ?, ?, ?, ?)""",
            (
                hashlib.sha256(f"{patient_id}{datetime.now()}".encode()).hexdigest()[:16],
                patient_id,
                result.risk_score,
                result.risk_level,
                json.dumps(result.recommendations),
                json.dumps(result.dict())
            )
        )

        conn.commit()
        conn.close()

        return result

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model_loaded": _model is not None,
        "timestamp": datetime.now().isoformat(),
        "version": "1.0.0"
    }

@app.get("/stats")
async def get_stats():
    """Get usage statistics (for dashboard)"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("SELECT COUNT(*) FROM assessments")
    total = cursor.fetchone()[0]

    cursor.execute("SELECT risk_level, COUNT(*) FROM assessments GROUP BY risk_level")
    risk_distribution = dict(cursor.fetchall())

    conn.close()

    return {
        "total_assessments": total,
        "risk_distribution": risk_distribution,
        "last_updated": datetime.now().isoformat()
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
