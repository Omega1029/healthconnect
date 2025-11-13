# MediLink (Health Connect)

A HIPAA-compliant medical web application for secure patient-physician communication and health data management, built for Clark Atlanta University's Cyber-Physical Systems Department.

## Overview

MediLink is a comprehensive healthcare management platform that enables:
- **Patients** to track symptoms, view lab results, request prescription refills, and communicate securely with physicians
- **Physicians** to monitor patient health, approve refills, review lab results, and provide care remotely
- **Administrators** to manage users, audit system access, and ensure compliance

## Features

### Patient Features
- Symptom tracking with severity ratings
- Prescription management and refill requests
- Lab results viewing with reference ranges
- Secure messaging with healthcare providers
- AI-generated medical visit summaries
- Health data visualization

### Physician Features
- Patient dashboard with high-severity alerts
- Prescription refill approval workflow
- Lab result review and annotation
- Secure patient communication
- Patient assignment management
- Medical summary generation

### Security & Compliance
- HIPAA-compliant data storage and transmission
- Row Level Security (RLS) on all database tables
- Comprehensive audit logging
- Role-based access control (RBAC)
- Encrypted data at rest and in transit
- Secure authentication with Supabase Auth

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Backend**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Hosting**: Deployable to any static hosting platform

## Database Schema

### Core Tables
- `profiles` - User account information
- `patients` - Patient-specific medical data
- `physicians` - Physician credentials and specialties
- `symptoms` - Patient-reported symptoms
- `prescriptions` - Medication prescriptions
- `lab_results` - Laboratory test results
- `messages` - Secure patient-physician messaging
- `medical_summaries` - AI-generated visit summaries
- `audit_logs` - HIPAA-compliant access logs
- `patient_physicians` - Patient-physician assignments

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Supabase account and project

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd medilink
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
```bash
# Copy .env.example to .env
cp .env.example .env

# Update with your Supabase credentials
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Run database migrations
- The database schema is automatically set up when you first deploy
- See migration files in the Supabase dashboard

5. Create demo accounts (optional)
- See `DEMO_SETUP.md` for instructions on creating demo accounts
- Use the Supabase Dashboard to create auth users

6. Start the development server
```bash
npm run dev
```

7. Build for production
```bash
npm run build
```

## Demo Accounts

For testing purposes, demo accounts can be created with these credentials:

**Patient**: patient1@medilink.health / password123
**Physician**: physician1@medilink.health / password123

See `DEMO_SETUP.md` for the complete list of 30 demo accounts (10 of each role).

## Project Structure

```
medilink/
├── src/
│   ├── components/         # Reusable React components
│   ├── contexts/           # React context providers (Auth)
│   ├── lib/               # Utility libraries (Supabase client)
│   ├── pages/             # Main application pages
│   │   ├── Login.tsx
│   │   ├── PatientDashboard.tsx
│   │   └── PhysicianDashboard.tsx
│   ├── App.tsx            # Main application component
│   └── main.tsx           # Application entry point
├── scripts/               # Utility scripts
│   ├── seed-demo.ts       # Demo data seeding script
│   └── seed-demo-data.sql # SQL seeding script
├── public/                # Static assets
└── dist/                  # Production build output
```

## Security Considerations

### HIPAA Compliance
- All Protected Health Information (PHI) is encrypted
- Database implements Row Level Security (RLS)
- All data access is logged in audit_logs table
- Session management with automatic timeout
- Secure authentication with MFA support ready

### Access Control
- Patient role: Can only access own health data
- Physician role: Can access assigned patients' data
- Administrator role: System-wide access with audit trail

### Data Protection
- TLS 1.2+ for data in transit
- AES-256 encryption for data at rest
- Secure password hashing via Supabase Auth
- No PHI in application logs or error messages

## Development

### Running Tests
```bash
npm run test
```

### Type Checking
```bash
npm run typecheck
```

### Linting
```bash
npm run lint
```

## Deployment

### Building for Production
```bash
npm run build
```

The production build will be output to the `dist/` directory and can be deployed to:
- Vercel
- Netlify
- AWS S3 + CloudFront
- Any static hosting platform

### Environment Variables
Ensure the following environment variables are set in your production environment:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Roadmap

### Phase 1 (Current) - Core Features
- ✅ User authentication and authorization
- ✅ Patient and physician dashboards
- ✅ Symptom tracking
- ✅ Prescription management
- ✅ Lab results viewing
- ✅ Secure messaging

### Phase 2 - Enhanced Features
- Multi-factor authentication (MFA)
- AI-powered medical summaries (integration ready)
- Predictive scheduling
- AI triage assistant
- Appointment scheduling
- Video consultations

### Phase 3 - Advanced Features
- Wearable device integration
- Patient portals with family access
- EHR system interoperability (FHIR)
- Advanced analytics and reporting
- Mobile applications (iOS/Android)
- Blockchain audit trail

## Contributing

This project is part of an academic initiative at Clark Atlanta University.

### Team
- **Planning**: Christina
- **Analysis**: Savannah
- **Design**: Derrien
- **Development**: Justin

## License

This project is developed for educational purposes at Clark Atlanta University.

## Compliance & Legal

### HIPAA Notice
This application is designed to be HIPAA-compliant. Organizations deploying this system must:
- Sign Business Associate Agreements (BAAs)
- Conduct regular security assessments
- Implement proper access controls
- Train staff on HIPAA requirements
- Maintain audit logs

### FDA Compliance
Medical device features must be reviewed for FDA compliance before production use.

### 21st Century Cures Act
This system supports interoperability and patient data access requirements.

## Support

For questions or issues, please contact the development team or refer to the documentation in the `docs/` directory.

## Acknowledgments

- Clark Atlanta University Cyber-Physical Systems Department
- Supabase for backend infrastructure
- React and Vite communities
- HIPAA Security Rule guidelines
