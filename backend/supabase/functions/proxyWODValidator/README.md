# proxyWODValidator

## Description

`proxyWODValidator` is a Supabase Edge Function that acts as a secure intermediate layer between your application and the WOD generator. Its main purpose is to validate user authentication before allowing access to the WOD generator, as well as providing a test mode for development.

## Features

- **Authentication validation**: Verifies Supabase JWT tokens.
- **Test mode**: Allows testing with a fixed token in development environments.
- **Security**: Does not expose sensitive keys to the client.
- **Detailed logs**: Makes debugging easier with clear messages.
- **Error handling**: Provides clear and useful error responses.

## Requirements

- Supabase URL configured as an environment variable (`SUPABASE_URL`).
- Supabase service key for token validation.

## Configuration

### Environment variables

| Variable | Required | Description |
|----------|-----------|-------------|
| `SUPABASE_URL` | Yes | URL of your Supabase project |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service key |
| `TEST_MODE` | No | Enables/disables test mode |
| `TEST_AUTH_TOKEN` | No | Fixed token for testing (only in TEST_MODE) |

## Usage

### From React Native

#### 1. Installing dependencies

Make sure you have the Supabase client installed in your React Native project:

```bash
npm install @supabase/supabase-js
```

#### 2. Supabase client configuration

```javascript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'YOUR_SUPABASE_URL';
const supabaseAnonKey = 'YOUR_ANON_KEY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

#### 3. Function to call proxyWODValidator

```javascript
const callWODValidator = async (wodData) => {
  try {
    // Get the user's current session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || !session) {
      throw new Error('No active session');
    }

    const response = await fetch('https://<your-project-ref>.supabase.co/functions/v1/proxyWODValidator', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify({
        wod: wodData
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Error validating the WOD');
    }

    return await response.json();
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
};
```

#### 4. Usage in a component

```javascript
import React, { useState } from 'react';
import { Button, View, Text } from 'react-native';

const WODGenerator = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const generateWOD = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const wodData = {
        type: 'AMRAP',
        duration: 20, // minutes
        exercises: [
          { name: 'Push-ups', reps: 10 },
          { name: 'Squats', reps: 15 },
          { name: 'Sit-ups', reps: 20 }
        ]
      };

      const response = await callWODValidator(wodData);
      setResult(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <Button
        title={loading ? 'Generating...' : 'Generate WOD'}
        onPress={generateWOD}
        disabled={loading}
      />
      
      {error && <Text style={{ color: 'red', marginTop: 10 }}>Error: {error}</Text>}
      
      {result && (
        <View style={{ marginTop: 20 }}>
          <Text>Generated WOD:</Text>
          <Text>{JSON.stringify(result, null, 2)}</Text>
        </View>
      )}
    </View>
  );
};

export default WODGenerator;
```

## Authentication flow with Apple Login

1. The user signs in with Apple in your React Native app using the Supabase SDK.
2. Supabase returns a valid JWT token.
3. This token is included in the `Authorization` header of the request to `proxyWODValidator`.
4. The function validates the token with Supabase Auth before processing the request.

## Test mode

For development, you can use test mode by configuring:

```javascript
const TEST_MODE = true;
// TEST_AUTH_TOKEN is read from the TEST_AUTH_TOKEN environment variable
```

And then make calls with that token:

```javascript
const response = await fetch('https://<your-project-ref>.supabase.co/functions/v1/proxyWODValidator', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_TEST_AUTH_TOKEN'
  },
  body: JSON.stringify({
    // your test data
  })
});
```

## Error handling

The function returns standard HTTP status codes:

- `200`: Success
- `401`: Unauthorized (invalid or missing token)
- `400`: Bad request (missing or invalid data)
- `500`: Internal server error

## Security considerations

- **Never** expose the service keys (`SUPABASE_SERVICE_ROLE_KEY`) on the client.
- Use HTTPS for all communications.
- Keep security dependencies up to date.
- Review access logs regularly.

## Support

For issues or questions, contact the development team or review the function logs in the Supabase dashboard.
