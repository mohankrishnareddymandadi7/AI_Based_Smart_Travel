# Deployment Guide — AI Smart Traffic System

## Architecture

```
Client (Vercel) → Nginx → Server (Render) → MongoDB Atlas
                        → AI Service (Docker VPS)
```

---

## 1. MongoDB Atlas Setup

1. Create account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free M0 cluster
3. Add database user (save credentials)
4. Whitelist IP: `0.0.0.0/0` (for Render)
5. Get connection string:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/smart_traffic_db
   ```

---

## 2. Backend Deployment (Render)

1. Push your `server/` code to GitHub
2. Create account at [render.com](https://render.com)
3. New → Web Service → Connect GitHub repo
4. Settings:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Environment**: Node
5. Add Environment Variables (from `.env.example`):
   ```
   NODE_ENV=production
   MONGO_URI=mongodb+srv://...
   JWT_ACCESS_SECRET=<strong-random-32-char-string>
   JWT_REFRESH_SECRET=<strong-random-32-char-string>
   CLIENT_URL=https://your-app.vercel.app
   OPENWEATHER_API_KEY=<your-key>
   AI_SERVICE_URL=https://your-ai-service-url
   ```
6. Deploy

---

## 3. Frontend Deployment (Vercel)

1. Push your `client/` code to GitHub
2. Create account at [vercel.com](https://vercel.com)
3. Import GitHub repository
4. Settings:
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `build`
5. Add Environment Variables:
   ```
   REACT_APP_API_URL=https://your-render-app.onrender.com
   ```
6. Deploy

---

## 4. AI Service Deployment (Docker on VPS)

### Option A: Any VPS (DigitalOcean, AWS EC2, etc.)

```bash
# On your VPS
git clone <your-repo>
cd AI-Smart-Traffic-System

# Build and run AI service
docker build -f docker/ai.Dockerfile -t smart-traffic-ai .
docker run -d \
  --name smart-traffic-ai \
  -p 8000:8000 \
  -v $(pwd)/ai-service/model:/app/model \
  --restart unless-stopped \
  smart-traffic-ai
```

### Option B: Full Docker Compose

```bash
# Copy and configure environment
cp .env.example .env
# Edit .env with your values

# Build and start all services
docker-compose up --build -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

---

## 5. Train the AI Model

```bash
# Local training
cd ai-service
pip install -r requirements.txt
python model/train_model.py
# Creates: model/traffic_model.pkl
```

---

## 6. Database Seeding

```bash
cd server
npm install
MONGO_URI=<your-uri> node database/seedData.js
```

Seed credentials:
- Admin: `admin@smarttraffic.com` / `Admin@1234`
- User: `demo@smarttraffic.com` / `Demo@1234`

---

## 7. Local Development

```bash
# Terminal 1: Backend
cd server && npm install && npm run dev

# Terminal 2: Frontend
cd client && npm install && npm start

# Terminal 3: AI Service
cd ai-service
pip install -r requirements.txt
python model/train_model.py  # Only first time
python app.py
```

Access:
- Frontend: http://localhost:3000
- Backend:  http://localhost:5000
- AI:       http://localhost:8000

---

## 8. Environment Variables Reference

See `.env.example` for the complete list with descriptions.

> **Important**: Never commit your `.env` file. Use environment-specific secrets management in production.
