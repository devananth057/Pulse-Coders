# 🚨 CivicPulse

## AI-Powered Civic Complaint Management Platform

CivicPulse is an AI-powered civic complaint-management platform that connects **citizens, department heads, field workers, and administrators** through a unified system.

Citizens can report civic issues related to **electricity, water, sanitation, and roads** using text or voice. The system uses AI to detect potential duplicate complaints using **text similarity, GPS proximity, and image similarity**.

---

## 🎯 Problem Statement

Citizens often report the same civic issue multiple times, resulting in:

- Duplicate complaints
- Increased workload for municipal departments
- Delayed issue resolution
- Difficulty prioritizing complaints
- Lack of transparency
- Communication barriers for citizens who prefer voice reporting

CivicPulse addresses these problems through an **AI-powered, multimodal civic grievance management platform**.

---

# 💡 How CivicPulse Works

```text
Citizen
   ↓
Submit Complaint
   ↓
AI Duplicate Detection
   ↓
Department Head
   ↓
Field Worker
   ↓
Upload Resolution Image
   ↓
Citizen Verification
   ↓
 ┌───────────────┐
 │               │
Approve        Reject
 │               │
 ↓               ↓
Resolved       Reopened
✨ Key Features
👤 Citizen Portal
Citizen registration and login
OTP verification
File civic complaints
Text-based complaints
Voice-based complaints
Upload complaint images
Location-based reporting
Complaint history
Search and filtering
Live complaint status tracking
View resolution images
Approve completed work
Reject and reopen complaints
🤖 AI Duplicate Complaint Detection

CivicPulse checks whether a newly submitted complaint may already exist.

The system considers:

Complaint type
Description similarity
GPS proximity
Image similarity
🎙️ Voice Complaint

Citizens can report complaints using voice.
Voice Recording
      ↓
Whisper Speech Recognition
      ↓
Text Conversion
      ↓
Complaint Processing
🏢 Department Management

Supported departments:

Department	Department Head	Field Worker
⚡ Electricity	Electricity Head	Electricity Field Worker
💧 Water	Water Head	Water Field Worker
🧹 Sanitation	Sanitation Head	Sanitation Field Worker
🛣️ Roads	Roads Head	Roads Field Worker
👨‍🔧 Field Worker Workflow
Assigned Complaint
       ↓
Perform Field Work
       ↓
Upload Resolution Image
       ↓
Submit for Verification
👨‍💼 Administrator

The administrator can:

Monitor complaints
Manage citizens
Manage staff
Manage departments
View analytics
Monitor system performance
🔄 Complaint Lifecycle
SUBMITTED
    ↓
IN PROGRESS
    ↓
VERIFICATION
    ↓
RESOLVED
If the citizen rejects the resolution:

VERIFICATION
      ↓
   REOPENED
   Statuses
Status	Meaning
submitted	Complaint has been submitted
in_progress	Department/field worker is working on it
verification	Resolution is waiting for citizen verification
resolved	Citizen approved the resolution
reopened	Citizen rejected the resolution
🧠 AI Architecture
                    CivicPulse
                        │
          ┌─────────────┴─────────────┐
          │                           │
     Next.js Frontend           Node.js Backend
                                      │
                         ┌────────────┴────────────┐
                         │                         │
                    Duplicate AI              Voice AI
                         │                         │
                      FastAPI                   FastAPI
                         │                         │
                ┌────────┼────────┐              │
                │        │        │              │
              Text      GPS     Image          Whisper
                │        │        │              │
                └────────┴────────┘              │
                         │                        │
                         └──────────┬─────────────┘
                                    ↓
                           Complaint Processing
🛠️ Technology Stack
Frontend
Next.js
React
TypeScript
Tailwind CSS
shadcn/ui
React Hook Form
Zod
Recharts
Lucide React
Backend
Node.js
Express.js
MongoDB
Mongoose
Multer
Axios
CORS
AI
Python
FastAPI
Scikit-learn
TF-IDF
Cosine Similarity
NLTK
GPS distance analysis
OpenCLIP
Whisper

Pulse-Coders/
│
├── ai/
│   ├── duplicate_ai/
│   │   ├── app.py
│   │   ├── config.py
│   │   ├── duplicate_detector.py
│   │   ├── gps_utils.py
│   │   ├── image_model.py
│   │   ├── image_utils.py
│   │   ├── preprocess.py
│   │   └── requirements.txt
│   │
│   └── Voice_to_text/
│       ├── app.py
│       ├── classifier.py
│       ├── cleaner.py
│       ├── config.py
│       ├── processor.py
│       ├── speech.py
│       └── requirements.txt
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   │   ├── admin/
│   │   │   ├── citizen/
│   │   │   ├── dept/
│   │   │   ├── field/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── components/
│   │   ├── lib/
│   │   └── types/
│   ├── package.json
│   └── package-lock.json
│
└── .gitignore

⚙️ Installation
1. Clone Repository
git clone https://github.com/devananth057/Pulse-Coders.git
cd Pulse-Coders
2. Frontend

Open a terminal:

cd frontend
npm install
npm run dev

Frontend:

http://localhost:3000
3. Backend

Open another terminal:

cd backend
npm install
node server.js

Backend:

http://localhost:5000
4. Voice AI

Open another terminal:

cd ai/Voice_to_text
pip install -r requirements.txt
uvicorn app:app --reload --port 8001

Voice AI:

http://127.0.0.1:8001
5. Duplicate AI

Open another terminal:

cd ai/duplicate_ai
pip install -r requirements.txt
uvicorn app:app --reload --port 8002

Duplicate AI:

http://127.0.0.1:8002
🔌 Service Ports
Service	Port
Frontend	3000
Backend	5000
Voice AI	8001
Duplicate AI	8002

🔐 Environment Variables

Create a .env file inside the backend folder.

PORT=5000


MONGODB_URI=your_mongodb_connection_string


DUPLICATE_AI_URL=http://127.0.0.1:8002


VOICE_AI_URL=http://127.0.0.1:8001


JWT_SECRET=your_jwt_secret


GROQ_API_KEY=your_groq_api_key


EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key

Never commit your real .env file, MongoDB credentials, or API keys to GitHub.

🧪 Demo Accounts
Citizen
Email: priya@example.com
Password: Citizen@1
Administrator
Email: admin@civicpulse.gov
Password: Admin@2026
Department Heads
Electricity
Email: elec@civicpulse.gov
Password: Staff@2026
Water
Email: water@civicpulse.gov
Password: Staff@2026
Sanitation
Email: sanitation@civicpulse.gov
Password: Staff@2026
Roads
Email: roads@civicpulse.gov
Password: Staff@2026
Field Workers
Electricity
Email: field.elec@civicpulse.gov
Password: Staff@2026
Water
Email: field.water@civicpulse.gov
Password: Staff@2026
Sanitation
Email: field.sanitation@civicpulse.gov
Password: Staff@2026
Roads
Email: field.roads@civicpulse.gov
Password: Staff@2026

These accounts are for local demonstration and testing.

🧪 Complete Demo Flow
1. Citizen

Login as:

priya@example.com

Create a complaint with:

Title
Description
Department
Location
Image
2. Duplicate AI

The complaint is processed by the backend and checked against existing complaints using:

Text Similarity
       +
GPS Proximity
       +
Image Similarity
3. Department Head

Login as the relevant department head.

Example:

elec@civicpulse.gov

Start the complaint.

SUBMITTED
     ↓
IN PROGRESS
4. Field Worker

Login as the corresponding field worker.

Example:

field.elec@civicpulse.gov

Upload the completed-work image.

IN PROGRESS
     ↓
VERIFICATION
5. Citizen Verification

Citizen reviews the resolution.

If approved:

VERIFICATION
      ↓
   APPROVE
      ↓
   RESOLVED

If rejected:

VERIFICATION
      ↓
    REJECT
      ↓
   REOPENED
📊 Analytics

The administrator dashboard provides:

Department complaint load
Complaint status distribution
Filed vs resolved trends
Priority distribution
Complaint statistics
Department monitoring
🔮 Future Enhancements
Real municipal authentication
SMS/WhatsApp notifications
Live field-worker GPS tracking
Multilingual voice complaints
Advanced semantic embeddings
Improved image duplicate detection
Automatic complaint prioritization
SLA monitoring
Predictive complaint analytics
Mobile application
Cloud deployment
🏆 Project Highlights

CivicPulse combines:

AI + Voice + GPS + Image Analysis + Workflow Automation

to create a unified civic grievance platform.

The platform aims to:

Reduce duplicate complaints
Improve municipal efficiency
Speed up complaint resolution
Increase transparency
Improve accessibility
Give citizens control over resolution verification
👨‍💻 Team
Pulse Coders

Built as a collaborative project for hackathons, innovation challenges, and smart-city applications.

📜 License

This project is intended for educational, research, and hackathon purposes.



### Then save and push


If you are editing the **root** file:


```text
PULSE CODERS/
└── README.md   ← paste the above here

Then run:

git add README.md
git commit -m "Update CivicPulse README"
git push