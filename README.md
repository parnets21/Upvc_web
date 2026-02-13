# UPVC Web Application

This is the web version of the UPVC React Native mobile application. It provides the same functionality and content as the mobile app, adapted for web browsers.

## Features

- Buyer and Seller authentication flows
- OTP-based login system
- Buyer dashboard with leads, insights, and account management
- Seller dashboard with lead management and account settings
- Responsive design for desktop and mobile browsers

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── AppText.jsx
│   ├── SplashScreen/
│   └── UserTypeSelection/
├── context/            # React Context providers
│   └── AuthContext.jsx
├── screens/           # Screen components
│   ├── Buyer/         # Buyer screens
│   └── Seller/        # Seller screens
├── config/            # Configuration files
│   └── api.js
├── App.jsx            # Main app component with routing
└── main.jsx           # Entry point
```

## Environment Variables

Create a `.env` file in the root directory:

```
VITE_API_BASE_URL=http://localhost:9000
```

For production, use your backend URL:
```
VITE_API_BASE_URL=http://localhost:9000
```

## Notes

- This web version mirrors the mobile app structure
- Some screens are placeholders and will be fully implemented with the same content as the mobile app
- The application uses React Router for navigation instead of React Navigation
- Authentication is handled through localStorage (similar to AsyncStorage in React Native)
