# 🧱 Bricks Platform

A comprehensive fractional real-estate investment platform enabling retail and HNI investors to buy units in income-producing properties, track yields, receive distributions, and trade units on a compliant secondary market.

## 🚀 Features

### Core Platform Features
- **Fractional Ownership**: Buy units in high-quality commercial/residential rental assets
- **Income Tracking**: Real-time yield monitoring and distribution management
- **Secondary Market**: Peer-to-peer trading of investment units
- **KYC & Compliance**: Bank-grade verification and regulatory compliance
- **Wallet Management**: Secure fund management with escrow protection
- **Portfolio Analytics**: Comprehensive investment tracking and reporting

### User Types
- **Retail Investors**: ₹5k–₹5L ticket sizes
- **HNI/Family Offices**: Larger investment capabilities
- **Issuers/Sponsors**: Property listing and management
- **Compliance Admins**: Regulatory oversight and verification
- **Support Operations**: Customer service and dispute resolution

## 🏗️ Architecture

### Monorepo Structure
```
bricks/
├── server/          # Backend API server (Node.js + Express + TypeScript)
├── mobile/          # React Native mobile application
└── package.json     # Root workspace configuration
```

### Technology Stack

#### Backend (Server)
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with bcrypt
- **Security**: Helmet, CORS, rate limiting
- **Logging**: Winston structured logging
- **Validation**: express-validator
- **Error Handling**: Centralized error management

