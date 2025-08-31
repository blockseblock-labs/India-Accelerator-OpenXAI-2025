# Mood Journal API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication

All API requests require authentication except for signup and login endpoints. Include the JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

## Endpoints

### Authentication

#### POST /auth/login
Authenticate user with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe"
  },
  "session": {
    "access_token": "jwt_token",
    "refresh_token": "refresh_token",
    "expires_at": 1638360000
  }
}
```

**Error Response (401):**
```json
{
  "error": "Invalid login credentials"
}
```

#### POST /auth/signup
Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "middleName": "M",
  "lastName": "Doe",
  "phoneNumber": "+1234567890"
}
```

**Response (200):**
```json
{
  "user": {
    "id": "user_id",
    "email": "user@example.com"
  },
  "message": "Success! Please check your email to confirm your sign-up."
}
```

#### POST /auth/logout
Log out the current user.

**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

### Journal

#### GET /journal
Get user's journal entries with pagination.

**Query Parameters:**
- `limit` (optional): Number of entries to return (default: 10, max: 50)
- `offset` (optional): Pagination offset (default: 0)
- `startDate` (optional): Filter entries from this date (ISO 8601 format)
- `endDate` (optional): Filter entries until this date (ISO 8601 format)

**Response (200):**
```json
{
  "entries": [
    {
      "id": "entry_id",
      "content": "Today was a productive day...",
      "mood": "happy",
      "tags": ["work", "productivity"],
      "created_at": "2023-12-01T10:00:00Z",
      "updated_at": "2023-12-01T10:00:00Z"
    }
  ],
  "total": 25,
  "hasMore": true
}
```

#### POST /journal
Create a new journal entry.

**Request Body:**
```json
{
  "content": "Today I learned something new about React...",
  "mood": "excited",
  "tags": ["learning", "react", "coding"],
  "isPrivate": false
}
```

**Response (201):**
```json
{
  "entry": {
    "id": "entry_id",
    "content": "Today I learned something new about React...",
    "mood": "excited",
    "tags": ["learning", "react", "coding"],
    "created_at": "2023-12-01T10:00:00Z"
  }
}
```

#### GET /journal/[id]
Get a specific journal entry.

**Response (200):**
```json
{
  "entry": {
    "id": "entry_id",
    "content": "Detailed journal content...",
    "mood": "calm",
    "tags": ["reflection", "mindfulness"],
    "created_at": "2023-12-01T10:00:00Z",
    "updated_at": "2023-12-01T10:00:00Z"
  }
}
```

#### PUT /journal/[id]
Update a journal entry.

**Request Body:**
```json
{
  "content": "Updated journal content...",
  "mood": "peaceful",
  "tags": ["reflection", "mindfulness", "growth"]
}
```

**Response (200):**
```json
{
  "entry": {
    "id": "entry_id",
    "content": "Updated journal content...",
    "mood": "peaceful",
    "tags": ["reflection", "mindfulness", "growth"],
    "updated_at": "2023-12-01T11:00:00Z"
  }
}
```

#### DELETE /journal/[id]
Delete a journal entry.

**Response (200):**
```json
{
  "message": "Entry deleted successfully"
}
```

### Mood Tracking

#### GET /mood-checker
Get mood analysis for the current day.

**Response (200):**
```json
{
  "today": {
    "mood": "happy",
    "intensity": 7,
    "factors": ["work", "exercise", "social"],
    "timestamp": "2023-12-01T10:00:00Z"
  },
  "insights": {
    "trend": "improving",
    "suggestion": "Keep up the good work with regular exercise"
  }
}
```

#### POST /mood-checker
Record today's mood.

**Request Body:**
```json
{
  "mood": "happy",
  "intensity": 8,
  "factors": ["work", "friends", "hobby"],
  "notes": "Had a great day at work"
}
```

**Response (201):**
```json
{
  "mood": {
    "id": "mood_id",
    "mood": "happy",
    "intensity": 8,
    "factors": ["work", "friends", "hobby"],
    "notes": "Had a great day at work",
    "timestamp": "2023-12-01T10:00:00Z"
  }
}
```

#### GET /mood-checker/history
Get mood history with date range.

**Query Parameters:**
- `startDate` (optional): Start date (ISO 8601 format)
- `endDate` (optional): End date (ISO 8601 format)
- `limit` (optional): Number of records (default: 30)

**Response (200):**
```json
{
  "history": [
    {
      "date": "2023-12-01",
      "mood": "happy",
      "intensity": 7,
      "factors": ["work", "exercise"]
    },
    {
      "date": "2023-11-30",
      "mood": "neutral",
      "intensity": 5,
      "factors": ["weather", "routine"]
    }
  ],
  "stats": {
    "averageIntensity": 6.0,
    "mostCommonMood": "happy",
    "totalEntries": 30
  }
}
```

### User Profile

#### GET /user/profile
Get current user's profile information.

