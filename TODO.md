# Fix Project Errors - Task List

## Frontend Lint Fixes
- [x] Fix `AuthContext.jsx` - react-refresh/only-export-components
- [x] Fix `Customers.jsx` - set-state-in-effect
- [x] Fix `Products.jsx` - set-state-in-effect
- [x] Fix `Users.jsx` - set-state-in-effect
- [x] Fix `Orders.jsx` - exhaustive-deps warning

## Verification
- [x] Run `npm run lint` - confirm zero errors (0 errors, 0 warnings)
- [x] Run `npm run build` - confirm build passes (93 modules)
- [x] Run `npx tsc --noEmit` in server - confirms clean TypeScript compile
- [x] Confirm backend API responds at http://localhost:5000
- [x] Confirm frontend dev server responds at http://localhost:5173
