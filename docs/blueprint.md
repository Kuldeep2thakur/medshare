# **App Name**: MedShare Hub

## Core Features:

- User Authentication: Secure authentication system with role-based access control (Donor, Buyer, NGO, Admin) using Firebase Authentication.
- Medicine Listing: Allow users to list medicines for donation or sale, including details such as name, expiry date, and condition. Photo Upload
- AI-Powered Verification: AI tool to check medicine expiry date, packaging, and validity, automatically rejecting listings expiring within 30 days.
- Search and Discovery: Enable users and NGOs to search for medicines by name, category, or donor location, and filter by expiry date and type.
- Transactions and Requests: Facilitate free requests for donations and secure payments via Razorpay for sales, managed through Firebase Functions.
- Real-time Chat: Enable direct communication between donors and receivers through a simple chat feature using Firestore messages.
- Admin Dashboard: Admin panel to manage users, medicines, verifications, and generate reports.

## Style Guidelines:

- Primary color: Soft blue (#A0D2EB) to convey trust and health.
- Background color: Light grey (#F0F4F8) to provide a clean and neutral backdrop.
- Accent color: Muted green (#90EE90) for positive actions like 'Verify' or 'Donate'.
- Headline font: 'Belleza' sans-serif font for headlines, for a modern look aligned to the art of design.
- Body font: 'Alegreya' serif for body text, ensuring readability.
- Use clear, recognizable icons from Material UI for medicine categories and user actions.
- Implement a responsive layout with clear sections for medicine listings, search, and user profiles.
- Subtle animations and transitions for user interactions to provide feedback and enhance the user experience.