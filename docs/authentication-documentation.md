# Authentication Documentation

## 1. Overview

The application uses **access-key authentication with Redis-backed sessions** to restrict access to different parts of the racetrack system.

Each protected route has its own access key, stored in the backend environment variables (`.env`).

The current implementation supports three protected routes:

| Route | Required key | Purpose |
|---|---|---|
| `front-desk` | `RECEPTIONIST_KEY` | Front desk access |
| `race-control` | `SAFETY_KEY` | Race control access |
| `lap-line-tracker` | `OBSERVER_KEY` | Lap tracking access |

After successfully validating an access key, the backend creates a session and stores it in Redis. The session identifier is sent to the browser as an **HttpOnly cookie**.

On subsequent requests, the browser automatically includes the cookie. The backend verifies the session against Redis before granting access.

Each protected route has its own session cookie. This allows different application panels to maintain independent authentication sessions.

## 2. Architecture

The authentication functionality is divided into frontend and backend components.

### Frontend

- **`front_desk.js`** — initializes the front desk page and calls the authentication function.
- **`auth.js`** — manages the authentication flow, checks for an existing session, submits credentials when necessary, and waits for authentication to complete.
- **`authView.js`** — creates and renders the authentication form.

### Backend

- **`authHandler.js`** — exposes the authentication API, validates access keys, creates session cookies, and verifies existing sessions.
- **`keyValidation.js`** — maps protected routes to their corresponding access keys and validates submitted credentials.
- **`redisCaching.js`** — creates, stores, and verifies authentication sessions in Redis.
- **`config.js` / `.env`** — provides access keys, Redis connection settings, and session expiration configuration.

### Session storage

Redis stores session data using the following structure:

```text
Key: session:<sessionId>

Value:
{
    "accessRoute": "front-desk",
    "createdAt": 1796500000000
}
```

Each session has a configurable expiration time defined by `CACHING_TTL`.

The browser stores only the session identifier in an HttpOnly cookie. The actual session data remains on the backend in Redis.

## 3. Backend implementation

### 3.1. Environment configuration

**File:** `backend/.env`

The environment configuration contains the access keys, Redis connection URL, and session lifetime:

```env
PORT=8080

RECEPTIONIST_KEY=your_receptionist_key
SAFETY_KEY=your_safety_key
OBSERVER_KEY=your_observer_key

REDIS_URL=redis://localhost:6379
CACHING_TTL=1800
```

`config.js` loads these variables using `dotenv`.

It also contains:

- `checkAccessKeys()` — verifies that all required access keys are configured.
- `redisClient` — Redis client instance.
- `connectRedis()` — establishes the Redis connection.
- `CACHING_TTL` — defines the session lifetime in seconds.

For example, `CACHING_TTL=1800` means that a session expires after 30 minutes.

The Redis client must be connected before authentication requests are processed.

### 3.2. Key validation

**File:** `backend/helper/keyValidation.js`

The `keyRouteMap` associates each protected route with its corresponding access key:

```js
const keyRouteMap = new Map([
    ["front-desk", config.RECEPTIONIST_KEY],
    ["race-control", config.SAFETY_KEY],
    ["lap-line-tracker", config.OBSERVER_KEY]
])
```

The `validateKeys(accessKey, accessRoute)` function:

1. Retrieves the expected access key using `accessRoute`.
2. Returns `false` if the requested route is not registered.
3. Compares the supplied access key with the expected key.
4. Returns `true` if they match; otherwise, returns `false`.

This ensures that an access key assigned to one route cannot be used to authenticate against another route.

### 3.3. Redis session management

**File:** `backend/service/redisCaching.js`

The Redis service is responsible for creating and verifying authentication sessions.

It exposes two functions:

#### `makeSessionForRoute(accessRoute)`

