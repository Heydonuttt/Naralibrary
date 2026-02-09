# Bug Report & Fix Log

### 1. Admin Login Issue
- **Bug:** Admin user could not login even with correct credentials after script execution.
- **Cause:** MongoDB document memory or hashing inconsistency during update instead of recreation.
- **Fix:** Modified `create_admin.js` to delete any existing admin entry and recreate it from scratch, ensuring password hashing hooks are triggered correctly.

### 2. Return Book - Web UI Issue
- **Bug:** "Return Book" button didn't show confirmation or perform action when using a web browser.
- **Cause:** Expo/React Native `Alert.alert` does not always render correctly in standard web environments without native polyfills.
- **Fix:** Switched to `window.confirm` for Web platform and `Alert.alert` for Mobile in `cart.tsx`.

### 3. Borrow Duration Calculation
- **Bug:** Initially, books were borrowed forever without a due date.
- **Goal:** Add a specify-day feature.
- **Fix:** Updated backend Route to calculate `dueDate` based on `borrowDays`, added UI Modal in Home screen to select duration before borrowing.

### 4. Image Display Issue
- **Bug:** Images not appearing on some devices.
- **Cause:** Localhost IP inconsistency on mobile emulators vs web.
- **Fix:** Implemented `getBaseUrl()` helper that dynamically detects if it should use `localhost` (web) or the specific machine IP (mobile).

### 5. MongoDB Client Connection
- **Bug:** User couldn't see data in their local MongoDB client.
- **Cause:** Connected to wrong DB/Port.
- **Fix:** Guided user to connect to `localhost:27017` which is mapped from Docker.
