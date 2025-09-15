# HVAC AI Assistant

A comprehensive AI-powered troubleshooting assistant for HVAC technicians, providing real-time support and knowledge sharing.

## Features

- **AI-Powered Troubleshooting**: Get instant help with HVAC system issues
- **User Authentication**: Secure signup and login system
- **Subscription Plans**: Multiple tiers including free and paid options
- **Responsive Design**: Works on desktop and mobile devices
- **Knowledge Base**: Access to a comprehensive library of HVAC information
- **Usage Tracking**: Monitor your troubleshooting history and progress

## Tech Stack

### Frontend
- React with TypeScript
- Material-UI (MUI) for UI components
- React Router for navigation
- Redux for state management
- Axios for API calls

### Backend
- Node.js with Express
- Supabase for authentication and database
- OpenAI API for AI capabilities
- Stripe for payment processing

### Development Tools
- TypeScript for type safety
- ESLint and Prettier for code quality
- React Testing Library for testing
- Husky for Git hooks

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Supabase account
- OpenAI API key
- Stripe account

### Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Server
PORT=5000
NODE_ENV=development

# Supabase
SUPABASE_URL=your_supabase_url_here
SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_KEY=your_supabase_service_key_here

# Stripe
STRIPE_SECRET_KEY=your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret_here
STRIPE_PRICE_MONTHLY=price_your_monthly_price_id
STRIPE_PRICE_YEARLY=price_your_yearly_price_id
STRIPE_PRICE_LIFETIME=price_your_lifetime_price_id

# OpenAI
OPENAI_API_KEY=your_openai_api_key_here

# App
APP_URL=http://localhost:3000
JWT_SECRET=your_jwt_secret_here
```

Create a `.env` file in the `client` directory with the following variables:

```env
REACT_APP_SUPABASE_URL=your_supabase_url_here
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key_here
REACT_APP_API_URL=http://localhost:5000
REACT_APP_STRIPE_PUBLIC_KEY=your_stripe_public_key_here
```

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/hvac-ai-assistant.git
   cd hvac-ai-assistant
   ```

2. Install server dependencies:
   ```bash
   npm install
   ```

3. Install client dependencies:
   ```bash
   cd client
   npm install
   cd ..
   ```

### Running the Application

1. Start the backend server:
   ```bash
   npm run server
   ```

2. In a new terminal, start the frontend development server:
   ```bash
   cd client
   npm start
   ```

3. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

## Available Scripts

In the project directory, you can run:

### Server
- `npm start` - Start the production server
- `npm run server` - Start the development server with nodemon
- `npm test` - Run tests

### Client
- `npm start` - Start the React development server
- `npm test` - Launch the test runner
- `npm run build` - Build the app for production
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

## Project Structure

```
hvac-ai-assistant/
├── client/                  # Frontend React application
│   ├── public/              # Static files
│   └── src/                 # Source files
│       ├── components/      # Reusable components
│       ├── contexts/        # React contexts
│       ├── pages/           # Page components
│       ├── services/        # API services
│       ├── types/           # TypeScript type definitions
│       ├── utils/           # Utility functions
│       ├── App.tsx          # Main App component
│       └── index.tsx        # Entry point
├── server/                  # Backend Express server
│   ├── config/              # Configuration files
│   ├── controllers/         # Route controllers
│   ├── middleware/          # Express middleware
│   ├── models/              # Database models
│   ├── routes/              # API routes
│   ├── services/            # Business logic
│   └── index.js             # Server entry point
├── .env.example            # Example environment variables
└── package.json            # Backend dependencies and scripts
```

## Deployment

### Backend

1. Set up a production database (e.g., Supabase, PostgreSQL)
2. Configure environment variables in your hosting platform
3. Deploy to your preferred hosting service (e.g., Heroku, Railway, Render)

### Frontend

1. Build the production bundle:
   ```bash
   cd client
   npm run build
   ```

2. Deploy the `build` folder to a static hosting service (e.g., Vercel, Netlify, GitHub Pages)

## Contributing

1. Fork the repository
2. Create a new branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, please open an issue in the GitHub repository or contact the maintainers.

---

Built with ❤️ by [Your Name]
