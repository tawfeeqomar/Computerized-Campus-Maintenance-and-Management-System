# 📱 Mobile App Development Guide

**Complete guide for building Cascade's mobile application (iOS & Android)**

---

## Table of Contents

1. [Overview](#overview)
2. [Technology Stack](#technology-stack)
3. [Project Setup](#project-setup)
4. [Architecture](#architecture)
5. [Shared Code Strategy](#shared-code-strategy)
6. [API Integration](#api-integration)
7. [State Management](#state-management)
8. [Navigation](#navigation)
9. [Native Features](#native-features)
10. [Offline Support](#offline-support)
11. [Push Notifications](#push-notifications)
12. [Testing](#testing)
13. [Deployment](#deployment)
14. [App Store Guidelines](#app-store-guidelines)

---

## Overview

### Goals

- **Cross-platform**: Single codebase for iOS and Android
- **Native performance**: 60fps, smooth animations
- **Offline-first**: Work without internet
- **Real-time updates**: WebSocket integration
- **Native features**: Camera, push notifications, biometrics

### Target Devices

- **iOS**: iOS 13+ (iPhone 8 and newer)
- **Android**: Android 8.0+ (API level 26+)

---

## Technology Stack

### Option 1: React Native (Recommended)

**Pros:**
- Reuse React knowledge from web app
- Share business logic with web
- Large community, mature ecosystem
- Expo for rapid development
- Good performance

**Cons:**
- Some native modules require ejecting from Expo
- Occasional platform-specific bugs

### Option 2: Flutter

**Pros:**
- Excellent performance
- Beautiful UI out of the box
- Strong typing (Dart)
- Hot reload

**Cons:**
- Different language (Dart)
- Can't reuse web code
- Smaller ecosystem than React Native

### Decision: React Native + Expo

**Why:**
- Maximize code reuse with web app
- Team already knows React
- Expo simplifies development
- Can eject if needed for advanced features

---

## Project Setup

### Install Expo CLI

```bash
npm install -g expo-cli

# Create new project
npx create-expo-app cascade-mobile --template

# Or use Expo Router (recommended)
npx create-expo-app cascade-mobile --template tabs

cd cascade-mobile
```

### Project Structure

```
cascade-mobile/
├── app/                    # Expo Router (file-based routing)
│   ├── (tabs)/
│   │   ├── _layout.tsx    # Tab layout
│   │   ├── index.tsx      # Home tab
│   │   ├── issues.tsx     # My Issues tab
│   │   ├── create.tsx     # Create Issue tab
│   │   └── profile.tsx    # Profile tab
│   ├── issue/[id].tsx     # Issue detail (dynamic route)
│   ├── login.tsx          # Login screen
│   └── _layout.tsx        # Root layout
├── components/            # React components
│   ├── IssueCard.tsx
│   ├── StatusBadge.tsx
│   └── ...
├── features/              # Feature stores (shared with web)
│   ├── auth/
│   │   ├── store.ts
│   │   └── hooks.ts
│   └── posts/
│       ├── store.ts
│       └── hooks.ts
├── lib/                   # Utilities (shared with web)
│   ├── api/
│   │   └── client.ts
│   ├── services/
│   ├── types.ts
│   └── utils.ts
├── assets/                # Images, fonts
├── constants/             # Constants, theme
│   └── theme.ts
├── app.json               # Expo config
├── package.json
└── tsconfig.json
```

---

## Architecture

### Layered Architecture (Adapted for Mobile)

```
┌─────────────────────────────────────┐
│  7. UI Components (Native)          │  ← React Native components
├─────────────────────────────────────┤
│  6. Screens (Pages)                 │  ← Expo Router screens
├─────────────────────────────────────┤
│  5. Presenters (Hooks)              │  ← Shared with web (90%)
├─────────────────────────────────────┤
│  4. Rules/Registry                  │  ← Shared with web (100%)
├─────────────────────────────────────┤
│  3. Services                        │  ← Shared with web (100%)
├─────────────────────────────────────┤
│  2. State (Features)                │  ← Shared with web (95%)
├─────────────────────────────────────┤
│  1. Storage Adapter                 │  ← Mobile-specific (AsyncStorage)
└─────────────────────────────────────┘
```

### Code Sharing with Web

**Shared (80-90%):**
- Business logic (services)
- State management (features/stores)
- API client
- Validation rules
- Types & interfaces
- Utilities

**Mobile-specific:**
- UI components (native)
- Navigation (Expo Router)
- Native APIs (camera, notifications)
- Storage adapter (AsyncStorage)

---

## Shared Code Strategy

### Monorepo with Workspaces

```
cascade-monorepo/
├── packages/
│   ├── shared/              # Shared code
│   │   ├── features/
│   │   ├── lib/
│   │   ├── types/
│   │   └── package.json
│   ├── web/                 # Web app
│   │   └── package.json
│   └── mobile/              # Mobile app
│       └── package.json
├── package.json             # Root package.json
└── lerna.json               # Lerna config (optional)
```

**Root package.json:**

```json
{
  "name": "cascade-monorepo",
  "private": true,
  "workspaces": [
    "packages/*"
  ],
  "scripts": {
    "dev:web": "npm run dev --workspace=web",
    "dev:mobile": "npm run start --workspace=mobile"
  }
}
```

**Mobile package.json:**

```json
{
  "dependencies": {
    "@cascade/shared": "*"
  }
}
```

### Importing Shared Code

```typescript
// Mobile app
import { useAuth } from '@cascade/shared/features/auth';
import { postService } from '@cascade/shared/lib/services';
import type { Issue } from '@cascade/shared/types';

// Use exactly as in web app
const { user, login, logout } = useAuth();
```

---

## API Integration

### API Client (Shared with Web)

```typescript
// packages/shared/lib/api/client.ts
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';  // Mobile
// import from 'localStorage' for web

const apiClient = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 10000,
});

// Add auth token to requests
apiClient.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('auth_token');  // Mobile
  // const token = localStorage.getItem('auth_token');      // Web
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
});

export { apiClient };
```

### Platform-Specific Storage

```typescript
// packages/shared/lib/storage/index.ts
import { Platform } from 'react-native';

// Dynamically import storage based on platform
const StorageAdapter = Platform.OS === 'web'
  ? require('./local-storage-adapter').default
  : require('./async-storage-adapter').default;

export const storage = {
  async get(key: string): Promise<string | null> {
    return StorageAdapter.getItem(key);
  },
  
  async set(key: string, value: string): Promise<void> {
    return StorageAdapter.setItem(key, value);
  },
  
  async remove(key: string): Promise<void> {
    return StorageAdapter.removeItem(key);
  },
};
```

---

## State Management

### Zustand (Works on Mobile)

```typescript
// packages/shared/features/auth/store.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      
      login: async (credentials) => {
        const { user, token } = await authService.login(credentials);
        set({ user, token });
      },
      
      logout: () => {
        set({ user: null, token: null });
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),  // Mobile
      // storage: createJSONStorage(() => localStorage),  // Web
    }
  )
);
```

**Usage (identical on web and mobile):**

```typescript
import { useAuthStore } from '@cascade/shared/features/auth/store';

export function LoginScreen() {
  const { user, login, logout } = useAuthStore();
  
  // Same code as web!
}
```

---

## Navigation

### Expo Router (File-based)

#### Tab Navigation

**File:** `app/(tabs)/_layout.tsx`

```typescript
import { Tabs } from 'expo-router';
import { Home, FileText, PlusCircle, User } from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#3b82f6',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <Home size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="issues"
        options={{
          title: 'My Issues',
          tabBarIcon: ({ color }) => <FileText size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'Create',
          tabBarIcon: ({ color }) => <PlusCircle size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <User size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}
```

#### Dynamic Routes

**File:** `app/issue/[id].tsx`

```typescript
import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

export default function IssueDetailScreen() {
  const { id } = useLocalSearchParams();
  
  return (
    <View>
      <Text>Issue ID: {id}</Text>
    </View>
  );
}
```

#### Programmatic Navigation

```typescript
import { router } from 'expo-router';

// Navigate to issue detail
router.push(`/issue/${issue.id}`);

// Go back
router.back();

// Replace current screen
router.replace('/login');
```

---

## Native Features

### Camera (Take Photo for Issue)

```bash
# Install expo-image-picker
npx expo install expo-image-picker
```

```typescript
import * as ImagePicker from 'expo-image-picker';

export function CreateIssueScreen() {
  const [image, setImage] = useState<string | null>(null);
  
  const pickImage = async () => {
    // Request permission
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      alert('Camera permission required');
      return;
    }
    
    // Launch camera
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    
    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };
  
  return (
    <View>
      <Button title="Take Photo" onPress={pickImage} />
      {image && <Image source={{ uri: image }} style={{ width: 200, height: 200 }} />}
    </View>
  );
}
```

### Biometric Authentication

```bash
npx expo install expo-local-authentication
```

```typescript
import * as LocalAuthentication from 'expo-local-authentication';

export function useBiometricAuth() {
  const authenticate = async () => {
    // Check if biometrics are available
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    
    if (!hasHardware || !isEnrolled) {
      return false;
    }
    
    // Authenticate
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Authenticate to access Cascade',
      fallbackLabel: 'Use passcode',
    });
    
    return result.success;
  };
  
  return { authenticate };
}
```

### Location (for Issue Creation)

```bash
npx expo install expo-location
```

```typescript
import * as Location from 'expo-location';

export function useLocation() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  
  const getLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      alert('Location permission required');
      return;
    }
    
    const location = await Location.getCurrentPositionAsync({});
    setLocation(location);
  };
  
  return { location, getLocation };
}
```

---

## Offline Support

### AsyncStorage for Offline Data

```bash
npx expo install @react-native-async-storage/async-storage
```

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

export const offlineStore = {
  async saveIssue(issue: Issue) {
    const issues = await this.getOfflineIssues();
    issues.push({ ...issue, offline: true, syncedAt: null });
    await AsyncStorage.setItem('offline-issues', JSON.stringify(issues));
  },
  
  async getOfflineIssues(): Promise<Issue[]> {
    const data = await AsyncStorage.getItem('offline-issues');
    return data ? JSON.parse(data) : [];
  },
  
  async syncIssues() {
    const issues = await this.getOfflineIssues();
    
    for (const issue of issues) {
      if (!issue.syncedAt) {
        try {
          await apiClient.post('/api/issues', issue);
          issue.syncedAt = new Date();
        } catch (error) {
          console.error('Sync failed:', error);
        }
      }
    }
    
    await AsyncStorage.setItem('offline-issues', JSON.stringify(issues));
  },
};
```

### Network Status

```bash
npx expo install @react-native-community/netinfo
```

```typescript
import NetInfo from '@react-native-community/netinfo';

export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);
  
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(state.isConnected ?? false);
    });
    
    return () => unsubscribe();
  }, []);
  
  return { isOnline };
}
```

---

## Push Notifications

### Expo Notifications

```bash
npx expo install expo-notifications
```

### Setup

```typescript
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export function useNotifications() {
  const [expoPushToken, setExpoPushToken] = useState('');
  
  useEffect(() => {
    registerForPushNotifications().then(token => setExpoPushToken(token));
    
    // Listen for notifications
    const subscription = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification);
    });
    
    return () => subscription.remove();
  }, []);
  
  async function registerForPushNotifications() {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
      });
    }
    
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      alert('Push notification permission required');
      return '';
    }
    
    const token = (await Notifications.getExpoPushTokenAsync()).data;
    return token;
  }
  
  async function sendPushNotification(title: string, body: string) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { /* custom data */ },
      },
      trigger: null,  // Send immediately
    });
  }
  
  return { expoPushToken, sendPushNotification };
}
```

### Backend Integration

```typescript
// Backend: Send push notification
import { Expo } from 'expo-server-sdk';

