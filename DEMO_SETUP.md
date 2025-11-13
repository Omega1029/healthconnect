# MediLink Demo Account Setup

This document provides instructions for creating demo accounts for the MediLink application.

## Demo Account Credentials

### Patients (10 accounts)
1. **Email:** patient1@medilink.health | **Password:** password123
2. **Email:** patient2@medilink.health | **Password:** password123
3. **Email:** patient3@medilink.health | **Password:** password123
4. **Email:** patient4@medilink.health | **Password:** password123
5. **Email:** patient5@medilink.health | **Password:** password123
6. **Email:** patient6@medilink.health | **Password:** password123
7. **Email:** patient7@medilink.health | **Password:** password123
8. **Email:** patient8@medilink.health | **Password:** password123
9. **Email:** patient9@medilink.health | **Password:** password123
10. **Email:** patient10@medilink.health | **Password:** password123

### Physicians (10 accounts)
1. **Email:** physician1@medilink.health | **Password:** password123 | **Specialty:** Cardiology
2. **Email:** physician2@medilink.health | **Password:** password123 | **Specialty:** Neurology
3. **Email:** physician3@medilink.health | **Password:** password123 | **Specialty:** Pediatrics
4. **Email:** physician4@medilink.health | **Password:** password123 | **Specialty:** Orthopedics
5. **Email:** physician5@medilink.health | **Password:** password123 | **Specialty:** Dermatology
6. **Email:** physician6@medilink.health | **Password:** password123 | **Specialty:** Psychiatry
7. **Email:** physician7@medilink.health | **Password:** password123 | **Specialty:** Internal Medicine
8. **Email:** physician8@medilink.health | **Password:** password123 | **Specialty:** Oncology
9. **Email:** physician9@medilink.health | **Password:** password123 | **Specialty:** Emergency Medicine
10. **Email:** physician10@medilink.health | **Password:** password123 | **Specialty:** Family Medicine

### Administrators (10 accounts)
1. **Email:** admin1@medilink.health | **Password:** password123
2. **Email:** admin2@medilink.health | **Password:** password123
3. **Email:** admin3@medilink.health | **Password:** password123
4. **Email:** admin4@medilink.health | **Password:** password123
5. **Email:** admin5@medilink.health | **Password:** password123
6. **Email:** admin6@medilink.health | **Password:** password123
7. **Email:** admin7@medilink.health | **Password:** password123
8. **Email:** admin8@medilink.health | **Password:** password123
9. **Email:** admin9@medilink.health | **Password:** password123
10. **Email:** admin10@medilink.health | **Password:** password123

## Setup Instructions

### Automatic Setup (Recommended)

Run the demo data seeding script:

```bash
npm run seed-demo
```

### Manual Setup via Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to Authentication > Users
3. Click "Add User" for each demo account
4. Enter the email and password from the lists above
5. After creating auth users, the profiles will be automatically created via database triggers

### Using SQL Script

You can also run the SQL script provided in `scripts/seed-demo-data.sql` in the Supabase SQL Editor.

## Demo Data Included

The demo setup includes:

- **30 user accounts** (10 patients, 10 physicians, 10 administrators)
- **Sample symptoms** for patients
- **Sample prescriptions** linking patients to physicians
- **Sample lab results**
- **Sample messages** between patients and physicians
- **Patient-physician assignments**

## Testing the Application

1. Log in with any demo account credentials
2. Patients can:
   - View their symptoms, prescriptions, lab results
   - Request prescription refills
   - View messages from physicians

3. Physicians can:
   - View refill requests and approve/deny them
   - Monitor high-severity symptoms
   - Review pending lab results
   - View messages from patients

4. Administrators can:
   - Manage all user accounts
   - View audit logs
   - Oversee system-wide operations

## Security Note

These are demo accounts for development and testing purposes only. In production:
- Use strong, unique passwords
- Enable multi-factor authentication (MFA)
- Follow HIPAA compliance guidelines
- Regularly rotate credentials
- Implement proper access controls
