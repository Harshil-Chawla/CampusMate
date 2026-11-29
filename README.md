# CampusMate

CampusMate is a student productivity app built with React Native, Expo, TypeScript, and Expo Router. It provides a simple place to organize coursework tasks, personal notes, and device-aware profile utilities.

## Features

- Dashboard with live task, completion, and note statistics
- Task creation, completion, deletion, detail views, and local reminders
- Notes creation, editing, deletion, and persistent storage
- Profile image selection and saved last-known location
- Local notifications, completion haptics, and permission recovery links
- Persistent light and dark themes
- Android hardware-back support for task details
- Platform-specific card styling and keyboard-safe forms

## Tech stack

- React Native and Expo SDK 58
- TypeScript
- Expo Router
- AsyncStorage
- Expo Image Picker, Location, Notifications, and Haptics

## Project structure

```text
src/
├── app/          # Expo Router screens and layouts
├── components/   # Reusable UI components
├── constants/    # Theme tokens
├── context/      # Theme provider
├── hooks/        # Platform behavior hooks
└── services/     # Storage and device APIs
```

## Run locally

```sh
git clone https://github.com/Harshil-Chawla/CampusMate.git
cd CampusMate
npm install
npx expo start
```

Scan the development-server QR code with Expo Go on a physical device. Keep the device and computer on the same Wi-Fi network; if that is not possible, use `npx expo start --tunnel`.

## Device permissions and local data

CampusMate requests photo-library, foreground-location, and notification permissions only when you use the related feature. Tasks, notes, theme preference, profile image URI, and last requested location are stored locally with AsyncStorage.

See [the device API checklist](docs/device-api-testing.md) before marking a device build as verified.
