# Ghar Desk

Property management app for Indian owners and NRIs: rent tracking with tenant reminders (no money moves through the app), tenant onboarding, repair requests with before/after photos, and monthly inspections of empty homes. Owners subscribe to Ghar Desk Plus ($7.50/month); tenants use it free.

Built with Expo (React Native) and Expo Router, for iOS, Android and web.

## Run

```bash
npm install
npx expo start          # scan the QR code with Expo Go, or press i / a / w
```

## Flows

- Sign in or sign up with a mobile number and OTP. New users give name, country, and owner or tenant.
- Owners subscribe, then add their first property (Indian city, apartment, block, flat) and add a tenant by mobile number. Only signed-up tenant accounts can be added.
- Tenants raise repair requests (category and problem dropdowns, before photos) and tell the owner when rent is paid.

## Demo data

Data is stored on the device (AsyncStorage). Demo accounts, any 6-digit code:

- `+1 415 555 0142` owner with five properties
- `+91 98200 67890` tenant already added
- `+91 99000 11223` tenant not yet added

## Before store launch

- Backend for accounts, OTP (SMS), shared data and photo storage
- In-app subscriptions through Apple and Google (e.g. RevenueCat)
- WhatsApp Business API for automatic reminders
- Privacy policy, in-app account deletion, real app icon and splash

## Build and submit

```bash
npx eas-cli build -p ios --profile production
npx eas-cli build -p android --profile production
npx eas-cli submit -p ios
npx eas-cli submit -p android
```

Bundle ID / package: `in.ghardesk.app`. `eas.json` still needs your App Store Connect app ID.

Screenshots of every screen are in `screenshots/`.
