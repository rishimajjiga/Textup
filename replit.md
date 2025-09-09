# TextUp Chat Application

## Overview

TextUp is a real-time chat application that enables instant messaging between users through phone number authentication. Built with vanilla JavaScript and Firebase, it provides a WhatsApp-like messaging experience with features including phone number verification, real-time messaging, typing indicators, contact management, and dark/light theme support. The application uses Firebase Authentication for phone-based login and Firebase Realtime Database for storing and syncing messages in real-time.

## Recent Changes

**September 09, 2025**: Complete rewrite and implementation of TextUp chat application
- Created full project structure with index.html, style.css, app.js, and firebase-config.js
- Implemented comprehensive phone number authentication with OTP verification
- Built responsive chat interface with WhatsApp-like design and functionality
- Added real-time messaging system with Firebase Realtime Database integration
- Included advanced features: typing indicators, dark mode toggle, contact search
- Set up development server workflow on port 5000

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Single Page Application (SPA)**: Built with vanilla JavaScript using a class-based architecture (`TextUpApp` class) that manages the entire application state and user interactions
- **Component-based UI**: Modular interface with distinct screens for authentication, chat list, and messaging, controlled through DOM manipulation and CSS classes
- **Real-time Updates**: Direct integration with Firebase SDK for live message updates and user presence detection
- **Responsive Design**: CSS-based responsive layout with CSS custom properties for theming and mobile-first approach

### Authentication System
- **Phone Number Authentication**: Uses Firebase Auth with phone number verification via SMS codes
- **Multi-step Auth Flow**: Progressive authentication through phone input → OTP verification → profile setup
- **reCAPTCHA Integration**: Built-in spam protection for phone verification requests
- **Session Management**: Firebase handles authentication state persistence across browser sessions

### Data Storage
- **Firebase Realtime Database**: NoSQL database structure for storing user profiles, chat conversations, and messages
- **Real-time Synchronization**: Live data updates across all connected clients without manual polling
- **Hierarchical Data Structure**: Organized around users, chats, and messages collections with proper indexing for efficient queries

### Message System
- **Real-time Messaging**: Bidirectional message flow with instant delivery using Firebase listeners
- **Typing Indicators**: Live typing status updates with debounced input handling
- **Message Threading**: Conversation-based message organization with timestamps and user attribution
- **Contact Management**: Phone number-based contact discovery and chat initiation

### UI/UX Features
- **Theme System**: Dark/light mode toggle with CSS custom properties for consistent theming
- **Search Functionality**: Real-time contact and conversation search capabilities
- **Modal System**: Overlay-based UI components for new chat creation and settings
- **Responsive Layout**: Mobile-optimized interface that adapts to different screen sizes

## External Dependencies

### Firebase Services
- **Firebase Authentication**: Phone number verification and user session management
- **Firebase Realtime Database**: Real-time message storage and synchronization
- **Firebase SDK**: Version 9.23.0 compatibility mode for authentication and database services

### Third-party Integrations
- **reCAPTCHA**: Google's spam protection service integrated with Firebase Auth for phone verification
- **Country Code Support**: Built-in international phone number formatting with multiple country code options

### Configuration Requirements
- **Firebase Project Setup**: Requires active Firebase project with Authentication and Realtime Database enabled
- **Domain Authorization**: Firebase console configuration for authorized domains in production
- **API Keys**: Secure Firebase configuration with project-specific credentials