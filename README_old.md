# Emergency Notification System (ENS)

**Rapid Communication with Your Representatives**

Emergency Notification System (ENS) is a rapid communication platform that enables citizens to send urgent messages to their Prince George's County school representatives via email and SMS.

![ENS Dashboard](https://img.shields.io/badge/Status-In%20Development-yellow)
![License](https://img.shields.io/badge/License-MIT-blue)

## 🎯 Features

- **9 PGCPS Districts** - Complete coverage of all Prince George's County school districts
- **112+ Representatives** - School board members, county council, state senators, and delegates
- **Multi-Channel Messaging** - Send via email or SMS
- **Message History** - Track all sent messages and delivery status
- **Modern UI** - Clean, responsive design built with React 19 and Tailwind CSS 4
- **Secure Authentication** - OAuth-based user authentication

## 🚀 Tech Stack

### Frontend
- **React 19** - Latest React with modern features
- **TypeScript** - Type-safe development
- **Tailwind CSS 4** - Modern utility-first styling
- **shadcn/ui** - Beautiful, accessible component library
- **tRPC** - End-to-end typesafe APIs
- **Wouter** - Lightweight routing

### Backend
- **Node.js 22** - Latest LTS version
- **Express 4** - Web server framework
- **tRPC 11** - Type-safe API layer
- **Drizzle ORM** - Type-safe database toolkit
- **MySQL (TiDB)** - Scalable database

### Infrastructure
- **Manus OAuth** - Authentication service
- **AWS Lambda** - Serverless hosting (planned)
- **SendGrid** - Email delivery (planned)
- **Twilio** - SMS delivery (planned)

## 📋 Prerequisites

- Node.js 22+
- pnpm 9+
- MySQL database
- Manus account (for OAuth)

## 🛠️ Installation

1. **Clone the repository**
```bash
git clone https://github.com/Kinglyonz/voiceup.git
cd voiceup
```

2. **Install dependencies**
```bash
pnpm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
DATABASE_URL=mysql://user:password@host:port/database
JWT_SECRET=your-secret-key
VITE_APP_ID=your-manus-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://auth.manus.im
```

4. **Push database schema**
```bash
pnpm db:push
```

5. **Seed the database**
```bash
node seed-db.mjs
```

6. **Start development server**
```bash
pnpm dev
```

The app will be available at `http://localhost:3000`

## 📁 Project Structure

```
voiceup/
├── client/                 # Frontend React application
│   ├── public/            # Static assets
│   └── src/
│       ├── components/    # Reusable UI components
│       ├── pages/         # Page components
│       ├── lib/           # Utilities and tRPC client
│       └── App.tsx        # Main app component
├── server/                # Backend Express application
│   ├── _core/            # Core server infrastructure
│   ├── db.ts             # Database query helpers
│   └── routers.ts        # tRPC API routes
├── drizzle/              # Database schema and migrations
│   └── schema.ts         # Database tables
├── shared/               # Shared types and constants
└── prince_georges_county_reps.json  # Representative data
```

## 🗄️ Database Schema

### Tables
- **users** - User accounts and authentication
- **school_districts** - 9 PGCPS districts
- **representatives** - 112+ local and state representatives
- **messages** - Sent message history and status

## 🔧 Development

### Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm test` - Run tests
- `pnpm db:push` - Push schema changes to database
- `pnpm lint` - Lint code

### Database Management

**Push schema changes:**
```bash
pnpm db:push
```

**Generate migrations:**
```bash
pnpm drizzle-kit generate
```

**Run migrations:**
```bash
pnpm drizzle-kit migrate
```

## 📊 Representative Data

ENS includes comprehensive contact information for:
- **School Board Members** - 9 district representatives
- **County Council Members** - Local government representatives
- **State Senators** - Maryland state senators
- **State Delegates** - Maryland state delegates

All data is stored in `prince_georges_county_reps.json` and loaded into the database.

## 🚧 Roadmap

### Phase 1: Core Functionality (In Progress)
- [x] Database schema and data seeding
- [x] User authentication
- [x] District and representative management
- [x] Message composition UI
- [ ] SendGrid email integration
- [ ] Twilio SMS integration
- [ ] Delivery status tracking

### Phase 2: Production Ready
- [ ] Error tracking (Sentry)
- [ ] Security hardening (Cloudflare)
- [ ] Monitoring and logging
- [ ] Deployment to AWS Lambda

### Phase 3: Enhanced Features
- [ ] Message templates
- [ ] Draft management
- [ ] Advanced search and filtering
- [ ] Analytics dashboard
- [ ] Campaign management

### Phase 4: Scale
- [ ] Multi-region support
- [ ] Public API
- [ ] Mobile apps

## 🔐 Security

- OAuth 2.0 authentication
- JWT-based session management
- Environment variable protection
- SQL injection prevention
- XSS protection
- Rate limiting (planned)

## 📝 License

MIT License - see LICENSE file for details

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📧 Contact

Khalil Lyons - [@Kinglyonz](https://github.com/Kinglyonz)

Project Link: [https://github.com/Kinglyonz/voiceup](https://github.com/Kinglyonz/voiceup)

## 🙏 Acknowledgments

- Prince George's County Public Schools for district information
- Maryland General Assembly for representative data
- Manus platform for authentication infrastructure
- shadcn/ui for beautiful component library

---

**Built with ❤️ for civic engagement in Prince George's County, Maryland**