1. Generates a unique session identifier using UUID v4.
2. Creates session data containing the requested route and creation timestamp.
3. Stores the session in Redis under the key `session:<sessionId>`.
4. Sets the expiration time using the Redis `EX` option and `CACHING_TTL`.
5. Returns the generated session identifier.

Example:

```js
const sessionData = {
    accessRoute: accessRoute,
    createdAt: Date.now()
}

const sessionId = uuidv4()

await redisClient.set(
    `session:${sessionId}`,
    JSON.stringify(sessionData),
    {
        EX: CACHING_TTL
    }
)
```

#### `checkSessionForRoute(sessionId, accessRoute)`

1. Retrieves the session from Redis using its identifier.
2. Returns `false` if the session does not exist or has expired.
3. Parses the stored session data.
4. Compares the stored route with the requested route.
5. Returns `true` only if the session belongs to the requested route.

This prevents a valid session created for one protected route from being reused to access another route.

### 3.4. Authentication endpoints

**File:** `backend/handler/authHandler.js`

The authentication router is registered in `app.js`:

```js
app.use('/auth', authHandler)
```

It exposes two endpoints:

#### GET `/auth/:accessRoute`

Checks whether the browser already has a valid session for the requested route.

**Example request:**

```http
GET /auth/front-desk
```

The backend:

1. Reads the route from `request.params.accessRoute`.
2. Looks for the corresponding cookie (`session_front-desk`).
3. Extracts the session identifier from the cookie.
4. Checks whether the session exists in Redis and belongs to the requested route.
5. Returns the appropriate HTTP response.

**Responses:**

| Status | Meaning |
|---|---|
| `204 No Content` | A valid session exists |
| `401 Unauthorized` | No valid session exists |

#### POST `/auth/:accessRoute`

Validates the submitted access key and creates a new session if the credentials are correct.

**Example request:**

```http
POST /auth/front-desk
Content-Type: application/json
```

Request body:

```json
{
    "accessKey": "your_access_key"
}
```

The backend:

1. Reads the requested route from `request.params.accessRoute`.
2. Checks whether an access key was provided.
3. Validates the key using `validateKeys()`.
4. If the key is incorrect, waits for a short randomized delay and returns an authentication error.
5. If the key is correct, creates a new Redis session using `makeSessionForRoute()`.
6. Sets an HttpOnly cookie containing the session identifier.
7. Returns a successful response.

The cookie is configured with the following options:

| Option | Value | Purpose |
|---|---|---|
| `httpOnly` | `true` | Prevents JavaScript from accessing the cookie |
| `secure` | `false` | Allows cookies over HTTP during local development |
| `sameSite` | `lax` | Provides protection against certain cross-site request scenarios |
| `maxAge` | `CACHING_TTL * 1000` | Sets cookie expiration in milliseconds |
| `path` | `/` | Makes the cookie available to application endpoints, including the Socket.IO handshake |

The cookie name is route-specific:

```text
session_front-desk
session_race-control
session_lap-line-tracker
```

**Responses:**

| Status | Meaning |
|---|---|
| `204 No Content` | Credentials validated and session created |
| `400 Bad Request` | Required request parameters are missing |
| `401 Unauthorized` | Invalid access key |
| `500 Internal Server Error` | Unexpected server or Redis error |

## 4. Frontend implementation

### 4.1. Protected page initialization

**File:** `frontend/src/static/scripts/front_desk.js`

The `enterDesk()` function initializes the front desk page.

The initialization sequence is:

1. Creates the main container for the front desk.
2. Adds the container to the document body.
3. Calls `authenticate("front-desk")`.
4. Waits for the authentication Promise to resolve.
5. Initializes the front desk interface and Socket.IO connection.

```js
async function enterDesk() {
    await authenticate("front-desk")

    const sessionsDiv = document.createElement("div")
    sessionsDiv.classList.add("front-desk")

    document.body.append(sessionsDiv)

    // Initialize the front desk functionality
}

enterDesk()
```

