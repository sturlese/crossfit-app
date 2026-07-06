# Chalk Edge - CrossFit WOD Generator & Validator

## 📋 Overview

Chalk Edge is a sophisticated CrossFit WOD (Workout of the Day) generation and validation system built on Supabase Edge Functions. It leverages AI (Google's Gemini) to generate and validate workout routines, ensuring they are challenging and well-structured for athletes of various skill levels.

## 🏗️ Project Structure

```
chalk_edge/
├── supabase/
│   └── functions/
│       ├── WODGenerator/        # Main WOD generation service
│       │   ├── index.ts       # Core generation logic
│       │   └── README.md      # Service documentation
│       └── proxyWODValidator/ # Authentication & validation proxy
│           ├── index.ts       # Authentication and request forwarding
│           └── README.md      # API documentation
```

## 🚀 Key Features

### 1. AI-Powered WOD Generation
- Generates optimized CrossFit workouts using Google's Gemini AI
- Supports various workout types (AMRAP, EMOM, For Time)
- Adjusts workout parameters (reps, rounds, time caps) based on athlete level
- Ensures balanced and challenging workouts

### 2. Secure Authentication Layer
- JWT-based authentication via Supabase Auth
- Service-to-service authentication for internal communications
- Test mode for development and debugging
- Comprehensive error handling and logging

### 3. Workout Validation
- Validates workout structure and parameters
- Ensures workout safety and effectiveness
- Maintains consistency in workout programming

## 🚀 Deployment

### proxyWODValidator function

To deploy the proxy function with JWT verification disabled (useful for development and testing):

```bash
# Navigate to the functions directory
cd supabase/functions

# Deploy the proxy function with JWT verification disabled
supabase functions deploy proxyWODValidator --no-verify-jwt
```

**Security note**: Disabling JWT verification (`--no-verify-jwt`) should only be done in development environments or for public endpoints. In production, always keep JWT verification enabled.

## 🛠️ Technical Implementation

### WODGenerator (`/supabase/functions/WODGenerator`)
- **Technology Stack**:
  - Deno runtime
  - Google Gemini AI for workout generation
  - Supabase for authentication and data storage

- **Key Components**:
  - AI prompt engineering for workout optimization
  - Input validation and sanitization
  - Timeout handling for AI responses
  - CORS and security headers

### proxyWODValidator (`/supabase/functions/proxyWODValidator`)
- **Technology Stack**:
  - Deno runtime
  - Supabase Auth for JWT validation
  - Edge Functions for low-latency processing

- **Key Components**:
  - Authentication middleware
  - Request validation and sanitization
  - Error handling and logging
  - Rate limiting (configurable)

## 🔧 Setup & Configuration

### Prerequisites
- Supabase project with Edge Functions enabled
- Google Gemini API key
- Node.js and npm installed
- Supabase CLI installed

### Environment Variables

#### WODGenerator
```
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
GEMINI_API_KEY=your_gemini_api_key
```

#### proxyWODValidator
```
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
TEST_MODE=false  # Set to true for development
TEST_AUTH_TOKEN=your_test_token  # Only needed in TEST_MODE
```

## 🚀 Deployment

1. Install Supabase CLI:
   ```bash
   npm install -g supabase
   ```

2. Link your project:
   ```bash
   supabase link --project-ref your-project-ref
   ```

3. Deploy all functions:
   ```bash
   supabase functions deploy WODGenerator
   supabase functions deploy proxyWODValidator
   ```

## 🧪 Testing

### Test Modes
1. **Production Mode**: Uses Supabase Auth for JWT validation
2. **Test Mode**: Uses a fixed token for development (enable via `TEST_MODE=true`)

### Example Test Request

```javascript
const testWOD = {
  wodType: "AMRAP",
  exercises: [
    { name: "Pull-ups", reps: 10 },
    { name: "Push-ups", reps: 20 },
    { name: "Air Squats", reps: 30 }
  ],
  timeCap: 12,
  rounds: 1
};

const response = await fetch('YOUR_PROXY_URL', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_JWT_TOKEN'
  },
  body: JSON.stringify({ wod: testWOD })
});
```

## 🔒 Security Considerations

- All sensitive data is stored in environment variables
- Service role key is only used server-side
- Input validation on all endpoints
- Rate limiting to prevent abuse
- CORS protection
- Request timeouts to prevent hanging connections

## 📈 Performance

- Edge Functions provide low-latency responses
- AI responses are cached when possible
- Efficient error handling prevents unnecessary processing

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Supabase for the amazing backend platform
- Google for the Gemini AI capabilities
- The CrossFit community for inspiration and testing
