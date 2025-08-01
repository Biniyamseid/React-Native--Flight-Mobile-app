# FlightBook - React Native Flight Booking App

A comprehensive React Native flight booking application built with Expo, Firebase, and the Sky Scrapper API. This app provides a complete flight search and booking experience similar to Google Flights.

## 🚀 Features

### Authentication & User Management

- **Firebase Authentication** with email/password
- User registration with email verification
- Password reset functionality
- User profile management
- Session persistence with AsyncStorage

### Flight Search & Booking

- **Sky Scrapper API** integration for real-time flight data
- Airport search with autocomplete
- Flight search with multiple filters:
  - Origin and destination airports
  - Departure and return dates
  - Passenger count (adults, children, infants)
  - Cabin class selection
  - Trip type (round-trip, one-way)
- Flight results with detailed information
- Booking management system

### User Interface

- **Modern, Google Flights-inspired design**
- Beautiful onboarding flow
- Tab-based navigation
- Dark/light theme support
- Loading states and error handling
- Toast notifications
- Responsive design

### Booking Management

- View all bookings (upcoming, past, all)
- Booking details with flight information
- Booking status tracking
- Cancellation functionality
- Booking history and statistics

### Additional Features

- Popular destinations exploration
- Travel deals and offers
- User preferences management
- Push notifications
- Offline support with local storage

## 🛠️ Tech Stack

- **Framework**: React Native with Expo
- **Authentication**: Firebase Auth
- **Database**: Firestore
- **Flight API**: Sky Scrapper (RapidAPI)
- **State Management**: React Context
- **Form Handling**: React Hook Form
- **Navigation**: Expo Router
- **Styling**: StyleSheet with modern design
- **Animations**: Lottie React Native
- **Notifications**: Toast messages

## 📱 Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Android Studio (for Android development)
- Xcode (for iOS development)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/react-native-flight-app.git
   cd react-native-flight-app
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Firebase Setup**

   - Create a new Firebase project at [https://console.firebase.google.com](https://console.firebase.google.com)
   - Enable Authentication (Email/Password)
   - Enable Firestore Database
   - Download the configuration file
   - Update `config/firebase.ts` with your Firebase config:

   ```typescript
   const firebaseConfig = {
     apiKey: 'your-api-key',
     authDomain: 'your-project.firebaseapp.com',
     projectId: 'your-project-id',
     storageBucket: 'your-project.appspot.com',
     messagingSenderId: '123456789',
     appId: 'your-app-id',
     measurementId: 'your-measurement-id',
   };
   ```

4. **Sky Scrapper API Setup**

   - Sign up at [RapidAPI](https://rapidapi.com)
   - Subscribe to the [Sky Scrapper API](https://rapidapi.com/apiheya/api/sky-scrapper)
   - Update `services/flightService.ts` with your API key:

   ```typescript
   const RAPIDAPI_KEY = 'your-rapidapi-key';
   ```

5. **Run the app**

   ```bash
   # Start the Expo development server
   npm start

   # Run on Android
   npm run android

   # Run on iOS
   npm run ios
   ```

## 🏗️ Project Structure

```
react-native-flight-app/
├── app/                          # App screens and navigation
│   ├── (auth)/                   # Authentication screens
│   │   ├── welcome.tsx
│   │   ├── sign-in.tsx
│   │   ├── sign-up.tsx
│   │   └── reset-password.tsx
│   ├── (tabs)/                   # Main app tabs
│   │   ├── index.tsx             # Flight search
│   │   ├── bookings.tsx          # User bookings
│   │   ├── explore.tsx           # Explore destinations
│   │   └── profile.tsx           # User profile
│   ├── _layout.tsx               # Root layout
│   └── index.tsx                 # Splash screen
├── config/                       # Configuration files
│   └── firebase.ts               # Firebase configuration
├── contexts/                     # React contexts
│   └── AuthContext.tsx           # Authentication context
├── services/                     # API services
│   ├── authService.ts            # Firebase Auth service
│   ├── flightService.ts          # Sky Scrapper API service
│   └── bookingService.ts         # Booking management service
├── assets/                       # Static assets
│   ├── animations/               # Lottie animations
│   ├── images/                   # Images
│   └── sounds/                   # Audio files
└── README.md
```

## 🔐 Environment Variables

Create a `.env` file in the root directory:

```env
FIREBASE_API_KEY=your_firebase_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=123456789
FIREBASE_APP_ID=your_app_id
RAPIDAPI_KEY=your_rapidapi_key
```

## 🚀 Deployment

### Building for Production

1. **Android APK**

   ```bash
   npx expo build:android
   ```

2. **iOS IPA**

   ```bash
   npx expo build:ios
   ```

3. **Expo Updates**
   ```bash
   npx expo publish
   ```

## 📋 Firebase Firestore Structure

```
users/
  {userId}/
    - uid: string
    - email: string
    - displayName: string
    - photoURL?: string
    - preferences: object
    - createdAt: timestamp
    - lastLoginAt: timestamp

bookings/
  {bookingId}/
    - id: string
    - userId: string
    - bookingReference: string
    - status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
    - flight: object (flight details)
    - bookingDetails: object (passenger info)
    - totalPrice: number
    - currency: string
    - paymentStatus: string
    - createdAt: timestamp
    - updatedAt: timestamp
```

## 🔑 API Endpoints

### Sky Scrapper API Endpoints Used:

- `/api/v1/flights/searchAirport` - Airport search
- `/api/v2/flights/searchFlights` - Flight search
- `/api/v1/flights/getItinerary` - Flight details
- `/api/v1/flights/getNearByAirports` - Popular destinations

## 🎨 UI/UX Features

- **Material Design 3** inspired components
- **Smooth animations** and transitions
- **Accessibility** support
- **Error boundaries** for better error handling
- **Loading states** for all async operations
- **Pull-to-refresh** functionality
- **Empty states** with meaningful messages

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Expo](https://expo.dev) for the amazing development platform
- [Firebase](https://firebase.google.com) for backend services
- [Sky Scrapper API](https://rapidapi.com/apiheya/api/sky-scrapper) for flight data
- [React Native](https://reactnative.dev) community

## 📞 Support

For support, email support@flightbook.com or join our Slack channel.

## 🐛 Known Issues

- Flight booking is currently in demo mode (no actual payments)
- Some airlines may not be available in all regions
- Real-time price updates depend on API availability

## 🚧 Roadmap

- [ ] Payment integration (Stripe/PayPal)
- [ ] Hotel booking functionality
- [ ] Car rental integration
- [ ] Push notifications
- [ ] Offline mode improvements
- [ ] Multi-language support
- [ ] Social login (Google, Facebook)
- [ ] Flight status tracking
- [ ] Seat selection
- [ ] Meal preferences
- [ ] Travel insurance
# Google-Flight-React-Native-mobile-app
