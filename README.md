# Dr Jhatka Medicare – React Native (TypeScript)

Modern, reliable, and comprehensive healthcare delivery application for Lucknow, Uttar Pradesh. Migrated completely from Flutter to **React Native (Expo + TypeScript)**.

---

## 🚀 Quick Start

Ensure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

```bash
# Install dependencies (already pre-installed)
npm install

# Start development server
npm start

# Run on Android emulator / connected device
npm run android

# Run on iOS simulator (macOS required)
npm run ios

# Run in Web browser
npm run web
```

### TypeScript Validation
```bash
npx tsc --noEmit
```

---

## 📱 Application Modules & Architecture

### 1. Navigation Flow (`src/navigation/`)
- **RootNavigator**: Stack navigation managing Splash, Onboarding, Authentication, City Selection, Modal Screens, and Tab Navigators.
- **BottomTabNavigator**: 5 main tabs with interactive badges:
  1. `HomeTab`: Rotating banner slider (Ambulance & Physio), health problems, reviews, articles, Lucknow hubs, and 24x7 emergency assistance.
  2. `ServicesTab`: Search bar, category filter chips, and 2-column card grid with individual service photos.
  3. `CartTab`: Multi-service cart, quantity adjuster, coupon `JHATKA50` (-₹700), itemized billing.
  4. `BookingsTab`: Active appointment card with live specialist ETA, history list, and receipt view.
  5. `ProfileTab`: Patient profile, digital health card quick link, family members, records, prescriptions, and support.

### 2. Core Healthcare Workflows (`src/screens/`)
- **Splash Screen**: Pure white background, centered official green DM logo with heartbeat scale animation, ECG heartbeat line, and wave contours.
- **Onboarding (3 Slides)**: Real healthcare photographs inside circular borders, Next/Skip controls.
- **Login & OTP Modal**: Phone/Email toggle, 4 centered non-cutting OTP boxes, auto-focus next, resend countdown, "Verify & Proceed".
- **City Selection**: Lucknow headquarters with instant selection and current location detection.
- **Doctor Visit at Home**: General physician vs Specialist options, symptom input, patient demographics, booking confirmation.
- **24x7 Ambulance Dispatch**: Normal, Oxygen, and Mortuary ambulances, distance calculator, live EMT dispatch.
- **ICU at Home**: Hospital-grade critical care tiers, ventilator/BiPAP options, 24-hour nursing caregiver setup.
- **Free Digital Health Card**: Patient QR card (`DJM-PT-000001`), family member manager, records uploader, lifetime discounts.
- **Complete 11-Step Physiotherapy Workflow (`PhysiotherapyServiceScreen.tsx`)**:
  1. *Landing / Entry Point*: Promo hero and benefits overview.
  2. *Choose Department*: 6 icon-based categories (Orthopedic, Neurological, Sports Injury, Women's Health, Geriatric, Post-Surgical) with Hindi titles.
  3. *Select Problem*: Photo cards with ratings and bookings + Auto Related Slider with horizontal swipe.
  4. *Service Details*: Overview, protocol details, FAQs, and expandable full description.
  5. *Choose Package or Custom*: 1 Session (₹499), 7 Days (₹2,999), 15 Days (₹5,499), 30 Days (₹9,999), or Custom Days Calculator.
  6. *Multi-Service Cart*: Add companion services (Physiotherapy + Doctor Visit + Nursing).
  7. *Flexible Payment*: Full, Partial (Advance ₹1,999, Remaining ₹3,500), Offline, or Online UPI.
  8. *Terms & Confirm*: Expandable policy accordions, consent checkbox.
  9. *Booking Confirmed & Tracking*: Receipt, booking ID, and simulated live ETA tracking.
  10. *Smart Resume Draft*: Real-time draft auto-save and restore via AsyncStorage.

### 3. State Management & Storage (`src/context/` & `src/services/`)
- **Context API**: `AuthContext`, `LocationContext`, `CartContext`, `BookingContext`, `HealthCardContext`.
- **AsyncStorage**: Persistent storage keys matching Flutter implementation:
  - `djm_saved_bookings`
  - `djm_user_profile`
  - `djm_selected_city`
  - `djm_has_onboarded`
  - `djm_is_logged_in`
  - `djm_physio_booking_draft`
  - `djm_health_card_data`

### 4. Brand Design Tokens (`src/constants/`)
- **Primary Green**: `#087A3D`
- **Primary Dark**: `#005B32`
- **Primary Light**: `#00A859`
- **Mint Background**: `#E8F7ED`
- **Mint Border**: `#C7EBD4`
- **Text Dark**: `#0F172A`
- **Lucknow 24x7 Emergency Helpline**: `+91 80050 12345`

---

## 📂 Project Directory Structure

```
dr_jatka_medicare/
├── assets/                  # App icon, splash, adaptive assets
├── src/
│   ├── assets/              # 89 healthcare photos & branding logos
│   │   └── images/
│   │       ├── home/        # Banners, problem thumbs, review avatars, skyline
│   │       ├── physio/      # Problem photographs
│   │       └── services/    # 10 individual service photos
│   ├── components/          # Header, EmergencyCallModal, HomeAutoBannerSlider
│   ├── constants/           # colors.ts, assets.ts, theme.ts
│   ├── context/             # Auth, Location, Cart, Booking, HealthCard contexts
│   ├── navigation/          # RootNavigator, BottomTabNavigator
│   ├── screens/             # All 22 screens & workflows
│   ├── services/            # storage.ts (AsyncStorage), healthcareData.ts
│   └── types/               # models.ts, navigation.ts
├── App.tsx                  # Root component
├── app.json                 # Expo configuration
├── package.json             # NPM dependencies
└── tsconfig.json            # TypeScript configuration (strict mode)
```
