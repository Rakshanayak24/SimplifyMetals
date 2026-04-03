# SimplifyMetals — Live Metal Prices App
### Simplify Money | Software Engg Intern - FE (React Native) | Raksha S

---

## Overview

A React Native (Expo) app that displays **live prices for Gold, Silver, Platinum, and Palladium** in INR, emulating Simplify Money's gold-buy flow. Each metal tile fetches independently with its own loading state and error boundary.

---

## Screenshots / Flow

```
Landing Screen                    Details Screen
┌─────────────────────────┐       ┌─────────────────────────┐
│  SimplifyMetals   [LIVE]│       │ ← Back                  │
│                         │       │ ┌─[Gold Gradient]──────┐ │
│  [🥇 Gold tile]  [🥈 Ag]│  ──▶  │ │ 🥇 Gold  24 Karat   │ │
│  [fetching…]    [₹9,400]│       │ │ ₹79,200 / 10g        │ │
│                         │       │ └────────────────────── ┘ │
│  [💎 Pt tile]   [✨ Pd] │       │ Last updated: 11:32:41    │
│  [₹2,700/g]    [₹2,850] │       │ ┌─ Price Breakdown ────┐  │
│                         │       │ │ Per gram   ₹7,920     │  │
│  Prices auto-refresh 30s│       │ │ Per 10g    ₹79,200    │  │
└─────────────────────────┘       └─────────────────────────┘
```

---

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | React Native (Expo SDK 50) |
| Navigation | React Navigation v6 (Native Stack) |
| Gradients | expo-linear-gradient |
| Data Fetching | Fetch API + custom `useMetalPrice` hook |
| Animations | React Native `Animated` API |
| Styling | StyleSheet API (no third-party UI lib) |
| Pricing API | GoldAPI.io (with realistic mock fallback) |

---

## Project Structure

```
SimplifyMetals/
├── App.js                          # Navigation root
├── app.json                        # Expo config
├── package.json
├── babel.config.js
└── src/
    ├── theme/
    │   └── colors.js               # Design tokens (colors, spacing, radius)
    ├── services/
    │   └── metalPricesService.js   # API calls + mock data
    ├── hooks/
    │   └── useMetalPrice.js        # Per-metal loading state hook
    ├── components/
    │   └── MetalTile.js            # Landing tile w/ independent loader
    └── screens/
        ├── LandingScreen.js        # 2×2 grid of metal tiles
        └── DetailsScreen.js        # Full detail + market data
```

---

## Setup & Running

### Prerequisites
- Node.js >= 18
- Expo CLI: `npm install -g expo-cli`
- iOS Simulator / Android Emulator **or** the [Expo Go](https://expo.dev/client) app on your phone

### Steps

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/SimplifyMetals.git
cd SimplifyMetals

# 2. Install dependencies
npm install

# 3. (Optional) Add your GoldAPI key for live data
#    Open src/services/metalPricesService.js
#    Replace 'YOUR_GOLDAPI_KEY_HERE' with your key from https://www.goldapi.io/

# 4. Start the app
npx expo start

# 5. Scan the QR code with Expo Go, or press:
#    i → iOS Simulator
#    a → Android Emulator
```
For web 
```bash
npx expo install react-native-web react-dom @expo/metro-runtime
```

> **No API key?** The app runs perfectly with realistic mock data — prices fluctuate on each refresh to simulate live behaviour.

---

## Approach & Key Decisions

### 1. Independent Loading States (Core Requirement)
Each `MetalTile` renders its own `useMetalPrice(metalKey)` hook instance. This means:
- Gold can show a price while Silver is still loading
- An error on Platinum doesn't affect Palladium
- Each tile retries independently

```
// Hook per tile — completely isolated state
function MetalTile({ metal }) {
  const { data, loading, error, refetch } = useMetalPrice(metal.key);
  // ... each call to useMetalPrice is independent
}
```

### 2. Live Price Credibility
Every tile shows a **timestamp** (`Updated 11:32:41`) and a **pulsing green dot**. On the details screen, a full date-time breakdown is shown alongside the refresh button. This directly addresses the UX gap I identified in Assignment 1.

### 3. Auto-refresh (30s interval)
The `useMetalPrice` hook sets up a `setInterval` that refetches every 30 seconds. The interval is cleared on unmount to prevent memory leaks.

### 4. Navigation Stack
`LandingScreen → DetailsScreen` uses `createNativeStackNavigator` with `slide_from_right` animation. The back button explicitly calls `navigation.goBack()` to return to the metals list — addressing the navigation bug I documented in the feedback report.

### 5. Error Handling
Three layers:
- Per-tile error state with a Retry button
- Service-level try/catch with automatic fallback to mock data
- No crash if the API is unavailable — the app always shows something

---

## API Details

**GoldAPI.io** (free tier: 1 request/month per metal without key, unlimited with free key)

Endpoint used: `GET https://www.goldapi.io/api/{SYMBOL}/INR`

Symbols: `XAU` (Gold), `XAG` (Silver), `XPT` (Platinum), `XPD` (Palladium)

Fields used:
- `price` → current price in USD per troy ounce
- `price_gram_24k` → direct INR per gram (when available)
- `prev_close_price` → previous session close
- `open_price` → today's open
- `ch` → percentage change

---

## Challenges & Notes

| Challenge | Resolution |
|---|---|
| GoldAPI free tier rate limits | Built realistic mock fallback with jitter so the app is fully demo-able without a key |
| Navigation back-stack | Used `goBack()` explicitly rather than relying on header button default |
| Price units (troy oz vs gram) | Used `1 troy oz = 31.1035g` conversion consistently |
| Simultaneous fetches staggering | Each tile uses its own `useEffect` with a randomised delay in mock mode to show staggered loading naturally |

---

## Unsolved / Future Improvements

- [ ] Add price alert push notifications (Expo Notifications)
- [ ] Historical price chart (LineChart via Victory Native)
- [ ] Quantity calculator: "How much gold can I buy for ₹10,000?"
- [ ] Offline mode with cached prices and stale indicator
- [ ] Real forex API for USD→INR rate instead of hardcoded approximation

---

## Submission Checklist

- [x] Landing screen with 4 metal tiles (Gold, Silver, Platinum, Palladium)
- [x] Each tile has **independent** loading state
- [x] Price per gram + per 10g displayed
- [x] Timestamp on every tile
- [x] Tap tile → Details screen
- [x] Details: prev close, open, day change, date/time
- [x] React Navigation (Native Stack)
- [x] Error handling + retry per tile
- [x] Auto-refresh every 30 seconds
- [x] GoldAPI.io integration with mock fallback
- [x] Public GitHub repo

---

