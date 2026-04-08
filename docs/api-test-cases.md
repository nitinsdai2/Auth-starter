# API Test Cases

| Test ID | Scenario | Input | Expected Output | Status |
| --- | --- | --- | --- | --- |
| REG-001 | Register a new user with valid data | `POST /api/register` with `{ "name": "Alice Johnson", "email": "alice@example.com", "password": "secret1" }` | `200 OK`, JSON with `success: true`, success message, and persisted user object without password hash | Pass |
| REG-002 | Register with uppercase email characters | `{ "name": "Alice Johnson", "email": "ALICE@EXAMPLE.COM", "password": "secret1" }` | `200 OK`, email is normalized and user is stored successfully | Pass |
| REG-003 | Register with minimum valid password length | `{ "name": "Bob Gray", "email": "bob@example.com", "password": "123456" }` | `200 OK`, user is created successfully | Pass |
| REG-004 | Register with duplicate email | Submit the same email twice | `400 Bad Request`, JSON message `A user with this email already exists.` | Pass |
| REG-005 | Register with missing `name` | `{ "email": "alice@example.com", "password": "secret1" }` | `400 Bad Request`, JSON message that all required fields are needed | Pass |
| REG-006 | Register with missing `email` | `{ "name": "Alice Johnson", "password": "secret1" }` | `400 Bad Request`, required field validation error | Pass |
| REG-007 | Register with missing `password` | `{ "name": "Alice Johnson", "email": "alice@example.com" }` | `400 Bad Request`, required field validation error | Pass |
| REG-008 | Register with empty strings | `{ "name": "", "email": "", "password": "" }` | `400 Bad Request`, required field validation error | Pass |
| REG-009 | Register with whitespace-only `name` | `{ "name": "   ", "email": "alice@example.com", "password": "secret1" }` | `400 Bad Request`, JSON message that required registration fields are missing after normalization | Pass |
| REG-010 | Register with invalid email format | `{ "name": "Alice Johnson", "email": "aliceexample.com", "password": "secret1" }` | `400 Bad Request`, JSON message asking for a valid email | Pass |
| REG-011 | Register with too-short password | `{ "name": "Alice Johnson", "email": "alice@example.com", "password": "123" }` | `400 Bad Request`, JSON message that password must be between 6 and 128 characters | Pass |
| REG-012 | Register with overlong name | `name` longer than 80 characters | `400 Bad Request`, JSON message that name cannot exceed 80 characters | Pass |
| REG-013 | Register with numeric password value | `{ "name": "Alice Johnson", "email": "alice@example.com", "password": 123456 }` | `400 Bad Request`, validation error because password must be a string | Pass |
| REG-014 | Register with unexpected extra field | `{ "name": "Alice Johnson", "email": "alice@example.com", "password": "secret1", "role": "admin" }` | `200 OK`, extra field ignored and only supported fields are stored | Pass |
| REG-015 | Register with malformed JSON body | Invalid JSON payload | `400 Bad Request`, JSON message `Invalid JSON payload.` | Pass |
| LOG-001 | Login with valid credentials | Existing email and correct password | `200 OK`, JSON with success message, signed JWT token, and user object | Pass |
| LOG-002 | Login with uppercase email matching stored account | `ALICE@EXAMPLE.COM` and correct password | `200 OK`, login succeeds because email is normalized | Pass |
| LOG-003 | Login with wrong password | Correct email and incorrect password | `401 Unauthorized`, JSON message `Invalid email or password.` | Pass |
| LOG-004 | Login with unregistered email | Unknown email and any password | `401 Unauthorized`, JSON invalid credential message | Pass |
| LOG-005 | Login with missing `email` | `{ "password": "secret1" }` | `400 Bad Request`, JSON message that email and password are required | Pass |
| LOG-006 | Login with missing `password` | `{ "email": "alice@example.com" }` | `400 Bad Request`, JSON validation error | Pass |
| LOG-007 | Login with malformed email format | `{ "email": "bad-email", "password": "secret1" }` | `400 Bad Request`, JSON message asking for a valid email address | Pass |
| LOG-008 | Login with malformed JSON body | Invalid JSON payload | `400 Bad Request`, JSON message `Invalid JSON payload.` | Pass |
| PROF-001 | Get profile with valid token | `GET /api/profile` with `Authorization: Bearer <jwt>` | `200 OK`, JSON with current user profile and no password hash | Pass |
| PROF-002 | Get profile without authorization header | `GET /api/profile` without token | `401 Unauthorized`, JSON message that authorization token is required | Pass |
| PROF-003 | Get profile with invalid token | `Authorization: Bearer invalid-token` | `401 Unauthorized`, JSON message `Invalid or expired token.` | Pass |
| PROF-004 | Get profile with expired token | Use an expired JWT | `401 Unauthorized`, JSON message `Invalid or expired token.` | Pass |
| PROF-005 | Get profile with wrong auth scheme | `Authorization: Basic abc123` | `401 Unauthorized`, JSON message that authorization token is required | Pass |
| PROF-006 | Get profile after updating account name | Login, update profile, then fetch profile | `200 OK`, updated name is returned from the database | Pass |
| PROF-007 | Get profile after server restart | Login, restart server, then call profile with same token | `200 OK`, token still works if not expired because user data is persisted in the database and JWT is stateless | Pass |
