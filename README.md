# The Brew Barn — BPA 2025

A responsive coffee storefront concept built for BPA. Start with seasonal drinks, explore the menu, then follow the cart or rewards path.

[View the storefront](https://thebrewbarn.netlify.app/) · [Menu](src/pages/Menu.tsx) · [Cart](src/pages/Cart.tsx) · [Rewards](src/pages/Rewards.tsx)

![Brew Barn storefront with menu and rewards navigation](storefront.jpg)

## What’s in the project

The source includes pages for the menu, cart, sign-in, onboarding, profile and rewards. The interface also uses animations and responsive layouts.

## Stack

React and TypeScript, Vite, Tailwind CSS and Supabase.

## Run locally

Install Node.js and npm, then clone the repository and start the development server:

```bash
git clone https://github.com/22muppasa/BrewBarnBPA2025.git
cd BrewBarnBPA2025
npm install
npm run dev
```

Open the local URL printed by Vite.

## Other commands

`npm run build` builds the site; `npm run lint` runs ESLint; `npm run preview` previews a production build.

## Backend note

The generated Supabase client points to an existing project. Backend-dependent features depend on that project’s configuration. Review `src/integrations/supabase/client.ts` and `supabase/` before connecting a different backend or data.
