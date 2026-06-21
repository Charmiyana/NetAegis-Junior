# NetAegis Junior — API Documentation

**Base URL**: `http://localhost:5000/api`

All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

---

## Authentication

### POST `/auth/register`
Register a new user account.

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "role": "parent",
  "phone": "+1234567890"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "name": "John Doe", "email": "john@example.com", "role": "parent" },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

### POST `/auth/login`
Authenticate and receive tokens.

**Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": { "id": "...", "name": "John Doe", "role": "parent" },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

### POST `/auth/refresh`
Refresh an expired access token.

**Body:**
```json
{
  "refreshToken": "eyJ..."
}
```

### POST `/auth/logout`
Invalidate refresh token.

**Headers:** `Authorization: Bearer <token>`

### GET `/auth/me`
Get current user profile.

**Headers:** `Authorization: Bearer <token>`

---

## Threat Analysis

### POST `/threats/analyze` 🔒
Analyze text for threats.

**Body:**
```json
{
  "text": "Message text to analyze...",
  "platform": "whatsapp",
  "childId": "optional_child_id"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "...",
    "threatTypes": ["cyberbullying", "harassment"],
    "overallScore": 78,
    "riskLevel": "high",
    "confidence": 0.92,
    "evidence": [
      { "text": "matched phrase", "category": "cyberbullying", "severity": "high" }
    ],
    "explanation": "AI-generated explanation of threats detected...",
    "recommendations": [
      "Talk to your child about the messages",
      "Consider blocking the sender"
    ]
  }
}
```

### GET `/threats/history` 🔒
Get paginated threat history.

**Query:** `?page=1&limit=20&childId=...&riskLevel=high`

### GET `/threats/:id` 🔒
Get detailed threat analysis.

### GET `/threats/stats` 🔒
Get threat statistics.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalThreats": 156,
    "byType": { "cyberbullying": 45, "grooming": 12, "phishing": 23 },
    "byRisk": { "critical": 5, "high": 18, "moderate": 42 },
    "averageScore": 45.2,
    "weeklyTrend": [12, 15, 8, 22, 18, 14, 20]
  }
}
```

---

## Alerts

### GET `/alerts` 🔒
List alerts with filters.

**Query:** `?severity=high&status=active&childId=...&page=1&limit=20`

### GET `/alerts/stats` 🔒
Get alert statistics.

### GET `/alerts/:id` 🔒
Get alert details.

### PUT `/alerts/:id/resolve` 🔒
Resolve an alert.

**Body:**
```json
{
  "notes": "Spoke with child, issue addressed."
}
```

### PUT `/alerts/:id/dismiss` 🔒
Dismiss a false positive.

---

## Content Analysis

### POST `/analysis/screenshot` 🔒
Upload and analyze a screenshot.

**Content-Type:** `multipart/form-data`
**Body:** `file` — Image file (JPEG, PNG, GIF, WebP, max 10MB)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "threats": [...],
    "overallScore": 65,
    "riskLevel": "moderate",
    "explanation": "...",
    "recommendations": [...]
  }
}
```

### POST `/analysis/voice` 🔒
Upload and analyze a voice message.

**Content-Type:** `multipart/form-data`
**Body:** `file` — Audio file (MP3, WAV, OGG, WebM, max 25MB)

### POST `/analysis/text` 🔒
Analyze pasted text.

**Body:**
```json
{
  "text": "Text to analyze..."
}
```

---

## AI Safety Chatbot

### POST `/chatbot/message` 🔒
Send message to AI chatbot.

**Body:**
```json
{
  "message": "What is cyberbullying?",
  "conversationId": "optional_existing_conversation_id"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "response": "Cyberbullying is when someone uses technology to...",
    "conversationId": "..."
  }
}
```

### GET `/chatbot/history` 🔒
Get chat history.

### DELETE `/chatbot/history` 🔒
Clear chat history.

---

## Dashboard

### GET `/dashboard/parent` 🔒
Get parent dashboard data.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "threatsToday": 3,
    "activeAlerts": 2,
    "overallRiskLevel": "moderate",
    "protectedDevices": 4,
    "weeklyTrends": [...],
    "platformBreakdown": [...],
    "recentActivity": [...],
    "childrenSafety": [...]
  }
}
```

### GET `/dashboard/teacher` 🔒
Get teacher dashboard (anonymous aggregated data).

### GET `/dashboard/parent/export` 🔒
Export dashboard data as JSON report.

---

## Emergency SOS

### POST `/sos/trigger` 🔒
Trigger emergency SOS alert.

**Body:**
```json
{
  "childId": "...",
  "location": { "lat": 40.7128, "lng": -74.0060 }
}
```

### GET `/sos/contacts` 🔒
Get emergency contacts.

### PUT `/sos/contacts` 🔒
Update emergency contacts.

---

## Chrome Extension

### POST `/extension/scan`
Scan a message from the browser extension.

**Body:**
```json
{
  "text": "Message text...",
  "platform": "whatsapp",
  "url": "https://web.whatsapp.com"
}
```

### POST `/extension/report`
Report an incident from the extension.

### POST `/extension/batch-scan`
Scan multiple messages at once.

**Body:**
```json
{
  "messages": [
    { "text": "...", "platform": "discord" },
    { "text": "...", "platform": "discord" }
  ]
}
```

### GET `/extension/status`
Check extension connection status.

---

## Learning Hub

### GET `/learning/lessons`
Get all safety lessons.

### GET `/learning/lessons/:id`
Get lesson details.

### GET `/learning/quiz?difficulty=medium`
Get quiz questions.

### POST `/learning/quiz/submit`
Submit quiz answers.

**Body:**
```json
{
  "difficulty": "medium",
  "answers": [
    { "questionId": 1, "answer": "B" },
    { "questionId": 2, "answer": "A" }
  ]
}
```

### GET `/learning/progress` 🔒
Get learning progress.

### GET `/learning/badges` 🔒
Get earned badges.

---

## Error Responses

All errors follow this format:
```json
{
  "success": false,
  "error": {
    "message": "Human-readable error message",
    "code": "ERROR_CODE",
    "statusCode": 400
  }
}
```

### Status Codes
| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

---

## Rate Limits

| Endpoint Group | Limit |
|---------------|-------|
| General | 100 requests / 15 min |
| Authentication | 10 requests / 15 min |
| Analysis | 20 requests / 15 min |
| SOS | 5 requests / 5 min |
