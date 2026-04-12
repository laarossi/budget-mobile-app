# Backend Integration Guide: Signup & Onboarding Flow

This document outlines the API endpoints and data structures required for the user signup and onboarding process.

## 1. Authentication (Initial Step)
**Screen:** `(auth)/signup`

- **Endpoint:** `POST /api/auth/signup`
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "strongpassword123"
  }
  ```
- **Expected Response:**
  ```json
  {
    "success": true,
    "token": "jwt_token_here",
    "user_id": "uuid-12345"
  }
  ```
- **Note:** This call should create the user record and return an authentication token.

## 2. Personal Information (Mandatory)
**Screen:** `onboarding/personal-info`

- **Endpoint:** `POST /api/user/profile` (or `PATCH /api/user/profile`)
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "firstName": "John",
    "lastName": "Doe",
    "age": 25,
    "gender": "male",
    "country": "US",
    "currency": "USD"
  }
  ```
- **Expected Response:**
  ```json
  { "success": true }
  ```

## 3. Monthly Income (Optional)
**Screen:** `onboarding/income`

- **Endpoint:** `POST /api/user/income`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "amount": 5000,
    "currency": "USD"
  }
  ```
- **Note:** This step can be skipped by the user.

## 4. Budgets (Optional - Multiple)
**Screen:** `onboarding/budget`

- **Endpoint:** `POST /api/user/budgets`
- **Headers:** `Authorization: Bearer <token>`
- **Request Body:**
  ```json
  {
    "budgets": [
      {
        "category": "Food",
        "monthlyLimit": 500
      },
      {
        "category": "Rent",
        "monthlyLimit": 1500
      }
    ]
  }
  ```
- **Note:** Users can add multiple budgets or skip this step entirely.

---

## Social Login Flow
**Screen:** `(auth)/signup` (Google/Apple buttons)

- **Endpoint:** `POST /api/auth/social-login`
- **Request Body:**
  ```json
  {
    "provider": "google",
    "token": "social_provider_token"
  }
  ```
- **Flow:** If it's a new user, they should be redirected to the **Personal Information** step of onboarding.
