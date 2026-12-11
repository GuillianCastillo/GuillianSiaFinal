# Castillo Movies API

A modular REST API built with Express and Firebase Admin SDK. It provides endpoints for authentication and CRUD operations on a Firestore-backed movie catalogue.

## Features

- Express server with JSON request parsing and CORS support.
- Firebase Admin SDK integration with Cloud Firestore and Firebase Authentication.
- Modular route and controller files for movies, genres, actors, directors, cast relationships, and reviews.
- Public read endpoints.
- Bearer-token authentication for write operations.
- Per-document ownership checks for create, update, and delete operations.
- Health-check endpoint for checking Firestore connectivity.
- `.env` loading at server startup without an additional dotenv dependency.

## Tech stack

- Node.js
- Express 5
- Firebase Admin SDK
- Cloud Firestore
- Firebase Authentication

## Project structure

```text
CastilloMovies_API_Modular/
├── server.js
├── package.json
├── package-lock.json
├── .env.example
├── API_TESTING.md
├── .gitignore
├── configuration/
│   └── firebaseConfig.js
├── credentials/
│   └── README.txt
├── middleware/
│   └── auth.js
├── routes/
│   ├── authRoutes.js
│   ├── movieRoutes.js
│   ├── genreRoutes.js
│   ├── actorRoutes.js
│   ├── directorRoutes.js
│   ├── movieActorRoutes.js
│   └── reviewRoutes.js
└── controllers/
    ├── movieController.js
    ├── genreController.js
    ├── actorController.js
    ├── directorController.js
    ├── movieActorController.js
    └── reviewController.js
```

## Requirements

- Node.js 18 or later
- npm
- A Firebase project with Cloud Firestore and Firebase Authentication configured
- A Firebase Admin service-account JSON key for the project

## Installation and setup

1. Clone or download this repository and open a terminal in `CastilloMovies_API_Modular`.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file beside `server.js` by copying the example:

   ```bash
   cp .env.example .env
   ```

4. Set the environment variables:

   ```env
   FIREBASE_WEB_API_KEY=YOUR_FIREBASE_WEB_API_KEY
   PORT=3000
   ```

   `FIREBASE_WEB_API_KEY` is used by the login route to obtain a Firebase ID token. `PORT` is optional and defaults to `3000`.

5. Place your Firebase Admin service-account JSON file at:

   ```text
   credentials/serviceAccountKey.json
   ```

   Alternatively, set `GOOGLE_APPLICATION_CREDENTIALS` to the path of your service-account JSON file.

6. Make sure the Firebase service account belongs to the Firebase project whose Firestore database the API should use.
7. Start the server:

   ```bash
   npm start
   ```

For development with Node's watch mode:

```bash
npm run dev
```

The API will normally be available at `http://localhost:3000`.

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `FIREBASE_WEB_API_KEY` | For login | Firebase project's Web API key |
| `PORT` | No | Server port; defaults to `3000` |
| `GOOGLE_APPLICATION_CREDENTIALS` | No, if using the default key path | Path to the Firebase Admin service-account JSON file |
| `CLIENT_ORIGIN` | No | Comma-separated allowed CORS origins; if omitted, CORS allows any origin |

The default service-account path is `credentials/serviceAccountKey.json`.

## API overview

Base URL:

