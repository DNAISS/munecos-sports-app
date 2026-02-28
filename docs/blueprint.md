# **App Name**: Muñecos Sports

## Core Features:

- User Authentication: Secure user registration and login functionality using Firebase Auth (Email/Password), including password recovery.
- Product Display Grid: Dynamic 'Pinterest'-style masonry grid to showcase product cards (image, title, price) on the home page.
- Client Dashboard: Personalized area for logged-in users to view order history, manage shipping addresses, save payment methods, and update account details, backed by Firestore.
- Admin Control Panel: Role-gated administrative interface for managing the product catalog (CRUD operations), categories, and viewing customer orders, utilizing Firestore for data persistence.
- Multilingual Support: Full application internationalization (i18n) for English and Spanish, allowing users to switch languages seamlessly.
- Stripe Payment Gateway: Integration with Stripe Checkout for secure payment processing, including front-end setup for payment flows and webhook configuration.
- AI Product Descriptor Tool: An administrative tool within the control panel that uses generative AI to suggest concise and engaging product descriptions based on key attributes for efficient catalog population.

## Style Guidelines:

- A vibrant royal blue serves as the primary color (#3254EF), evoking energy and a sporty aesthetic, creating strong contrast with light backgrounds.
- The background color is a very light, almost white shade of the primary blue (#F4F6FF), ensuring a clean and modern canvas for content.
- A vibrant yellow (#FFDD00) acts as the accent color, strategically used for calls-to-action, highlights, and interactive elements to create visual dynamism.
- Neutral tones of white (#FFFFFF) and black (#1A1A1A) will be used for primary text and subtle background elements, providing readability and classic elegance.
- All text will use 'Inter' (sans-serif), chosen for its modern, clean lines, and high readability across various screen sizes and text lengths, reinforcing the app's contemporary feel.
- Utilize a consistent set of line-art icons that are modern, minimalist, and aligned with sports and e-commerce themes, ensuring clarity and brand consistency.
- The home screen will feature a dynamic masonry grid for products, optimizing space and visually engaging users, while general page layouts will be clean and intuitive.
- Implement subtle and fluid micro-interactions and transitions, especially during navigation and product loading, to enhance the user experience and PWA feel.