#### Mobile App
- **Framework**: React Native with TypeScript
- **Navigation**: React Navigation v6
- **State Management**: React Context API
- **UI Components**: Custom design system
- **Storage**: AsyncStorage for local data
- **Networking**: Fetch API with error handling

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm 9+
- PostgreSQL database
- React Native development environment

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd bricks
   ```

2. **Install all dependencies**
   ```bash
   npm run install:all
   ```

3. **Environment Setup**
   ```bash
   # Server
   cd server
   cp .env.example .env
   # Edit .env with your database and API keys
   
   # Mobile
   cd ../mobile
   cp env.example .env
   # Edit .env with your API configuration
   ```

4. **Database Setup**
   ```bash
   cd server
   npm run prisma:generate
   npm run prisma:migrate
   npm run seed
   ```

5. **Start Development Servers**
   ```bash
   # From root directory
   npm run dev
   
   # Or individually
   npm run dev:server    # Backend on port 3000
   npm run dev:mobile    # Metro bundler
   ```

## 📱 Mobile App Screens

### Authentication & Onboarding
- **WelcomeScreen**: App introduction and value proposition
- **AuthScreen**: Login, registration, and password recovery
- **KYCScreen**: Complete KYC verification process

### Main Application
- **HomeScreen**: Dashboard with portfolio overview
- **ExploreScreen**: Property discovery and research
- **PortfolioScreen**: Investment portfolio and analytics
- **SecondaryMarketScreen**: Secondary market trading
- **WalletScreen**: Fund management and transactions
- **ProfileScreen**: User settings and account management
- **SupportScreen**: Customer support and ticket management

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User authentication
- `POST /api/auth/logout` - User logout
- `POST /api/auth/verify-email` - Email verification
- `POST /api/auth/forgot-password` - Password recovery
- `GET /api/auth/me` - Current user profile

### Properties
- `GET /api/properties` - List properties with filtering
- `GET /api/properties/:id` - Property details
- `GET /api/properties/:id/documents` - Property documents
- `GET /api/properties/search` - Property search

### Investments
- `POST /api/investments/orders` - Place investment order
- `GET /api/investments/orders` - User's investment orders
- `GET /api/investments/portfolio` - User's portfolio
- `POST /api/investments/orders/:id/cancel` - Cancel order

### Secondary Market
- `POST /api/secondary-market/orders` - Place secondary order
- `GET /api/secondary-market/orderbook/:offeringId` - Order book
- `GET /api/secondary-market/orders` - User's secondary orders
- `GET /api/secondary-market/trades` - Trade history

### Wallet
- `GET /api/wallet/balance` - Wallet balance
- `POST /api/wallet/deposit` - Add funds
- `POST /api/wallet/withdraw` - Withdraw funds
- `GET /api/wallet/transactions` - Transaction history

## 🗄️ Database Schema

### Core Models
- **User**: Authentication and profile information
- **InvestorProfile**: Investment preferences and limits
- **KYCProfile**: Verification status and documents
- **Property**: Real estate asset information
- **Offering**: Investment opportunity details
- **Order**: Primary market investment orders
- **Unit**: Individual investment units
- **Distribution**: Income distributions
- **SecondaryOrder**: Secondary market orders
- **SecondaryTrade**: Secondary market transactions
- **Wallet**: Fund management
- **Transaction**: Financial transaction records

### Key Relationships
- Users can have multiple investment units
- Properties can have multiple offerings
- Orders create units and update wallet balances
- Secondary trades transfer units between users
- Distributions are calculated per unit and paid to wallets

## 🔒 Security Features

### Authentication & Authorization
- JWT-based token authentication
- Role-based access control
- Session management and token refresh
- Password hashing with bcrypt

### Data Protection
- Input validation and sanitization
- SQL injection prevention via Prisma
- XSS protection with Helmet
- Rate limiting and DDoS protection

### Compliance
- KYC/AML verification workflows
- Audit logging for all transactions
- Data privacy and GDPR compliance
- Regulatory reporting capabilities

## 📊 Business Logic

### Investment Calculations
- **Current Yield**: Actual income / current value
- **Projected Yield**: Expected annual return
- **XIRR**: Internal rate of return calculation
- **DSCR**: Debt service coverage ratio
- **LTV**: Loan to value ratio

### Risk Management
- Investment suitability scoring
- Risk tier classification
- Investment limits based on profile
- Stress testing scenarios

### Fee Structure
- Platform management fees
- Transaction processing fees
- Secondary market trading fees
- Withdrawal and processing fees

## 🧪 Testing

### Backend Testing
```bash
cd server
npm test                    # Run all tests
npm run test:watch         # Watch mode
npm run test:coverage      # Coverage report
```

### Mobile Testing
```bash
cd mobile
npm test                   # Unit tests
npm run test:e2e          # End-to-end tests
```

## 🚀 Deployment

### Backend Deployment
```bash
cd server
npm run build             # Build production bundle
npm start                 # Start production server
```

### Mobile App Deployment
- **Android**: Generate signed APK via Android Studio
- **iOS**: Archive and upload via Xcode
- **App Stores**: Follow platform-specific guidelines

## 📈 Monitoring & Observability

### Logging
- Structured logging with Winston
- Request/response logging with Morgan
- Error tracking and alerting
- Performance monitoring

### Health Checks
- Database connectivity
- External service dependencies
- API endpoint availability
- System resource monitoring

## 🔧 Configuration

### Environment Variables
- Database connection strings
- JWT secrets and expiration
- API rate limits
- External service credentials
- Feature flags

### Feature Flags
- Jurisdictional compliance rules
- Payment gateway selection
- Notification preferences
- Beta feature rollouts

## 🤝 Contributing

1. Follow the established code style and patterns
2. Write comprehensive tests for new features
3. Update documentation for API changes
4. Ensure security best practices
5. Follow the Git workflow and commit conventions

## 📄 License

This project is proprietary software. All rights reserved.

## 🆘 Support

- **Technical Issues**: Create an issue in the repository
- **Business Questions**: Contact the product team
- **Security Concerns**: Email security@bricks.com

## 🗺️ Roadmap

### Phase 1: MVP (Current)
- ✅ Core authentication and KYC
- ✅ Property discovery and investment
- ✅ Basic portfolio management
- ✅ Wallet functionality

### Phase 2: Liquidity & Depth
- 🔄 Enhanced secondary market
- 🔄 Advanced analytics
- 🔄 Mobile app optimization
- 🔄 Payment gateway integration

### Phase 3: Scale & Trust
- 📋 Multi-jurisdiction support
- 📋 Advanced compliance tools
- 📋 Institutional features
- 📋 API marketplace

---

**Built with ❤️ by the Bricks Platform Team**
# bricks