```text
http://localhost:3000
```

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/` | Public | API status message |
| GET | `/health` | Public | Check Firestore connectivity |
| POST | `/api/auth/login` | Public | Sign in and obtain a Firebase ID token |
| GET | `/api/movies` | Public | List movies |
| GET | `/api/movies/:id` | Public | Get one movie |
| POST | `/api/movies` | Bearer token | Create a movie |
| PUT | `/api/movies/:id` | Bearer token | Update a movie |
| DELETE | `/api/movies/:id` | Bearer token | Delete a movie |
| GET | `/api/genres` | Public | List genres |
| GET | `/api/genres/:id` | Public | Get one genre |
| POST | `/api/genres` | Bearer token | Create a genre |
| PUT | `/api/genres/:id` | Bearer token | Update a genre |
| DELETE | `/api/genres/:id` | Bearer token | Delete a genre |
| GET | `/api/actors` | Public | List actors |
| GET | `/api/actors/:id` | Public | Get one actor |
| POST | `/api/actors` | Bearer token | Create an actor |
| PUT | `/api/actors/:id` | Bearer token | Update an actor |
| DELETE | `/api/actors/:id` | Bearer token | Delete an actor |
| GET | `/api/directors` | Public | List directors |
| GET | `/api/directors/:id` | Public | Get one director |
| POST | `/api/directors` | Bearer token | Create a director |
| PUT | `/api/directors/:id` | Bearer token | Update a director |
| DELETE | `/api/directors/:id` | Bearer token | Delete a director |
| GET | `/api/movie-actors` | Public | List movie/actor relationships |
| GET | `/api/movie-actors/:id` | Public | Get one relationship |
| POST | `/api/movie-actors` | Bearer token | Create a relationship |
| PUT | `/api/movie-actors/:id` | Bearer token | Update a relationship |
| DELETE | `/api/movie-actors/:id` | Bearer token | Delete a relationship |
| GET | `/api/reviews` | Public | List reviews |
| GET | `/api/reviews/:id` | Public | Get one review |
| POST | `/api/reviews` | Bearer token | Create a review |
| PUT | `/api/reviews/:id` | Bearer token | Update a review |
| DELETE | `/api/reviews/:id` | Bearer token | Delete a review |

For request-body examples and Postman instructions, see [`API_TESTING.md`](API_TESTING.md).

## Authentication

Call the login endpoint with a registered Firebase Authentication account:

```http
POST /api/auth/login
Content-Type: application/json
```

```json
{
  "email": "YOUR_REGISTERED_EMAIL",
  "password": "YOUR_ACCOUNT_PASSWORD"
}
```

Use the returned `idToken` as a Bearer token for every POST, PUT, PATCH, and DELETE request:

```http
Authorization: Bearer YOUR_FIREBASE_ID_TOKEN
Content-Type: application/json
```

Firebase ID tokens expire. Sign in again to obtain a fresh token when the current token expires.

## Example requests

Create a genre:

```http
POST /api/genres
Authorization: Bearer YOUR_FIREBASE_ID_TOKEN
Content-Type: application/json
```

```json
{
  "genreName": "Sci-Fi",
  "description": "Science fiction movies"
}
```

Create a movie:

```http
POST /api/movies
Authorization: Bearer YOUR_FIREBASE_ID_TOKEN
Content-Type: application/json
```

```json
{
  "title": "Example Movie",
  "description": "A sample movie record",
  "releaseYear": 2024,
  "receivedOscar": false
}
```

## Access control

- GET endpoints are public.
- Write endpoints require a valid Firebase ID token.
- New records are assigned the authenticated user's UID as `userId`.
- If a request supplies `userId`, it must match the authenticated user's UID.
- Update and delete operations are restricted to the owner of the existing document.
- A user cannot transfer a record to another owner by changing its `userId`.

A record created outside this API without a `userId` may be readable but cannot pass the API's owner check for update or delete.

## Health check

```http
GET /health
```

A successful response indicates the API is running and Firestore is reachable. The endpoint returns a service-unavailable response if Firestore cannot be reached.

## Security

- **Never commit** `.env`, `credentials/serviceAccountKey.json`, or any service-account private key to GitHub.
- Keep `.env.example` as a template with placeholder values only.
- Restrict `CLIENT_ORIGIN` to trusted frontend origins when deploying.
- Use HTTPS in production.
- Apply appropriate Firebase IAM permissions to the service account.
- Do not expose Firebase Admin credentials to browser code.

## Scripts

| Command | Description |
|---|---|
| `npm start` | Start the API |
| `npm run dev` | Start the API with Node watch mode |

## Frontend integration note

The companion Movie Night React application currently reads and writes Firestore directly from the browser. This API is a separate backend unless the frontend is updated to make HTTP requests to these REST endpoints.

## License

No license file is included in this project. Add a `LICENSE` file if you intend to publish the project for reuse.