const expo = new Expo();

export async function sendPushNotification(expoPushToken: string, message: string) {
  const messages = [{
    to: expoPushToken,
    sound: 'default',
    title: 'New Issue Update',
    body: message,
    data: { issueId: '123' },
  }];
  
  const chunks = expo.chunkPushNotifications(messages);
  
  for (const chunk of chunks) {
    try {
      await expo.sendPushNotificationsAsync(chunk);
    } catch (error) {
      console.error('Push notification failed:', error);
    }
  }
}
```

---

## Testing

### Jest + React Native Testing Library

```bash
npm install --save-dev @testing-library/react-native jest-expo
```

**jest.config.js:**

```javascript
module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/jest-setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)',
  ],
};
```

### Component Tests

```typescript
import { render, fireEvent } from '@testing-library/react-native';
import { IssueCard } from '../IssueCard';

describe('IssueCard', () => {
  it('renders issue title', () => {
    const issue = { id: '1', title: 'Test Issue', status: 'pending' };
    const { getByText } = render(<IssueCard issue={issue} />);
    
    expect(getByText('Test Issue')).toBeTruthy();
  });
  
  it('calls onPress when tapped', () => {
    const onPress = jest.fn();
    const issue = { id: '1', title: 'Test', status: 'pending' };
    const { getByTestId } = render(<IssueCard issue={issue} onPress={onPress} />);
    
    fireEvent.press(getByTestId('issue-card'));
    
    expect(onPress).toHaveBeenCalledWith(issue);
  });
});
```

### E2E Tests (Detox)

```bash
npm install --save-dev detox detox-expo-helpers
```

```javascript
// e2e/login.e2e.js
describe('Login', () => {
  beforeAll(async () => {
    await device.launchApp();
  });
  
  it('should show login screen', async () => {
    await expect(element(by.id('login-screen'))).toBeVisible();
  });
  
  it('should login successfully', async () => {
    await element(by.id('username-input')).typeText('student');
    await element(by.id('password-input')).typeText('demo123');
    await element(by.id('login-button')).tap();
    
    await expect(element(by.id('home-screen'))).toBeVisible();
  });
});
```

---

## Deployment

### iOS (App Store)

#### 1. Create Expo Account

```bash
npx expo register
npx expo login
```

#### 2. Configure app.json

```json
{
  "expo": {
    "name": "Cascade",
    "slug": "cascade",
    "version": "1.0.0",
    "ios": {
      "bundleIdentifier": "com.yourcompany.cascade",
      "buildNumber": "1"
    },
    "android": {
      "package": "com.yourcompany.cascade",
      "versionCode": 1
    }
  }
}
```

#### 3. Build

```bash
# Install EAS CLI
npm install -g eas-cli