**Response (200):**
```json
{
  "profile": {
    "id": "user_id",
    "email": "user@example.com",
    "first_name": "John",
    "middle_name": "M",
    "last_name": "Doe",
    "phone_number": "+1234567890",
    "avatar_url": "https://...",
    "bio": "Mental wellness enthusiast",
    "preferences": {
      "theme": "dark",
      "notifications": true,
      "privacy": "friends"
    },
    "stats": {
      "totalEntries": 150,
      "currentStreak": 7,
      "longestStreak": 30,
      "joinDate": "2023-01-01"
    }
  }
}
```

#### PUT /user/profile
Update user profile.

**Request Body:**
```json
{
  "first_name": "John",
  "last_name": "Smith",
  "bio": "Updated bio",
  "preferences": {
    "theme": "light",
    "notifications": false
  }
}
```

**Response (200):**
```json
{
  "profile": {
    "id": "user_id",
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Smith",
    "bio": "Updated bio",
    "preferences": {
      "theme": "light",
      "notifications": false
    }
  }
}
```

#### GET /user/streak
Get user's current journaling streak.

**Response (200):**
```json
{
  "streak": {
    "current": 7,
    "longest": 30,
    "lastEntry": "2023-12-01T10:00:00Z",
    "nextMilestone": 10
  }
}
```

### Community

#### GET /community/posts
Get community posts.

**Query Parameters:**
- `limit` (optional): Number of posts (default: 20)
- `offset` (optional): Pagination offset (default: 0)
- `sort` (optional): Sort by 'recent', 'popular' (default: 'recent')

**Response (200):**
```json
{
  "posts": [
    {
      "id": "post_id",
      "author": {
        "id": "user_id",
        "username": "johndoe",
        "avatar": "https://..."
      },
      "content": "Sharing my journey...",
      "mood": "hopeful",
      "likes": 15,
      "comments": 3,
      "created_at": "2023-12-01T10:00:00Z",
      "isLiked": false
    }
  ],
  "hasMore": true
}
```

#### POST /community/posts
Create a new community post.

**Request Body:**
```json
{
  "content": "Today I'm feeling grateful for...",
  "mood": "grateful",
  "isAnonymous": false
}
```

**Response (201):**
```json
{
  "post": {
    "id": "post_id",
    "content": "Today I'm feeling grateful for...",
    "mood": "grateful",
    "author": {
      "id": "user_id",
      "username": "johndoe"
    },
    "created_at": "2023-12-01T10:00:00Z"
  }
}
```

### AI Features

#### POST /caption-generator
Generate captions for journal entries or posts.

**Request Body:**
```json
{
  "content": "Today I went for a walk in the park and felt amazing",
  "mood": "happy",
  "style": "casual"
}
```

**Response (200):**
```json
{
  "captions": [
    "🌳 Park walks and happy vibes! #NatureHeals",
    "Finding joy in simple moments today ✨",
    "Fresh air, clear mind, happy heart 💚"
  ]
}
```

#### POST /hashtag-suggestor
Suggest relevant hashtags for content.

**Request Body:**
```json
{
  "content": "Feeling motivated after morning workout",
  "mood": "energetic"
}
```

**Response (200):**
```json
{
  "hashtags": [
    "#MorningMotivation",
    "#FitnessJourney",
    "#HealthyLifestyle",
    "#WorkoutWednesday",
    "#PositiveVibes"
  ]
}
```

## Error Handling

All API endpoints return standardized error responses:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": "Additional error details (optional)"
}
```

### Common Error Codes
- `UNAUTHORIZED`: Authentication required or invalid token
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `VALIDATION_ERROR`: Invalid request data
- `RATE_LIMITED`: Too many requests
- `INTERNAL_ERROR`: Server error

## Rate Limiting

API endpoints are rate limited to prevent abuse:
- **Authenticated requests**: 1000 requests per hour
- **Unauthenticated requests**: 100 requests per hour
- **AI features**: 50 requests per hour

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1638360000
```

## WebSocket Events

Real-time features use WebSocket connections:

### Connection
```
ws://localhost:3000/api/ws?token=<jwt_token>
```

### Events

#### Community Updates
```json
{
  "type": "community_post",
  "data": {
    "post": { /* post object */ },
    "action": "created|updated|deleted"
  }
}
```

#### Mood Insights
```json
{
  "type": "mood_insight",
  "data": {
    "insight": "Your mood has been consistently positive this week!",
    "suggestion": "Consider sharing your positive energy in the community"
  }
}
```

## Data Export

#### GET /user/export
Export user's data in JSON format.

**Query Parameters:**
- `format` (optional): 'json' or 'csv' (default: 'json')
- `startDate` (optional): Start date for data export
- `endDate` (optional): End date for data export

**Response (200):**
```json
{
  "user": { /* user profile */ },
  "entries": [ /* journal entries */ ],
  "moods": [ /* mood records */ ],
  "exported_at": "2023-12-01T10:00:00Z"
}
```

## Privacy & Security

- All data is encrypted in transit and at rest
- Users can delete their data at any time
- API keys are rotated regularly
- Comprehensive logging for security monitoring
- GDPR and CCPA compliance features available
