## Aurora Blog

Aurora is a modern community blogging platform built with Next.js App Router, TypeScript, Tailwind CSS (v4), MongoDB, and NextAuth credential authentication. It supports rich authoring in Markdown, email/password login, discovery features, and social interactions like likes.

### ✨ Features

- Email + password authentication with secure password hashing
- MongoDB-backed storage for users, posts, tags, and likes
- Markdown-based post editor with live publishing workflow
- Homepage hero with featured, recent, and trending sections
- Explore page with search, tag filtering, and popular tag cloud
- Detailed post view with related reads and like toggles
- Dashboard creator studio for writing, publishing, and deleting posts
- Responsive design with custom theming and dark mode support (system-driven)

### 🚀 Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create an environment file**

   Add a `.env.local` file at the project root with values similar to:

   ```env
   MONGODB_URI=your-mongodb-connection-string
   # Optional: override default database name
   # MONGODB_DB=next_blog
   AUTH_SECRET=generate-with-openssl-rand-base64-32
   ```

3. **Run the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) to view the app.

### 🧪 Testing the flow

1. Visit `/register` to create a new account.
2. Use the dashboard to publish a Markdown-formatted post with tags.
3. Browse the homepage and `/posts` feed to see your content.
4. Log in from another browser/session to simulate a different reader.
5. Try liking posts and filtering by tags or query.

### 📦 Available scripts

- `npm run dev` – start the dev server
- `npm run build` – create a production build
- `npm run start` – run the production server
- `npm run lint` – run ESLint

### 🛠️ Tech Stack

- Next.js 15 App Router + TypeScript
- Tailwind CSS v4 (@tailwindcss/postcss)
- MongoDB & official driver
- NextAuth with Credentials provider
- React Hook Form + Zod validation
- React Markdown + Remark GFM

### 📁 Project structure highlights

- `src/app` – App Router routes, including API endpoints
- `src/components` – Reusable UI and client components
- `src/lib` – Database utilities, domain logic, and validation
- `src/types` – TypeScript module augmentations

### 🧭 Deployment tips

- Ensure `AUTH_SECRET` is set in production (e.g., Vercel env vars)
- Provision MongoDB (MongoDB Atlas is a good fit)
- Set `NEXTAUTH_URL` to your production URL when deploying

Enjoy building with Aurora! Contributions and customization are encouraged.
