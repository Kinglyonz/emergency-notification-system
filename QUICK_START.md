# Emergency Notification System - Quick Start Guide

## Current Status

Your Emergency Notification System is **fully developed** and running on port 3001. All features are implemented and ready for testing once you configure the environment variables with actual credentials.

**Application URL:** https://3001-iivcbvwa75d1wr84h64x8-8e6111b8.manusvm.computer

---

## What's Working Right Now

The application successfully loads with the emergency theme styling. The login page displays correctly with the red emergency banner, yellow warning bar, and blue sign-in button. The theme toggle, sidebar navigation, and all UI components are fully functional.

---

## What Needs Configuration

To fully test and use the application, you need to provide three key environment variables:

### 1. Database Connection (DATABASE_URL)

The application requires a MySQL/TiDB database connection. This should be provided by your Manus deployment or TiDB cloud instance.

**Current value:** `mysql://root:password@localhost:3306/ens_db` (placeholder)

**Where to get it:** 
- Check your Manus app dashboard for the DATABASE_URL
- Or access your TiDB cloud console to get the connection string

**Format:** `mysql://username:password@host:port/database`

### 2. SendGrid API Key (SENDGRID_API_KEY)

Required for sending emails to representatives.

**Current value:** `your-sendgrid-api-key-here` (placeholder)

**Where to get it:**
- Log in to SendGrid.com
- Go to Settings → API Keys
- Create a new API key with "Mail Send" permissions
- Copy the key (starts with "SG.")

**Also set:** `SENDGRID_FROM_EMAIL` to your verified sender email address

### 3. OAuth App ID (VITE_APP_ID)

May need to be updated if you have a specific Manus app registration.

**Current value:** `emergency-notification-system`

**Where to get it:**
- Check your Manus app dashboard
- Or use the current value if it works

---

## How to Configure

Edit the file `/home/ubuntu/.env.local` and update these values:

```bash
# Replace with your actual database URL
DATABASE_URL=mysql://your-username:your-password@your-host:4000/your-database

# Replace with your actual SendGrid API key
SENDGRID_API_KEY=SG.your-actual-api-key-here
SENDGRID_FROM_EMAIL=notifications@yourdomain.com

# Update if you have a specific app ID
VITE_APP_ID=your-actual-app-id
```

After updating, restart the development server:

```bash
# Stop the current server (Ctrl+C if running in terminal)
# Or kill the process
pkill -f "tsx watch"

# Start the server again
cd /home/ubuntu
pnpm dev
```

---

## Testing Checklist

Once you've configured the environment variables:

1. **Login** - Click "Sign In" and authenticate with Manus OAuth
2. **Dashboard** - Verify statistics display (Messages Sent, Recipients Reached, Delivery Rate)
3. **Compose Message**:
   - Select "Test Demo School" from the dropdown
   - Choose a template or write a custom message
   - Click "Send" button
   - Confirm in the dialog
   - Verify success message appears
4. **Message History** - Check that sent messages appear in history
5. **CSV Export** - Export message history to verify data
6. **Theme Toggle** - Test light/dark mode switching
7. **Mobile View** - Test responsive design on mobile screen size

---

## Test Demo School

The application includes a "Test Demo School" that sends emails only to safe test addresses:

- khalil.lyons@orusgroup.com
- khalillyons@gmail.com
- gavin_stokes@orusgroup.com

**Safety Feature:** The Send button is disabled for all real schools to prevent accidental emails to actual government officials. Only "Test Demo School" allows sending.

---

## Project Structure

```
/home/ubuntu/
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/         # Dashboard, Compose, History, etc.
│   │   ├── components/    # UI components
│   │   └── index.css      # Emergency theme styles
├── server/                # Express backend
│   ├── routers.ts         # tRPC API endpoints
│   ├── db.ts              # Database queries
│   └── email.ts           # SendGrid integration
├── drizzle/               # Database schema
│   └── schema.ts          # Table definitions
├── .env.local             # Environment variables (CONFIGURE THIS)
└── package.json           # Dependencies
```

---

## Key Features Implemented

### Core Functionality
- 208 PGCPS schools with addresses and districts
- 112+ state and local representatives
- Email sending via SendGrid
- Message history tracking
- Dashboard statistics
- CSV export

### User Experience
- Emergency theme (red/black urgent styling)
- Light/dark mode toggle
- School search with autocomplete
- Message templates (lockdown, weather, safety, etc.)
- Confirmation dialog before sending
- Success/error feedback

### Safety Features
- Test Demo School for safe testing
- Send button disabled for real schools
- Confirmation dialog with recipient list
- Delivery status tracking

---

## Common Issues

### "Unexpected token '<'" Error
**Cause:** Database not connected  
**Solution:** Configure DATABASE_URL in .env.local

### "API key does not start with 'SG.'"
**Cause:** Invalid SendGrid API key  
**Solution:** Get real API key from SendGrid dashboard

### "OAuth ERROR: OAUTH_SERVER_URL is not configured"
**Cause:** Missing OAuth configuration (this is now fixed)  
**Solution:** Already configured in .env.local

### Dashboard shows "0" for all statistics
**Cause:** No messages sent yet OR database not connected  
**Solution:** Send a test message or check database connection

---

## Next Steps

1. **Configure Environment** - Update .env.local with real credentials
2. **Restart Server** - Apply the new configuration
3. **Test Login** - Authenticate with Manus OAuth
4. **Send Test Message** - Use Test Demo School
5. **Verify Email** - Check recipient inboxes
6. **Review History** - Confirm message was saved
7. **Deploy** - Once tested, deploy to production

---

## Support

If you encounter issues:

1. Check server logs for error messages
2. Verify environment variables are set correctly
3. Test database connection separately
4. Confirm SendGrid API key has correct permissions
5. Review FINDINGS_REPORT.md for detailed analysis

---

## Files Created During This Session

- `/home/ubuntu/.env.local` - Environment configuration
- `/home/ubuntu/FINDINGS_REPORT.md` - Detailed analysis
- `/home/ubuntu/todo_updates.md` - TODO list updates
- `/home/ubuntu/current_status.md` - Status summary
- `/home/ubuntu/QUICK_START.md` - This guide

---

**Last Updated:** December 17, 2024  
**Server Status:** Running on port 3001  
**Development Status:** Ready for testing with proper credentials
