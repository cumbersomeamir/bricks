# Bricks Mobile App

A React Native mobile application for the Bricks fractional real-estate investment platform.

## Features

- **Authentication & KYC**: User registration, login, and KYC verification
- **Property Discovery**: Browse and search available properties
- **Investment Management**: Invest in properties and track portfolio
- **Secondary Market**: Trade investment units on the secondary market
- **Wallet Management**: Add money, withdraw, and track transactions
- **Support System**: Create and manage support tickets
- **Real-time Updates**: Live notifications and market updates

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- React Native CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)
- Android SDK (API level 21 or higher)
- iOS 12.0 or higher

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd bricks/mobile
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Install iOS dependencies (macOS only)**
   ```bash
   cd ios
   pod install
   cd ..
   ```

4. **Environment setup**
   ```bash
   cp env.example .env
   # Edit .env with your configuration
   ```

## Configuration

### Environment Variables

Create a `.env` file based on `env.example`:

```bash
# API Configuration
API_BASE_URL=http://localhost:3000/api
API_TIMEOUT=30000

# App Configuration
APP_NAME=Bricks
APP_VERSION=1.0.0
APP_BUILD=1

# Feature Flags
ENABLE_PUSH_NOTIFICATIONS=true
ENABLE_BIOMETRIC_AUTH=true
ENABLE_DARK_MODE=true
```

### API Configuration

Update the `API_BASE_URL` in your `.env` file to point to your backend server.

## Running the App

### Development

1. **Start Metro bundler**
   ```bash
   npm start
   # or
   yarn start
   ```

2. **Run on Android**
   ```bash
   npm run android
   # or
   yarn android
   ```

3. **Run on iOS (macOS only)**
   ```bash
   npm run ios
   # or
   yarn ios
   ```

### Production Build

1. **Android APK**
   ```bash
   cd android
   ./gradlew assembleRelease
   ```

2. **iOS Archive**
   - Open `ios/Bricks.xcworkspace` in Xcode
   - Select "Any iOS Device" as target
   - Product → Archive

## Project Structure

```
src/
├── components/          # Reusable UI components
├── context/            # React Context providers
├── navigation/         # Navigation configuration
├── screens/            # Screen components
├── theme/              # Design system and theming
├── utils/              # Utility functions
└── types/              # TypeScript type definitions
```

## Key Components

- **AppNavigator**: Main navigation structure
- **AuthContext**: Authentication state management
- **CustomButton**: Reusable button component
- **Theme**: Consistent design system

## Screens

- **WelcomeScreen**: App introduction and onboarding
- **AuthScreen**: Login and registration
- **HomeScreen**: Dashboard and overview
- **ExploreScreen**: Property discovery
- **PortfolioScreen**: Investment portfolio
- **SecondaryMarketScreen**: Secondary market trading
- **WalletScreen**: Wallet management
- **ProfileScreen**: User profile and settings
- **KYCScreen**: KYC verification
- **SupportScreen**: Customer support

## Development Guidelines

### Code Style

- Use TypeScript for type safety
- Follow React Native best practices
- Use functional components with hooks
- Implement proper error handling
- Write meaningful component names

### State Management

- Use React Context for global state
- Keep local state in components when possible
- Implement proper loading and error states

### Navigation

- Use React Navigation v6
- Implement proper navigation patterns
- Handle deep linking appropriately

### Testing

- Write unit tests for utilities
- Test component rendering
- Mock API calls in tests

## Troubleshooting

### Common Issues

1. **Metro bundler issues**
   ```bash
   npm start --reset-cache
   ```

2. **iOS build issues**
   ```bash
   cd ios
   pod deintegrate
   pod install
   ```

3. **Android build issues**
   ```bash
   cd android
   ./gradlew clean
   ```

### Debug Mode

Enable debug mode in development:

```bash
# Android
adb reverse tcp:8081 tcp:8081

# iOS
# Use React Native Debugger or Flipper
```

## Contributing

1. Follow the existing code style
2. Write meaningful commit messages
3. Test your changes thoroughly
4. Update documentation as needed

## License

This project is proprietary software. All rights reserved.

## Support

For technical support, please contact the development team or create an issue in the project repository.