# Configure EAS
eas build:configure

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android
```

#### 4. Submit to App Store

```bash
eas submit --platform ios
```

### Android (Google Play)

```bash
# Build APK/AAB
eas build --platform android --profile production

# Submit to Google Play
eas submit --platform android
```

### Over-the-Air (OTA) Updates

```bash
# Publish update (no app store review needed)
eas update --branch production --message "Fix bug in issue list"

# Users get update automatically on next app launch
```

---

## App Store Guidelines

### App Store (iOS)

**Required:**
- Privacy policy
- Terms of service
- App screenshots (6.5", 5.5")
- App icon (1024x1024)
- App description
- Keywords
- Support URL

**Review tips:**
- Test on real devices
- Provide test account
- No placeholder content
- All features functional

### Google Play (Android)

**Required:**
- Privacy policy
- Feature graphic (1024x500)
- Phone screenshots (2-8)
- App icon (512x512)
- Short description (80 chars)
- Full description (4000 chars)

---

## Best Practices

### Performance

1. **Use FlatList for long lists** (not ScrollView)
2. **Optimize images** (use FastImage)
3. **Avoid inline functions** in render
4. **Use React.memo** for expensive components
5. **Profile with Flipper**

### UX

1. **Native feel** (platform-specific patterns)
2. **Smooth animations** (use Reanimated)
3. **Haptic feedback** (use react-native-haptic-feedback)
4. **Loading states** everywhere
5. **Error boundaries**

### Security

1. **Store sensitive data** in Keychain/Keystore
2. **SSL pinning** for API calls
3. **Obfuscate code** in production
4. **Validate all inputs**

---

## Resources

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
- [Expo Router](https://expo.github.io/router/docs/)
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)

---

## Next Steps

1. [ ] Set up Expo project
2. [ ] Configure monorepo
3. [ ] Implement authentication
4. [ ] Build core screens
5. [ ] Add offline support
6. [ ] Integrate push notifications
7. [ ] Test on real devices
8. [ ] Submit to app stores

---

**Last Updated:** October 2025  
**Version:** 1.0.0  
**Status:** Planning Phase

