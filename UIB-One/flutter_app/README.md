# UIB-One Flutter companion prototype

This folder is a separate Flutter/Dart implementation of the current UIB-One local demo. The existing Expo/React Native application remains unchanged.

## Requirements

- Flutter SDK 3.35 or later (Dart is included with Flutter)
- Android Studio or an attached Android device for Android testing
- Chrome for a web preview, if web support is enabled in the Flutter SDK

## Run

```powershell
cd flutter_app
flutter pub get
flutter run
```

Use `flutter run -d chrome` for a web preview when Chrome is available. This repository contains the app source and package manifest. If the Flutter platform folders are absent, generate a fresh Flutter shell with `flutter create --platforms android,ios,web uib_one_shell`, then copy this folder's `lib/main.dart` and dependency entries from `pubspec.yaml` into that shell before running it.

## Included demo flows

- Demo login requires a non-empty student ID and password; it does not verify UIB accounts.
- Dashboard, categorized agenda details, and "see all" agenda.
- Local reminders with validation, complete/delete actions, and an in-app monthly calendar.
- Multiple lecturer consultation bookings with custom date/time and cancellation.
- Separate local chat threads, sent-message simulation, and unread counters.
- Editable demo payment amount/due date/status and external UIB links.
- Indonesian, English, Mandarin, Japanese, and Korean interface labels.

Records are stored locally with `shared_preferences`. This Flutter app has its own device storage and does not share data with the Expo app. It has no Firebase/backend, campus authentication, lecturer messaging, payment processing, operating-system notifications, or native calendar synchronization.
