# Mood Journal Documentation

## Overview

Mood Journal is an AI-powered wellness tracking application that helps users monitor their emotional well-being, track mood patterns, and gain insights into their mental health through intelligent analysis and personalized recommendations.

## Features

### Core Features
- **Mood Tracking**: Daily mood logging with detailed emotional state recording
- **AI-Powered Insights**: Intelligent analysis of mood patterns and trends
- **Journal Entries**: Rich text journaling with mood correlation
- **Community Support**: Connect with others for shared experiences
- **Personalized Recommendations**: AI-driven suggestions for mental wellness
- **Progress Analytics**: Visual charts and statistics of mood trends
- **Streak Tracking**: Gamification elements to encourage consistent journaling

### Technical Features
- **Real-time Authentication**: Secure user authentication with Supabase
- **Responsive Design**: Mobile-first design with dark/light theme support
- **Offline Support**: Progressive Web App capabilities
- **Data Privacy**: End-to-end encrypted personal data
- **API Integration**: RESTful APIs for all major features

## Technology Stack

### Frontend
- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **UI Components**: Custom component library

### Backend
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **API**: Next.js API Routes
- **File Storage**: Supabase Storage

### Development Tools
- **Testing**: Playwright for E2E testing
- **Linting**: ESLint with TypeScript rules
- **Code Formatting**: Prettier
- **Package Management**: npm

## Project Structure

```
mood-journal/
├── app/                    # Next.js app directory
│   ├── (auth)/            # Authentication pages
│   ├── (dashboard)/       # Protected dashboard pages
│   ├── api/               # API routes
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # Reusable UI components
├── context/               # React context providers
├── lib/                   # Utility libraries
│   └── supabase/          # Supabase client configuration
├── public/                # Static assets
├── tests/                 # End-to-end tests
├── doc/                   # Documentation
└── types/                 # TypeScript type definitions
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mood-journal
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env.local
   ```

   Fill in your Supabase credentials in `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Database Setup**
   - Create a new Supabase project
   - Run the SQL migrations in `supabase/migrations/`
   - Configure authentication settings

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

## API Documentation

### Authentication Endpoints

#### POST /api/auth/login
Authenticate user with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": "user_id",
    "email": "user@example.com"
  },
  "session": {
    "access_token": "jwt_token",
    "refresh_token": "refresh_token"
  }
}
```

#### POST /api/auth/signup
Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

### Journal Endpoints

#### GET /api/journal
Get user's journal entries.

**Query Parameters:**
- `limit`: Number of entries to return (default: 10)
- `offset`: Pagination offset (default: 0)

#### POST /api/journal
Create a new journal entry.

**Request Body:**
```json
{
  "content": "Today was a great day...",
  "mood": "happy",
  "tags": ["work", "family"]
}
```

## Testing

### Running Tests
```bash
# Run all tests
npm test

# Run specific test file
npx playwright test tests/auth.spec.ts

# Run tests in headed mode (visible browser)
npx playwright test --headed
```

### Test Structure
- **Unit Tests**: Component and utility function tests
- **Integration Tests**: API endpoint tests
- **E2E Tests**: Full user flow tests with Playwright

## Deployment

### Environment Variables
Ensure all required environment variables are set in your deployment platform:

```env
NEXT_PUBLIC_SUPABASE_URL=your_production_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_production_supabase_anon_key
NODE_ENV=production
```

### Build Commands
```bash
# Build for production
npm run build

# Start production server
npm start
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style
- Use TypeScript for all new code
- Follow ESLint configuration
- Use Prettier for code formatting
- Write tests for new features

## Security

### Data Protection
- All user data is encrypted at rest
- Authentication tokens are securely managed
- API endpoints validate user permissions
- Sensitive data is never logged

### Best Practices
- Regular security audits
- Dependency updates
- Input validation and sanitization
- HTTPS enforcement

## Support

For support and questions:
- **Documentation**: Check this documentation first
- **Issues**: Create an issue on GitHub
- **Discussions**: Use GitHub Discussions for questions

## License

This project is licensed under the MIT License - see the LICENSE file for details.
