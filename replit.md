# NutriGenius AI

## Overview
NutriGenius AI is a React-based nutrition and meal planning application that uses Google's Gemini AI for intelligent meal recommendations and analysis.

## Project Architecture

### Tech Stack
- **Frontend**: React 19 with TypeScript
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS (PostCSS plugin v4)
- **AI Integration**: Google Gemini API (`@google/genai`)
- **Authentication**: Firebase Auth (email/password + Google sign-in)
- **Database**: Firebase Firestore (cloud persistence for meal plans and profiles)
- **E-book Reader**: epub.js

### Project Structure
```
/
├── components/          # React components
│   ├── AuthScreen.tsx   # Login/registration screen
│   ├── ProfileSetupModal.tsx  # Personal data collection with privacy consent
│   ├── UserProfileView.tsx    # View/edit personal profile
│   ├── AdviceScreen.tsx
│   ├── AllRecipesView.tsx
│   ├── AnalysisView.tsx
│   ├── ChatWidget.tsx
│   ├── EbookReaderView.tsx
│   ├── EditGoalsModal.tsx
│   ├── InputForm.tsx
│   ├── MacroBadge.tsx
│   ├── MacroDonutChart.tsx
│   ├── MealCard.tsx
│   ├── PlanDisplay.tsx
│   ├── PlanHistoryView.tsx
│   ├── ProgressView.tsx
│   ├── RecipeDetailView.tsx
│   ├── ShoppingListView.tsx
│   └── Sidebar.tsx
├── services/
│   ├── firebase.ts      # Firebase Auth + Firestore integration
│   └── geminiService.ts # Gemini AI integration
├── utils/
│   └── analysis.ts      # Analysis utilities
├── public/
│   ├── app-icon.png     # App icon
│   └── _redirects       # SPA routing for production
├── recipes_keto.ts      # Keto & Low Carb recipes (~3600 combinations)
├── recipes_med.ts       # Mediterranean recipes (~3000 combinations)
├── recipes_plant.ts     # Plant-based/Vegan recipes
├── recipes_carnivore.ts # Carnivore recipes
├── recipes_protein.ts   # High Protein recipes
├── recipes_dash.ts      # DASH diet recipes (~4500 combinations)
├── recipes_paleo.ts     # Paleo diet recipes (~4500 combinations)
├── recipes_fasting.ts   # Intermittent Fasting & Longevity recipes (~4500 combinations)
├── App.tsx              # Main application component
├── types.ts             # TypeScript type definitions
├── constants.ts         # App constants
└── vite.config.ts       # Vite configuration
```

### Environment Variables
- `GEMINI_API_KEY`: Google Gemini API key for AI features
- `VITE_FIREBASE_API_KEY`: Firebase API key
- `VITE_FIREBASE_PROJECT_ID`: Firebase project ID (nutrigenius-fac37)
- `VITE_FIREBASE_APP_ID`: Firebase app ID

### Data Persistence
- **Meal Plan History**: Stored in Firestore under `users/{uid}/mealPlans`
- **User Profile**: Stored in Firestore under `users/{uid}/profile/current`
- **Personal Data**: Stored in Firestore under `users/{uid}/personalData/info`
- **User Credits**: Stored in Firestore under `users/{uid}/credits/summary`
- **Credit Transactions**: Stored in Firestore under `users/{uid}/credits/transactions`
- **Plan Usage Tracking**: Stored in Firestore under `users/{uid}/credits/planUsage`
- **Local backup**: Data also cached in localStorage for offline access

### Credit System
- **Initial Credits**: New users receive 100 credits at registration
- **Free Tier**: 10 free meal plans, 5 free modifications per plan
- **Credit Costs**:
  - Generate meal plan: 10 credits (after free tier exhausted)
  - AI modification: 2 credits (after 5 free mods per plan)
  - Chat question: 1 credit
- **Credit Packages** (PayPal):
  - 100 credits: €0.99
  - 250 credits: €1.99 (most popular)
  - 500 credits: €3.99 (best value)
- Credits are deducted AFTER successful AI operations to prevent loss on errors
- **Admin Users**: Add user ID to `admins` collection in Firebase to grant infinite credits (999999)

### Development
- **Frontend Port**: 5000 (Vite)
- **PayPal Server Port**: 3001 (Express)
- **Command**: `npm run dev` (runs both servers with concurrently)
- **Build**: `npm run build`

### PayPal Integration
- Server-side PayPal SDK handles secure payment processing
- PayPal credentials stored in Replit Secrets (PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET)
- Sandbox mode for testing, Production mode when NODE_ENV=production

### Deployment
- Static site deployment
- Build output directory: `dist`
- SPA routing handled by `public/_redirects`

### Knowledge Base System
- **Location**: `knowledge/` folder contains 19 nutrition books in TXT format
- **Purpose**: AI training/reference material - NOT visible to users
- **Topics covered**: Keto, intermittent fasting, low carb, longevity (Valter Longo), carnivore, Mediterranean, DASH, Paleo
- **Implementation**: `services/knowledgeLoader.ts` extracts relevant excerpts based on user's diet type
- **Usage**: Automatically included in AI prompts for meal plans and chat responses
- **Duplicate protection**: New uploads are checked against existing files before adding

### Recipe System
- **Total Recipes**: 20,000+ recipe combinations generated from ingredient databases
- **Keto/Low Carb**: 20 proteins × 15 styles × 12 sides = 3600 main dishes + breakfasts/snacks
- **Mediterranean**: Similar combinatorial approach
- **DASH**: 20 proteins × 15 styles × 15 sides = 4500 main dishes (heart-healthy, low sodium)
- **Paleo**: 20 proteins × 15 styles × 15 sides = 4500 main dishes (ancestral eating)
- **Intermittent Fasting**: 20 proteins × 15 styles × 15 sides = 4500 main dishes (optimized for fasting windows)
- Recipes are tagged by diet type for filtering

### Diet Types Supported
- Ketogenic (Strict)
- Low Carb (Flexible)
- Mediterranean
- High Protein
- Plant-Based / Vegan
- Carnivore (Animal Based)
- DASH (Salute Cuore)
- Paleo / Ancestrale
- Digiuno Intermittente
- Longevità

### Recent Changes (January 2026)
- Added Firebase Authentication with email/password and Google sign-in
- Implemented Firestore persistence for meal plan history (cloud sync across devices)
- Added automatic migration of localStorage data to Firestore on first login
- Custom app icon for PWA installation
- Added user profile section with personal data (name, surname, birth date, email, phone)
- Profile setup modal appears after registration with mandatory privacy consent (GDPR compliant)
- Privacy policy states data is not shared with third parties
- Users can view and edit their personal data from the sidebar ("Il Mio Profilo")
- Implemented credit-based payment system with free tier and paid credits
- Added CreditBadge component in header showing current balance
- Added CreditPurchaseModal with three credit packages
- Added InsufficientCreditsModal when user lacks credits
- Credit deduction occurs after successful AI operation (not before)
- Added 3 new recipe generators: DASH, Paleo, Intermittent Fasting/Longevity (~13,500 new recipes)
- Added app logo to header replacing ChefHat icon
