# Emergency Notification System (ENS)

A rapid communication platform for sending urgent messages to Prince George's County school representatives, including state senators, delegates, and municipal officials.

![Emergency Theme](https://img.shields.io/badge/Theme-Emergency-red)
![Status](https://img.shields.io/badge/Status-Production%20Ready-green)
![License](https://img.shields.io/badge/License-MIT-blue)

## 🚨 Overview

The Emergency Notification System enables authorized school officials to quickly contact government representatives during emergencies, safety incidents, or important announcements. The system features a professional emergency-themed interface and comprehensive contact management.

### Key Features

- **208 PGCPS Schools** - Complete database of Prince George's County Public Schools
- **112+ Representatives** - State senators, delegates, and municipal officials
- **Emergency Theme** - Professional red/black urgent styling throughout
- **Message Templates** - Pre-defined templates for common emergency scenarios
- **Message History** - Track all sent messages with delivery status
- **CSV Export** - Export message history for reporting
- **School Search** - Autocomplete search with type filters
- **Confirmation Dialog** - Prevent accidental sends with recipient preview
- **Test Mode** - Safe testing environment with test email addresses
- **Responsive Design** - Mobile-friendly layout
- **Light/Dark Mode** - Theme toggle support

## 🏗️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **TailwindCSS** for styling
- **shadcn/ui** components
- **Wouter** for routing
- **tRPC** for type-safe API calls
- **Lucide React** for icons

### Backend
- **Express.js** server
- **tRPC** for API layer
- **Drizzle ORM** for database operations
- **MySQL/TiDB** database
- **SendGrid** for email delivery
- **Manus OAuth** for authentication

## 📦 Installation

### Prerequisites

- Node.js 22+ 
- MySQL 8+ or TiDB
- pnpm (recommended) or npm

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/Kinglyonz/dtsa-agent.git
   cd dtsa-agent
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Configure environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   # Database Configuration
   DATABASE_URL=mysql://username:password@host:3306/database_name
   
   # OAuth Configuration
   VITE_APP_ID=emergency-notification-system
   OAUTH_SERVER_URL=https://api.manus.im
   VITE_OAUTH_PORTAL_URL=https://auth.manus.im
   
   # SendGrid Configuration (for email sending)
   SENDGRID_API_KEY=SG.your-api-key-here
   SENDGRID_FROM_EMAIL=notifications@yourdomain.com
   
   # Server Configuration
   PORT=3001
   ```

4. **Set up the database**
   ```bash
   # Push database schema
   pnpm db:push
   
   # Seed with initial data
   node seed-fresh.mjs
   ```

5. **Start development server**
   ```bash
   pnpm dev
   ```

   The application will be available at `http://localhost:3001`

## 🗄️ Database Schema

The system uses the following main tables:

- **schools** - PGCPS schools with addresses and district assignments
- **legislative_districts** - Maryland state legislative districts
- **municipalities** - PG County incorporated cities/towns
- **representatives** - State and local government officials
- **messages** - Sent message records
- **messageRecipients** - Individual recipient delivery tracking
- **messageTemplates** - Pre-defined message templates
- **users** - Authenticated users

## 🧪 Testing

### Test Demo School

The system includes a "Test Demo School" for safe testing:

- **Test School ID**: 60001
- **Test Recipients**:
  - khalil.lyons@orusgroup.com
  - khalillyons@gmail.com
  - gavin_stokes@orusgroup.com

**Safety Feature**: The Send button is disabled for all real schools to prevent accidental emails to actual government officials. Only "Test Demo School" allows sending.

### Running Tests

```bash
# Test database and API
node test-app.mjs

# Run unit tests (if available)
pnpm test
```

## 📚 Usage

### 1. Login
- Click "Sign In" on the login page
- Authenticate with Manus OAuth

### 2. Dashboard
- View message statistics
- See recent activity
- Access navigation menu

### 3. Compose Message
- Select a school from the dropdown
- Choose a message template or write custom message
- Review recipients list
- Confirm and send

### 4. Message History
- View all sent messages
- Click on a message to see details
- Export history to CSV

## 🔒 Security Features

- **OAuth Authentication** - Secure login via Manus OAuth
- **Protected Routes** - All API endpoints require authentication
- **Test Mode** - Send button disabled for real schools
- **Confirmation Dialog** - Requires confirmation before sending
- **Audit Trail** - All messages tracked in database

## 🎨 Emergency Theme

The application features a professional emergency broadcast system aesthetic:

- **Colors**: Emergency red (#DC2626), dark backgrounds, high contrast
- **Typography**: Bold, clear, urgent styling
- **Icons**: Warning symbols, security badges
- **Layout**: Clean, focused, minimal distractions

## 📁 Project Structure

```
/
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/         # Dashboard, Compose, History, etc.
│   │   ├── components/    # Reusable UI components
│   │   └── index.css      # Global styles and theme
├── server/                # Express backend
│   ├── _core/            # Server initialization
│   ├── routers.ts        # tRPC API endpoints
│   ├── db.ts             # Database queries
│   └── email.ts          # SendGrid integration
├── drizzle/              # Database schema
│   └── schema.ts         # Table definitions
├── seed-fresh.mjs        # Database seeding script
└── package.json          # Dependencies and scripts
```

## 🚀 Deployment

### Build for Production

```bash
pnpm build
```

This creates:
- `dist/` - Compiled server code
- `dist/public/` - Static frontend assets

### Start Production Server

```bash
pnpm start
```

### Environment Variables for Production

Ensure all required environment variables are set in your production environment:
- `DATABASE_URL` - Production database connection
- `SENDGRID_API_KEY` - Valid SendGrid API key
- `OAUTH_SERVER_URL` - OAuth server URL
- `PORT` - Server port (default: 3001)

## 📝 Scripts

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm db:push      # Push database schema
pnpm db:studio    # Open Drizzle Studio (database GUI)
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

- **Khalil Lyons** - Initial development
- **Orus Group** - Project sponsor

## 🙏 Acknowledgments

- Prince George's County Public Schools for school data
- Maryland General Assembly for representative information
- SendGrid for email delivery infrastructure
- Manus for OAuth authentication platform

## 📞 Support

For issues, questions, or contributions, please:
- Open an issue on GitHub
- Contact: khalil.lyons@orusgroup.com

---

**⚠️ Important**: This system is designed for authorized school officials only. Unauthorized access or misuse is prohibited.
