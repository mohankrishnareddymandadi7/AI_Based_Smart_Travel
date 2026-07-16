# AI-Based Smart Travel & Traffic Analysis System

<div align="center">

![AI Smart Traffic](https://img.shields.io/badge/AI-Smart%20Traffic%20System-blue?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-18+-green?style=for-the-badge&logo=node.js)
![React](https://img.shields.io/badge/React-18-blue?style=for-the-badge&logo=react)
![Python](https://img.shields.io/badge/Python-3.10+-yellow?style=for-the-badge&logo=python)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?style=for-the-badge&logo=mongodb)
![Docker](https://img.shields.io/badge/Docker-Compose-blue?style=for-the-badge&logo=docker)

**A production-ready enterprise-grade AI-powered travel and traffic analysis platform with real-time predictions, vehicle detection, weather integration, and intelligent route planning.**

</div>

---

## 🌟 Features

- 🔐 **JWT Authentication** — Secure register/login with access + refresh token rotation
- 🗺️ **Interactive Maps** — Leaflet.js with OpenStreetMap, route planning via OSRM
- 🚦 **Traffic Prediction** — Machine learning (Random Forest) congestion forecasting
- 🌤️ **Weather Integration** — Real-time and 5-day forecasts via OpenWeatherMap
- 🚗 **Vehicle Detection** — YOLOv8 + OpenCV vehicle counting from uploaded images
- 📊 **Analytics Dashboard** — Chart.js visualizations for traffic trends and vehicle data
- 👤 **User Profiles** — Avatar upload, password management, preference settings
- 🛡️ **Admin Panel** — User management, system stats, live log viewer
- 🔔 **Notifications** — In-app notification system with read/unread status
- 🐳 **Docker Ready** — Full containerization with Nginx reverse proxy

---

## 🏗️ Architecture

```
client (React)  ──►  Nginx  ──►  server (Express)  ──►  MongoDB Atlas
                              ──►  ai-service (Flask)
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.10+
- MongoDB Atlas account
- Docker & Docker Compose (optional)

### 1. Clone and Setup

```bash
git clone https://github.com/your-username/AI-Smart-Traffic-System.git
cd AI-Smart-Traffic-System
cp .env.example .env
# Fill in your values in .env
```

### 2. Start with Docker Compose (Recommended)

```bash
docker-compose up --build
```

App will be available at `http://localhost:80`

### 3. Start Manually

**Backend:**
```bash
cd server
npm install
npm run dev
```

**Frontend:**
```bash
cd client
npm install
npm start
```

**AI Service:**
```bash
cd ai-service
pip install -r requirements.txt
python app.py
```

---

## 📁 Project Structure

```
AI-Smart-Traffic-System/
├── client/          # React.js frontend
├── server/          # Node.js/Express backend
├── ai-service/      # Python ML microservice
├── docker/          # Dockerfiles & Nginx config
├── docs/            # Documentation
├── .env.example     # Environment variable template
└── docker-compose.yml
```

---

## 🌐 API Documentation

See [docs/API.md](docs/API.md) for the complete REST API reference.

---

## 🔑 Environment Variables

Copy `.env.example` to `.env` and configure:

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_ACCESS_SECRET` | JWT access token secret (min 32 chars) |
| `JWT_REFRESH_SECRET` | JWT refresh token secret (min 32 chars) |
| `OPENWEATHER_API_KEY` | OpenWeatherMap API key |
| `AI_SERVICE_URL` | Python AI microservice URL |
| `CLIENT_URL` | Frontend URL for CORS |

---

## 🧪 Testing

```bash
# Backend tests
cd server && npm test

# Frontend tests
cd client && npm test
```

---

## 🐳 Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for detailed deployment guides:
- **Frontend**: Vercel
- **Backend**: Render
- **Database**: MongoDB Atlas
- **AI Service**: Docker on any VPS

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 👥 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request