The same authentication function can be reused by other protected pages:

```js
await authenticate("race-control")
await authenticate("lap-line-tracker")
```

The `await` keyword prevents protected frontend functionality from initializing until authentication succeeds.

### 4.2. Authentication logic

**File:** `frontend/src/static/scripts/auth/auth.js`

The `authenticate(accessRoute)` function manages the complete frontend authentication flow.

It returns a Promise, allowing the calling function to wait for authentication to complete.

The process consists of the following steps:

1. Constructs the authentication URL using the requested route.
2. Sends a GET request to check whether a valid session already exists.
3. Includes browser credentials so the session cookie is sent automatically.
4. If the backend returns `204`, authentication is complete and the function returns immediately.
5. If the backend returns `401`, the authentication form is displayed.
6. The user submits the access key through the form.
7. The frontend sends a POST request containing the access key.
8. The browser automatically accepts the session cookie returned by the backend.
9. If the backend returns `204`, the form is removed and the Promise resolves.
10. If authentication fails, an error is displayed and the user can try again.

Example session check:

```js
const response = await fetch(authUrl, {
    method: 'GET',
    credentials: 'same-origin'
})
```

Example authentication request:

```js
const response = await fetch(authUrl, {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({ accessKey })
})
```

The `credentials: 'same-origin'` option allows the browser to send existing cookies and accept cookies set by the backend.

The frontend does not need to read or store the session identifier. The cookie is HttpOnly and managed automatically by the browser.

### 4.3. Authentication form

**File:** `frontend/src/static/scripts/auth/authView.js`

The `createForm()` function is responsible exclusively for creating and rendering the authentication interface.

It creates:

- A container (`#authDiv`).
- A form (`#authForm`).
- A label prompting the user to enter an access key.
- A required input field (`#accessKeyInput`).
- A submit button (`#authButton`).
- An error message element for displaying authentication failures.

The form is appended to the document body.

Separating the view from the authentication logic keeps DOM manipulation independent of API communication and allows the form to be reused across protected pages.

## 5. Authentication flow

The following sequence illustrates the authentication process using the front desk page as an example.

### 5.1. First-time authentication

1. **User opens `/front-desk`.** The backend returns `front_desk.html`.
2. **Frontend initializes `enterDesk()`.** It calls `authenticate("front-desk")`.
3. **Frontend checks for an existing session.** It sends `GET /auth/front-desk`.
4. **Backend checks the cookie.** No valid session is found, so it returns `401 Unauthorized`.
5. **Frontend displays the authentication form.**
6. **User submits the access key.** The frontend sends `POST /auth/front-desk`.
7. **Backend validates credentials.** `authHandler.js` calls `validateKeys()`.
8. **Backend creates a Redis session.** A UUID is generated and the session data is stored with an expiration time.
9. **Backend sets the session cookie.** The browser receives an HttpOnly cookie named `session_front-desk`.
10. **Backend returns `204 No Content`.**
11. **Frontend removes the authentication form.** The authentication Promise resolves.
12. **The protected page initializes.**

### 5.2. Subsequent authentication

1. **User opens `/front-desk` again.**
2. **Frontend calls `authenticate("front-desk")`.**
3. **Frontend sends `GET /auth/front-desk`.** The browser automatically includes the session cookie.
4. **Backend retrieves the session identifier from the cookie.**
5. **Backend checks Redis.** It verifies that the session exists and belongs to `front-desk`.
6. **Backend returns `204 No Content`.**
7. **Frontend skips the authentication form.** The authentication Promise resolves immediately.
8. **The protected page initializes.**

### 5.3. Session expiration

1. The session reaches its configured Redis expiration time.
2. Redis automatically removes the expired session.
3. The browser may still have the corresponding cookie until its own expiration.
4. On the next authentication check, the backend cannot find the session in Redis.
5. The backend returns `401 Unauthorized`.
6. The frontend displays the authentication form again.