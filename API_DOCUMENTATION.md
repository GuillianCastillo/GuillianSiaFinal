# Castillo Movies API Documentation

## Table of Contents

1. [Overview](#overview)
2. [Technologies Used](#technologies-used)
3. [Project Structure](#project-structure)
4. [Installation and Setup](#installation-and-setup)
5. [Authentication](#authentication)
6. [Endpoints](#endpoints)
7. [Resource Reference](#resource-reference)
   - [Movies](#movies)
   - [Genres](#genres)
   - [Actors](#actors)
   - [Directors](#directors)
   - [Movie Actors](#movie-actors)
   - [Reviews](#reviews)
8. [Authentication Errors](#authentication-errors)
9. [Status Codes](#status-codes)
10. [Security](#security)

## Overview

A REST API for managing movies, genres, actors, directors, movie casts and reviews, stored in Firebase Firestore.

## Technologies Used

Node.js 22+, Express 5, Firebase Admin SDK, Cloud Firestore, Firebase Authentication, CORS, Postman.

## Project Structure

```text
configuration/  Firebase Admin setup
controllers/    CRUD logic and validation
credentials/    Service account key (not committed)
middleware/     Bearer token check
routes/         Endpoint definitions
server.js       Entry point
```

## Installation and Setup

1. Run `npm install`.
2. Save your service account key as `credentials/serviceAccountKey.json`.
3. Copy `.env.example` to `.env`, then set `FIREBASE_WEB_API_KEY` and `PORT`.
4. Run `npm start`. The base URL is `http://localhost:3000` by default.

## Authentication

Send `POST /api/auth/login`:

```json
{ "email": "user@example.com", "password": "your-password" }
```

The response includes `idToken`. Send it with every POST, PUT, PATCH and DELETE on the resources below:

```text
Authorization: Bearer <idToken>
```

In this version, PUT and PATCH behave the same: both change only the fields you send.

GET requests are public. Only the record's owner can update or delete it.

## Endpoints

| Resource | Base path | Required fields on POST |
|---|---|---|
| Movies | `/api/movies` | `title`, `releaseYear` |
| Genres | `/api/genres` | `genreName`, `description` |
| Actors | `/api/actors` | `firstName`, `lastName` |
| Directors | `/api/directors` | `firstName`, `lastName` |
| Movie Actors | `/api/movie-actors` | `movieId`, `actorId`, `movieActorId` (character name) |
| Reviews | `/api/reviews` | `movieId`, `reviewerName`, `rating` (0-10), `comment` |

Each resource supports:

| Method | Path | Auth |
|---|---|---|
| GET | base path | No |
| GET | base path + `/:id` | No |
| POST | base path | Yes |
| PUT, PATCH | base path + `/:id` | Yes |
| DELETE | base path + `/:id` | Yes |

Other endpoints: `GET /`, `GET /health`, `POST /api/auth/login`.

## Resource Reference

IDs and the UID are examples. POST, PUT, PATCH and DELETE need the Bearer token.

### Movies

`title` and `releaseYear` (1888 or later) are required. `releaseDate` and `gotOscar` are accepted as alternative names.

#### GET `/api/movies`

Response `200`:

```json
[
  {
    "title": "Inception",
    "description": "A dream heist",
    "releaseYear": 2010,
    "receivedOscar": true,
    "userId": "USER_UID",
    "movieId": "movie1",
    "id": "movie1"
  }
]
```

#### GET `/api/movies/movie1`

Response `200`:

```json
{
  "title": "Inception",
  "description": "A dream heist",
  "releaseYear": 2010,
  "receivedOscar": true,
  "userId": "USER_UID",
  "movieId": "movie1",
  "id": "movie1"
}
```

#### POST `/api/movies`

Request:

```json
{
  "title": "Inception",
  "description": "A dream heist",
  "releaseYear": 2010,
  "receivedOscar": true
}
```

Response `201`:

```json
{
  "message": "Movie created successfully",
  "movie": {
    "title": "Inception",
    "description": "A dream heist",
    "releaseYear": 2010,
    "receivedOscar": true,
    "userId": "USER_UID",
    "movieId": "movie1",
    "id": "movie1"
  }
}
```

#### PATCH `/api/movies/movie1`

Request:

```json
{
  "description": "Updated description"
}
```

Response `200`:

```json
{
  "message": "Movie updated successfully",
  "movie": {
    "title": "Inception",
    "description": "Updated description",
    "releaseYear": 2010,
    "receivedOscar": true,
    "userId": "USER_UID",
    "movieId": "movie1",
    "id": "movie1"
  }
}
```

#### PUT `/api/movies/movie1`

Request:

```json
{
  "description": "Updated description"
}
```

Response `200`:

```json
{
  "message": "Movie updated successfully",
  "movie": {
    "title": "Inception",
    "description": "Updated description",
    "releaseYear": 2010,
    "receivedOscar": true,
    "userId": "USER_UID",
    "movieId": "movie1",
    "id": "movie1"
  }
}
```

#### DELETE `/api/movies/movie1`

Response `200`:

```json
{
  "message": "Movie deleted successfully",
  "movie": {
    "title": "Inception",
    "description": "Updated description",
    "releaseYear": 2010,
    "receivedOscar": true,
    "userId": "USER_UID",
    "movieId": "movie1",
    "id": "movie1"
  }
}
```

Unknown ID returns `404`: `Movie not found`.

### Genres

`genreName` and `description` are required and cannot be empty.

#### GET `/api/genres`

Response `200`:

```json
[
  {
    "genreName": "Sci-Fi",
    "description": "Science fiction movies",
    "userId": "USER_UID",
    "genreId": "genre1",
    "id": "genre1"
  }
]
```

#### GET `/api/genres/genre1`

Response `200`:

```json
{
  "genreName": "Sci-Fi",
  "description": "Science fiction movies",
  "userId": "USER_UID",
  "genreId": "genre1",
  "id": "genre1"
}
```

#### POST `/api/genres`

Request:

```json
{
  "genreName": "Sci-Fi",
  "description": "Science fiction movies"
}
```

Response `201`:

```json
{
  "message": "genres record created successfully",
  "data": {
    "genreName": "Sci-Fi",
    "description": "Science fiction movies",
    "userId": "USER_UID",
    "genreId": "genre1",
    "id": "genre1"
  }
}
```

#### PATCH `/api/genres/genre1`

Request:

```json
{
  "description": "Futuristic stories"
}
```

Response `200`:

```json
{
  "message": "genres record updated successfully",
  "data": {
    "genreName": "Sci-Fi",
    "description": "Futuristic stories",
    "userId": "USER_UID",
    "genreId": "genre1",
    "id": "genre1"
  }
}
```

#### PUT `/api/genres/genre1`

Request:

```json
{
  "description": "Futuristic stories"
}
```

Response `200`:

```json
{
  "message": "genres record updated successfully",
  "data": {
    "genreName": "Sci-Fi",
    "description": "Futuristic stories",
    "userId": "USER_UID",
    "genreId": "genre1",
    "id": "genre1"
  }
}
```

#### DELETE `/api/genres/genre1`

Response `200`:

```json
{
  "message": "genres record deleted successfully",
  "id": "genre1"
}
```

Unknown ID returns `404`: `genres record not found`.

### Actors

`firstName` and `lastName` are required. `actorName` is generated. When changing a name, send both.

#### GET `/api/actors`

Response `200`:

```json
[
  {
    "firstName": "Keanu",
    "lastName": "Reeves",
    "birthYear": "1964",
    "nationality": "Canadian",
    "actorName": "Keanu Reeves",
    "userId": "USER_UID",
    "actorId": "actor1",
    "id": "actor1"
  }
]
```

#### GET `/api/actors/actor1`

Response `200`:

```json
{
  "firstName": "Keanu",
  "lastName": "Reeves",
  "birthYear": "1964",
  "nationality": "Canadian",
  "actorName": "Keanu Reeves",
  "userId": "USER_UID",
  "actorId": "actor1",
  "id": "actor1"
}
```

#### POST `/api/actors`

Request:

```json
{
  "firstName": "Keanu",
  "lastName": "Reeves",
  "birthYear": "1964",
  "nationality": "Canadian"
}
```

Response `201`:

```json
{
  "message": "actors record created successfully",
  "data": {
    "firstName": "Keanu",
    "lastName": "Reeves",
    "birthYear": "1964",
    "nationality": "Canadian",
    "actorName": "Keanu Reeves",
    "userId": "USER_UID",
    "actorId": "actor1",
    "id": "actor1"
  }
}
```

#### PATCH `/api/actors/actor1`

Request:

```json
{
  "nationality": "Lebanese-born Canadian"
}
```

Response `200`:

```json
{
  "message": "actors record updated successfully",
  "data": {
    "firstName": "Keanu",
    "lastName": "Reeves",
    "birthYear": "1964",
    "nationality": "Lebanese-born Canadian",
    "actorName": "Keanu Reeves",
    "userId": "USER_UID",
    "actorId": "actor1",
    "id": "actor1"
  }
}
```

#### PUT `/api/actors/actor1`

Request:

```json
{
  "nationality": "Lebanese-born Canadian"
}
```

Response `200`:

```json
{
  "message": "actors record updated successfully",
  "data": {
    "firstName": "Keanu",
    "lastName": "Reeves",
    "birthYear": "1964",
    "nationality": "Lebanese-born Canadian",
    "actorName": "Keanu Reeves",
    "userId": "USER_UID",
    "actorId": "actor1",
    "id": "actor1"
  }
}
```

#### DELETE `/api/actors/actor1`

Response `200`:

```json
{
  "message": "actors record deleted successfully",
  "id": "actor1"
}
```

Unknown ID returns `404`: `actors record not found`.

### Directors

`firstName` and `lastName` are required. `directorName` is generated. When changing a name, send both.

#### GET `/api/directors`

Response `200`:

```json
[
  {
    "firstName": "Christopher",
    "lastName": "Nolan",
    "birthYear": "1970",
    "nationality": "British-American",
    "directorName": "Christopher Nolan",
    "userId": "USER_UID",
    "directorId": "director1",
    "id": "director1"
  }
]
```

#### GET `/api/directors/director1`

Response `200`:

```json
{
  "firstName": "Christopher",
  "lastName": "Nolan",
  "birthYear": "1970",
  "nationality": "British-American",
  "directorName": "Christopher Nolan",
  "userId": "USER_UID",
  "directorId": "director1",
  "id": "director1"
}
```

#### POST `/api/directors`

Request:

```json
{
  "firstName": "Christopher",
  "lastName": "Nolan",
  "birthYear": "1970",
  "nationality": "British-American"
}
```

Response `201`:

```json
{
  "message": "directors record created successfully",
  "data": {
    "firstName": "Christopher",
    "lastName": "Nolan",
    "birthYear": "1970",
    "nationality": "British-American",
    "directorName": "Christopher Nolan",
    "userId": "USER_UID",
    "directorId": "director1",
    "id": "director1"
  }
}
```

#### PATCH `/api/directors/director1`

Request:

```json
{
  "nationality": "British"
}
```

Response `200`:

```json
{
  "message": "directors record updated successfully",
  "data": {
    "firstName": "Christopher",
    "lastName": "Nolan",
    "birthYear": "1970",
    "nationality": "British",
    "directorName": "Christopher Nolan",
    "userId": "USER_UID",
    "directorId": "director1",
    "id": "director1"
  }
}
```

#### PUT `/api/directors/director1`

Request:

```json
{
  "nationality": "British"
}
```

Response `200`:

```json
{
  "message": "directors record updated successfully",
  "data": {
    "firstName": "Christopher",
    "lastName": "Nolan",
    "birthYear": "1970",
    "nationality": "British",
    "directorName": "Christopher Nolan",
    "userId": "USER_UID",
    "directorId": "director1",
    "id": "director1"
  }
}
```

#### DELETE `/api/directors/director1`

Response `200`:

```json
{
  "message": "directors record deleted successfully",
  "id": "director1"
}
```

Unknown ID returns `404`: `directors record not found`.

### Movie Actors

`movieId`, `actorId` and `movieActorId` (the character name) are required. `characterName` is accepted on POST.

#### GET `/api/movie-actors`

Response `200`:

```json
[
  {
    "movieId": "movie1",
    "actorId": "actor1",
    "movieActorId": "Neo",
    "userId": "USER_UID",
    "id": "movieActor1"
  }
]
```

#### GET `/api/movie-actors/movieActor1`

Response `200`:

```json
{
  "movieId": "movie1",
  "actorId": "actor1",
  "movieActorId": "Neo",
  "userId": "USER_UID",
  "id": "movieActor1"
}
```

#### POST `/api/movie-actors`

Request:

```json
{
  "movieId": "movie1",
  "actorId": "actor1",
  "movieActorId": "Neo"
}
```

Response `201`:

```json
{
  "message": "movieActors record created successfully",
  "data": {
    "movieId": "movie1",
    "actorId": "actor1",
    "movieActorId": "Neo",
    "userId": "USER_UID",
    "id": "movieActor1"
  }
}
```

#### PATCH `/api/movie-actors/movieActor1`

Request:

```json
{
  "movieActorId": "Thomas Anderson"
}
```

Response `200`:

```json
{
  "message": "movieActors record updated successfully",
  "data": {
    "movieId": "movie1",
    "actorId": "actor1",
    "movieActorId": "Thomas Anderson",
    "userId": "USER_UID",
    "id": "movieActor1"
  }
}
```

#### PUT `/api/movie-actors/movieActor1`

Request:

```json
{
  "movieActorId": "Thomas Anderson"
}
```

Response `200`:

```json
{
  "message": "movieActors record updated successfully",
  "data": {
    "movieId": "movie1",
    "actorId": "actor1",
    "movieActorId": "Thomas Anderson",
    "userId": "USER_UID",
    "id": "movieActor1"
  }
}
```

#### DELETE `/api/movie-actors/movieActor1`

Response `200`:

```json
{
  "message": "movieActors record deleted successfully",
  "id": "movieActor1"
}
```

Unknown ID returns `404`: `movieActors record not found`.

### Reviews

`movieId`, `reviewerName`, `comment` and `rating` (0 to 10) are required.

#### GET `/api/reviews`

Response `200`:

```json
[
  {
    "movieId": "movie1",
    "reviewerName": "Sample User",
    "rating": 9,
    "comment": "A great movie.",
    "userId": "USER_UID",
    "reviewId": "review1",
    "id": "review1"
  }
]
```

#### GET `/api/reviews/review1`

Response `200`:

```json
{
  "movieId": "movie1",
  "reviewerName": "Sample User",
  "rating": 9,
  "comment": "A great movie.",
  "userId": "USER_UID",
  "reviewId": "review1",
  "id": "review1"
}
```

#### POST `/api/reviews`

Request:

```json
{
  "movieId": "movie1",
  "reviewerName": "Sample User",
  "rating": 9,
  "comment": "A great movie."
}
```

Response `201`:

```json
{
  "message": "reviews record created successfully",
  "data": {
    "movieId": "movie1",
    "reviewerName": "Sample User",
    "rating": 9,
    "comment": "A great movie.",
    "userId": "USER_UID",
    "reviewId": "review1",
    "id": "review1"
  }
}
```

#### PATCH `/api/reviews/review1`

Request:

```json
{
  "rating": 10
}
```

Response `200`:

```json
{
  "message": "reviews record updated successfully",
  "data": {
    "movieId": "movie1",
    "reviewerName": "Sample User",
    "rating": 10,
    "comment": "A great movie.",
    "userId": "USER_UID",
    "reviewId": "review1",
    "id": "review1"
  }
}
```

#### PUT `/api/reviews/review1`

Request:

```json
{
  "rating": 10
}
```

Response `200`:

```json
{
  "message": "reviews record updated successfully",
  "data": {
    "movieId": "movie1",
    "reviewerName": "Sample User",
    "rating": 10,
    "comment": "A great movie.",
    "userId": "USER_UID",
    "reviewId": "review1",
    "id": "review1"
  }
}
```

#### DELETE `/api/reviews/review1`

Response `200`:

```json
{
  "message": "reviews record deleted successfully",
  "id": "review1"
}
```

Unknown ID returns `404`: `reviews record not found`.

## Authentication Errors

**Missing token**, response `401`:

```json
{ "message": "Authentication required" }
```

**Invalid token**, response `401`:

```json
{ "message": "Invalid or expired Firebase token" }
```

## Status Codes

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 400 | Invalid or missing fields |
| 401 | Missing or invalid token, or failed login |
| 403 | Not the record's owner |
| 404 | Record not found |
| 429 | Too many login attempts |
| 500 | Server error |
| 502 / 503 | Firebase unavailable or not configured |

## Security

Never commit `.env` or `credentials/serviceAccountKey.json`.