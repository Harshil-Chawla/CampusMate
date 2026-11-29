# Device API test checklist

Run these checks on a physical device using Expo Go or a development build.

- Profile image: choose an image, cancel the picker, choose another image, restart the app, and confirm the selected image remains.
- Location: allow foreground access, confirm coordinates appear, deny access, retry, and use **Open Settings** after a permanent denial.
- Notifications: allow permission, schedule a reminder, background the app, and confirm the reminder appears after about ten seconds. Deny permission and confirm the error is shown.
- Haptics: complete an incomplete task and confirm a success haptic; mark it incomplete and confirm no completion haptic is played.

## Automated checks

Run from the project root:

```sh
npx tsc --noEmit
npx expo install --check
npx expo-doctor
```

The device tests above are intentionally manual because they require real device permissions and hardware.
