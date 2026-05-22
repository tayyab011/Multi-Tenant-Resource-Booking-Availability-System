# API Documentation

Base URL: `http://localhost:5050`

## Auth

### Register organization

`POST /api/auth/register-organization`

```json
{
  "organizationName": "Acme Corp",
  "timezone": "Asia/Dhaka",
  "adminName": "Admin User",
  "adminEmail": "admin@acme.com",
  "adminPassword": "password123",
  "bookingConfig": {
    "workingHours": { "start": "09:00", "end": "18:00" },
    "minBookingDurationMinutes": 15,
    "maxBookingDurationMinutes": 240,
    "maxAdvanceBookingDays": 30,
    "slotIntervalMinutes": 15
  }
}
```

### Login

`POST /api/auth/login`

```json
{
  "organizationId": "665f1c2b5e9f1a0012345678",
  "email": "admin@acme.com",
  "password": "password123"
}
```

### Create employee (ORG_ADMIN)

`POST /api/auth/employees`

Headers: `Authorization: Bearer <token>`

```json
{
  "name": "Employee One",
  "email": "employee@acme.com",
  "password": "password123"
}
```

## Organization

### Get organization

`GET /api/organizations`

### Update organization (ORG_ADMIN)

`PATCH /api/organizations`

```json
{
  "name": "Acme Updated",
  "timezone": "Asia/Dhaka",
  "isActive": true,
  "bookingConfig": {
    "workingHours": { "start": "08:30", "end": "17:30" }
  }
}
```

## Resources

### Create resource (ORG_ADMIN)

`POST /api/resources`

```json
{
  "name": "Conference Room A",
  "type": "MEETING_ROOM",
  "description": "10 seats",
  "bufferMinutes": 15
}
```

### List resources

`GET /api/resources`

### Update resource (ORG_ADMIN)

`PATCH /api/resources/:resourceId`

### Delete resource (ORG_ADMIN)

`DELETE /api/resources/:resourceId`

## Bookings

### Create booking

`POST /api/bookings`

```json
{
  "resourceId": "665f1c2b5e9f1a001234abcd",
  "startLocal": "2026-05-22T10:00:00+06:00",
  "endLocal": "2026-05-22T11:00:00+06:00",
  "title": "Team sync",
  "notes": "Weekly meeting"
}
```

### List bookings

`GET /api/bookings?resourceId=&from=&to=`

Employees only receive their own bookings. Admins can filter by `userId`.

### Cancel booking

`PATCH /api/bookings/:bookingId/cancel`

## Availability

### Get slots

`GET /api/availability?resourceId=665f1c2b5e9f1a001234abcd&date=2026-05-22&durationMinutes=60`

Response:

```json
{
  "success": true,
  "data": {
    "organizationTimezone": "Asia/Dhaka",
    "resourceId": "665f1c2b5e9f1a001234abcd",
    "date": "2026-05-22",
    "durationMinutes": 60,
    "slots": [
      {
        "startUtc": "2026-05-22T04:00:00.000Z",
        "endUtc": "2026-05-22T05:00:00.000Z",
        "startLocal": "2026-05-22T10:00:00.000+06:00",
        "endLocal": "2026-05-22T11:00:00.000+06:00"
      }
    ]
  }
}
```

## Error Format

```json
{
  "success": false,
  "message": "Validation failed",
  "details": {}
}
```
