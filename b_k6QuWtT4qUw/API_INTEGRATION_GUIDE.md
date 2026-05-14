# Spring Boot Backend Integration Guide

## Overview
This frontend is now connected to your Spring Boot backend at `http://localhost:8080`. All API calls are managed through a centralized API client with JWT token authentication.

## Environment Setup

### Required Environment Variables

Add the following to your `.env.local` file:

```
NEXT_PUBLIC_API_URL=http://localhost:8080
```

For production, update to your deployed backend URL:
```
NEXT_PUBLIC_API_URL=https://your-api-domain.com
```

## API Client

The `lib/api-client.ts` file contains a centralized API client that:
- Manages all HTTP requests to your Spring Boot backend
- Automatically includes JWT tokens in the `Authorization: Bearer <token>` header
- Handles token storage and 401 errors
- Provides typed methods for all API endpoints

## Integrated Endpoints

### Authentication
- ✅ `POST /auth/login` - Login (returns JWT token)
- ✅ `POST /hospital/register` - Register hospital/admin
- ✅ `POST /parent/register` - Register parent

### Children Management
- ✅ `GET /child` - Get all children
- ✅ `POST /child` - Create new child
- ⚠️ `PUT /child/{id}` - Update child (endpoint not implemented in backend)
- ⚠️ `DELETE /child/{id}` - Delete child (endpoint not implemented in backend)

### Vaccines
- ✅ `GET /vaccine` - Get all vaccines
- ✅ `POST /vaccine` - Create vaccine
- ✅ `PUT /vaccine/{id}` - Update vaccine
- ✅ `DELETE /vaccine/{id}` - Delete vaccine

### Vaccine Logs
- ✅ `GET /admin/log/filter` - Get vaccine logs with optional filters
- ✅ `PUT /admin/log/complete/{id}` - Mark vaccine log as completed

### Dashboards
- ✅ `GET /admin/dashboard` - Get admin dashboard data
- ✅ `GET /parent/dashboard/{childId}` - Get parent dashboard for specific child

### Parent Management
- ✅ `GET /parent` - Get all parents
- ✅ `GET /parent/{id}` - Get specific parent
- ✅ `DELETE /parent/{id}` - Delete parent

### PDF/Reports
- ✅ `GET /report/certificate/{childId}` - Generate vaccination certificate PDF

## Pages Integrated

### Admin Dashboard
- **File**: `app/admin/dashboard/page.tsx`
- **Features**: Fetches real dashboard data from `/admin/dashboard`
- **Status**: ✅ Integrated

### Admin Children Management
- **File**: `app/admin/children/page.tsx`
- **Features**: 
  - Loads children from `/child`
  - Creates new children via POST `/child`
  - Delete functionality via DELETE (depends on backend implementation)
- **Status**: ✅ Integrated (update/delete features pending backend endpoints)

### Parent Dashboard
- **File**: `app/parent/dashboard/page.tsx`
- **Features**: Fetches parent dashboard and children list
- **Status**: ✅ Integrated

## Remaining Pages to Integrate

The following pages still use mock data and need API integration:

1. **Admin - Vaccines** (`app/admin/vaccines/page.tsx`)
   - Use `apiClient.getVaccines()`, `apiClient.createVaccine()`, etc.

2. **Admin - Vaccine Logs** (`app/admin/vaccine-logs/page.tsx`)
   - Use `apiClient.getVaccineLogs()`, `apiClient.markVaccineLogComplete()`

3. **Parent - Upcoming** (`app/parent/upcoming/page.tsx`)
   - Fetch upcoming vaccinations

4. **Parent - History** (`app/parent/history/page.tsx`)
   - Fetch completed vaccinations

5. **Parent - Certificate** (`app/parent/certificate/page.tsx`)
   - Use `apiClient.getPdfCertificate(childId)`

## Token Management

Tokens are automatically:
- Stored in `localStorage` under key `authToken`
- Included in all API requests via `Authorization` header
- Cleared on logout
- Validated on app load and restored if valid

## Error Handling

All API errors are caught and logged with `[v0]` prefix for debugging:
```javascript
console.error('[v0] Error message:', error);
```

Look for these logs in the browser console when debugging API issues.

## Common Issues

### 401 Unauthorized
- Token is invalid or expired
- User needs to log in again
- Check browser localStorage for `authToken`

### CORS Errors
- Ensure your Spring Boot backend has CORS enabled
- Add this to your Spring Boot config:
```java
@Configuration
public class CorsConfig {
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:3000", "http://localhost:3001"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
```

### Connection Refused
- Ensure Spring Boot backend is running on `http://localhost:8080`
- Check the `NEXT_PUBLIC_API_URL` environment variable
- Verify network connectivity

## Next Steps

1. Set `NEXT_PUBLIC_API_URL=http://localhost:8080` in your environment
2. Start your Spring Boot backend
3. Test login functionality
4. Integrate remaining pages with API calls
5. Add any missing backend endpoints (update child, delete child, etc.)
