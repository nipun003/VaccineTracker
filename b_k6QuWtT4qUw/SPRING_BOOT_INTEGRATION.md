# Spring Boot Backend Integration Guide

## Overview
Your Next.js frontend has been connected to your Spring Boot backend. The API client automatically handles JWT token management and all HTTP requests to your backend.

## Environment Setup

### 1. Set Backend URL
Add the following environment variable in v0 project settings (Vars section):

```
NEXT_PUBLIC_API_URL=http://localhost:8080
```

For production, update to your production URL (e.g., `https://api.example.com`).

## API Client (`lib/api-client.ts`)

The API client is your central point for all backend communication. It automatically:
- Adds JWT tokens to every request header
- Handles CORS
- Parses JWT tokens to extract user info
- Manages authentication state

### Core Methods

#### Authentication
```typescript
// Login - returns token and user info
await apiClient.login(email, password);

// Register parent
await apiClient.registerParent(data);

// Register hospital/admin
await apiClient.registerAdmin(data);
```

#### Children Management
```typescript
// Get all children
await apiClient.getChildren();

// Get specific child
await apiClient.getChild(id);

// Create new child
await apiClient.createChild(data);

// Update child (not yet implemented in backend)
await apiClient.updateChild(id, data);

// Delete child (not yet implemented in backend)
await apiClient.deleteChild(id);
```

#### Vaccines Management
```typescript
// Get all vaccines
await apiClient.getVaccines();

// Create vaccine
await apiClient.createVaccine(data);

// Update vaccine
await apiClient.updateVaccine(id, data);

// Delete vaccine
await apiClient.deleteVaccine(id);
```

#### Vaccine Logs
```typescript
// Get vaccine logs (optionally filtered by childId and status)
await apiClient.getVaccineLogs(childId?, status?);

// Mark vaccine log as complete
await apiClient.markVaccineLogComplete(logId);
```

#### Dashboard & Reports
```typescript
// Get admin dashboard data
await apiClient.getAdminDashboard();

// Get parent dashboard data
await apiClient.getParentDashboard(childId);

// Generate PDF certificate
await apiClient.getPdfCertificate(childId);
```

#### Parent Management
```typescript
// Get all parents
await apiClient.getParents();

// Get specific parent
await apiClient.getParent(id);

// Delete parent
await apiClient.deleteParent(id);
```

## Updated Pages

The following pages have been updated to use the API client:

1. **Admin Dashboard** (`app/admin/dashboard/page.tsx`)
   - Fetches real data from `/admin/dashboard`
   - Displays stats and recent activity

2. **Admin Children** (`app/admin/children/page.tsx`)
   - List, create children from `/child` endpoint
   - Supports add/edit/delete operations
   - Note: Update and delete not yet implemented in backend

3. **Admin Vaccines** (`app/admin/vaccines/page.tsx`)
   - Full CRUD operations for vaccines
   - Fetches from `/vaccine` endpoint

4. **Vaccine Logs** (`app/admin/vaccine-logs/page.tsx`)
   - View all vaccine logs
   - Mark vaccinations as complete
   - Filters by child ID and status

5. **Parent Dashboard** (`app/parent/dashboard/page.tsx`)
   - Shows parent's children
   - Displays vaccination summary
   - Fetches from `/parent/dashboard/{childId}`

## Error Handling

All pages include:
- Loading states while fetching data
- Error messages displayed to users
- Try-catch blocks for API calls
- Console logging for debugging (with `[v0]` prefix)

## JWT Token Management

The API client automatically:
1. Extracts JWT tokens from login responses
2. Stores tokens in localStorage
3. Adds token to Authorization header for all requests
4. Parses JWT payload to extract user info (id, email, name, role)

To manually set/clear token:
```typescript
apiClient.setToken(token);      // Set token
apiClient.setToken(null);       // Clear token
```

## Data Field Mappings

Your frontend field names have been mapped to match your Spring Boot API:

| Frontend | Backend |
|----------|---------|
| `childName` | Child name field |
| `vaccineName` | Vaccine name field |
| `parentName` | Parent name field |
| `contact` | Parent contact field |
| `ageInMonths` | Age in months field |

## Missing/Incomplete Endpoints

The following backend endpoints are referenced but not yet fully implemented in your Spring Boot API:

1. **Update Child** - `PUT /child/{id}` - Not available
2. **Delete Child** - `DELETE /child/{id}` - Not available
3. **Record New Vaccine Log** - Specific endpoint needed for creating new logs

Contact your backend team to implement these endpoints if needed.

## Testing the Integration

1. Ensure Spring Boot backend is running on `http://localhost:8080`
2. Start the Next.js dev server: `pnpm dev`
3. Navigate to login page and test authentication
4. Check browser DevTools Console for any API errors
5. Look for `[v0]` prefixed logs for debugging information

## Common Issues & Solutions

### CORS Errors
- Ensure your Spring Boot backend has CORS configured to accept requests from your frontend URL
- Check `Origin` header in browser DevTools Network tab

### 401 Unauthorized
- Token may have expired - user needs to login again
- Check that `Authorization: Bearer <token>` header is being sent

### 404 Not Found
- Verify the endpoint exists in your Spring Boot API
- Check the URL in the API client matches your backend routes

### Network Errors
- Confirm `NEXT_PUBLIC_API_URL` environment variable is set correctly
- Verify Spring Boot backend is running and accessible

## Next Steps

1. Test login functionality to ensure JWT tokens work
2. Test CRUD operations on children and vaccines
3. Implement missing backend endpoints (update/delete child)
4. Add additional endpoints as needed
5. Configure production environment variables for deployment
