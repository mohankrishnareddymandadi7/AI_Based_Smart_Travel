# API Documentation — AI Smart Traffic System

## Base URL
- **Development**: `http://localhost:5000/api`
- **Production**:  `https://your-render-app.onrender.com/api`

## Authentication
All protected routes require: `Authorization: Bearer <accessToken>`

---

## Auth Routes `/api/auth`

| Method | Endpoint       | Auth     | Description                    |
|--------|----------------|----------|--------------------------------|
| POST   | /register      | Public   | Register new user              |
| POST   | /login         | Public   | Login and receive tokens       |
| POST   | /refresh       | Public   | Refresh access token           |
| POST   | /logout        | Private  | Revoke refresh token           |
| POST   | /logout-all    | Private  | Revoke all user tokens         |
| GET    | /me            | Private  | Get current user               |

### POST /register
```json
{ "name": "John Doe", "email": "john@example.com", "password": "Pass@1234", "confirmPassword": "Pass@1234" }
```

### POST /login
```json
{ "email": "john@example.com", "password": "Pass@1234" }
```
**Response:**
```json
{ "success": true, "data": { "user": {...}, "accessToken": "eyJ...", "refreshToken": "eyJ..." } }
```

---

## Traffic Routes `/api/traffic`

| Method | Endpoint    | Auth    | Description              |
|--------|-------------|---------|--------------------------|
| POST   | /predict    | Private | Run traffic prediction   |
| GET    | /levels     | Private | Traffic level enum table |

### POST /predict
```json
{ "lat": 17.385, "lng": 78.4867, "locationName": "Hyderabad" }
```

---

## Weather Routes `/api/weather`

| Method | Endpoint    | Auth    | Description        |
|--------|-------------|---------|--------------------|
| GET    | /current    | Private | Current weather    |
| GET    | /forecast   | Private | 5-day forecast     |

**Query params**: `?lat=17.385&lng=78.4867`

---

## Routes `/api/routes`

| Method | Endpoint     | Auth    | Description           |
|--------|--------------|---------|-----------------------|
| GET    | /calculate   | Private | Calculate OSRM route  |
| GET    | /geocode     | Private | Geocode address       |
| GET    | /reverse     | Private | Reverse geocode       |
| GET    | /saved       | Private | Saved routes list     |

**Calculate params**: `?originLat=&originLng=&destLat=&destLng=`
**Geocode params**: `?q=Hyderabad`

---

## History Routes `/api/history`

| Method | Endpoint | Auth    | Description             |
|--------|----------|---------|-------------------------|
| GET    | /        | Private | Paginated history       |
| GET    | /:id     | Private | Single prediction       |
| DELETE | /:id     | Private | Delete prediction       |
| DELETE | /        | Private | Clear all history       |

**Pagination params**: `?page=1&limit=10&trafficLevel=2`

---

## Detection Routes `/api/detection`

| Method | Endpoint  | Auth    | Description              |
|--------|-----------|---------|--------------------------|
| POST   | /upload   | Private | Upload image for YOLO    |
| GET    | /results  | Private | Detection history        |
| GET    | /:id      | Private | Single detection result  |

**Upload**: `multipart/form-data`, field: `image`

---

## Analytics Routes `/api/analytics`

| Method | Endpoint         | Auth    | Description              |
|--------|------------------|---------|--------------------------|
| GET    | /summary         | Private | User analytics summary   |
| GET    | /traffic-trends  | Private | Day-by-day trends        |
| GET    | /vehicle-stats   | Private | Vehicle class totals     |
| GET    | /hourly          | Private | Hourly breakdown         |

---

## Dashboard Routes `/api/dashboard`

| Method | Endpoint                    | Auth    | Description         |
|--------|-----------------------------|---------|---------------------|
| GET    | /stats                      | Private | Dashboard stats     |
| GET    | /notifications              | Private | Unread notifications|
| PUT    | /notifications/:id/read     | Private | Mark one read       |
| PUT    | /notifications/read-all     | Private | Mark all read       |

---

## Profile Routes `/api/profile`

| Method | Endpoint   | Auth    | Description       |
|--------|------------|---------|-------------------|
| GET    | /          | Private | Get profile       |
| PUT    | /          | Private | Update profile    |
| PUT    | /password  | Private | Change password   |
| PUT    | /avatar    | Private | Upload avatar     |

---

## Admin Routes `/api/admin` *(Admin only)*

| Method | Endpoint     | Auth  | Description          |
|--------|--------------|-------|----------------------|
| GET    | /users       | Admin | List all users       |
| GET    | /users/:id   | Admin | Single user + stats  |
| PUT    | /users/:id   | Admin | Update role/status   |
| DELETE | /users/:id   | Admin | Delete user + data   |
| GET    | /stats       | Admin | System-wide stats    |
| GET    | /logs        | Admin | Application logs     |

---

## Standard Response Format

```json
{
  "success": true | false,
  "message": "Human-readable message",
  "data": { ... } | null,
  "errors": [ { "msg": "...", "param": "..." } ],
  "meta": { "total": 100, "page": 1, "limit": 10, "totalPages": 10 }
}
```

## Error Codes

| Code | Meaning                          |
|------|----------------------------------|
| 400  | Bad request / validation failed  |
| 401  | Unauthorized / token invalid     |
| 403  | Forbidden / insufficient role    |
| 404  | Resource not found               |
| 409  | Conflict (duplicate email, etc.) |
| 413  | File too large                   |
| 422  | Unprocessable entity (validation)|
| 429  | Rate limit exceeded              |
| 500  | Internal server error            |
| 503  | AI service unavailable           |
