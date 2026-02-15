# Smart Bookmark

A modern bookmark manager built with Next.js, Supabase, and Tailwind CSS. Save, organize, and access your favorite links from anywhere with real-time synchronization across devices.

## Live Demo

Visit the live app at: [Your Vercel URL]

## Features

✨ **Google OAuth Authentication** - Secure login with Google
📚 **Add Bookmarks** - Save URLs with custom titles
🔒 **Private Bookmarks** - Only you can see your bookmarks
⚡ **Real-time Updates** - See changes instantly across multiple tabs
🗑️ **Delete Bookmarks** - Remove bookmarks you no longer need
📱 **Responsive Design** - Works on desktop, tablet, and mobile
🚀 **Live Deployment** - Hosted on Vercel for instant access

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript
- **Styling:** Tailwind CSS
- **Backend:** Supabase (Database, Auth, Realtime)
- **Authentication:** Google OAuth via Supabase
- **Deployment:** Vercel

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account ([supabase.com](https://supabase.com))
- Google Cloud Console project for OAuth

### Setup Instructions

#### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/smart-bookmark.git
cd smart-bookmark
```

#### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

#### 3. Setup Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Once your project is ready, go to the SQL Editor
3. Run the following SQL to create the bookmarks table:

```sql
-- Create bookmarks table
CREATE TABLE bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

-- Create RLS policy - Users can only see their own bookmarks
CREATE POLICY "Users can view their own bookmarks"
  ON bookmarks FOR SELECT
  USING (auth.uid() = user_id);

-- Create RLS policy - Users can insert their own bookmarks
CREATE POLICY "Users can insert their own bookmarks"
  ON bookmarks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create RLS policy - Users can delete their own bookmarks
CREATE POLICY "Users can delete their own bookmarks"
  ON bookmarks FOR DELETE
  USING (auth.uid() = user_id);

-- Enable replication for realtime
ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;
```

#### 4. Setup Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Google+ API
4. Go to Credentials → Create Credentials → OAuth 2.0 Client ID
5. Select "Web application"
6. Add authorized redirect URIs:
   - For local: `http://localhost:3000/auth/callback`
   - For production: `https://yourdomain.vercel.app/auth/callback`
7. Copy the Client ID (you won't need the secret for OAuth in Supabase)

#### 5. Connect Google OAuth to Supabase

1. In Supabase dashboard, go to Authentication → Providers
2. Enable Google provider
3. Enter your Google OAuth Client ID
4. Set the callback URL in Supabase to: `https://your-project.supabase.co/auth/v1/callback`

#### 6. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

You can find these values in your Supabase project settings under "API".

#### 7. Run the Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment to Vercel

### 1. Push to GitHub

```bash
git add .
git commit -m "Initial commit: Smart Bookmark app"
git push origin main
```

### 2. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New..." → "Project"
3. Import your GitHub repository
4. In the environment variables section, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL`: Set to your Vercel deployment URL
5. Click "Deploy"

### 3. Update Google OAuth Redirect URI

After deployment, update your Google OAuth redirect URI to include the Vercel URL:
`https://your-app.vercel.app/auth/callback`

## Problems & Solutions

### Issue 1: "Invalid Client"  Error from Google OAuth

**Problem:** Getting "invalid_client" or redirect URI mismatch error during Google login.

**Solution:**
- Verify the redirect URI in Google Cloud Console matches exactly with your callback route
- For local development: Use `http://localhost:3000/auth/callback`
- For production: Use the exact Vercel URL like `https://smart-bookmark-xyz.vercel.app/auth/callback`
- Make sure you've added the Supabase callback URL in Supabase Google provider settings
- The format should be: `https://your-project.supabase.co/auth/v1/callback`

### Issue 2: Bookmarks Not Appearing in Real-time

**Problem:** Updates on one tab don't immediately show on another tab.

**Solution:**
- Ensure realtime is enabled for the bookmarks table in Supabase
- Check that the RLS policies are correctly created
- Verify the subscription filter in `BookmarkManager.tsx` matches your user_id
- Check browser console for any WebSocket errors

### Issue 3: "Can't find Supabase URL" Error

**Problem:** App crashes with "can't find process.env.NEXT_PUBLIC_SUPABASE_URL"

**Solution:**
- Create `.env.local` file in the root directory
- Add both `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Restart the development server: `npm run dev`
- For Vercel, add these as environment variables in project settings

### Issue 4: Session Doesn't Persist After Refresh

**Problem:** User logs out after page refresh.

**Solution:**
- This is normal for development. Supabase stores the session in localStorage
- For production, ensure cookies are enabled in your browser
- The auth callback process needs to complete before redirecting
- Clear browser cache/localStorage if issues persist

### Issue 5: RLS Policies Block Bookmarks

**Problem:** Seeing empty bookmark list or "permission denied" errors.

**Solution:**
- Verify RLS policies are created correctly in Supabase
- Make sure the user_id in the bookmarks table matches auth.users(id)
- Check that auth.uid() in policies returns the correct user ID
- Use Supabase dashboard to verify data is being saved with correct user_id

## Project Structure

```
smart-bookmark/
├── app/
│   ├── auth/
│   │   └── callback/
│   │       └── route.ts          # OAuth callback handler
│   ├── globals.css                # Global styles
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Home page
├── components/
│   ├── LoginPage.tsx              # Google OAuth login
│   ├── BookmarkManager.tsx        # Main app logic
│   ├── AddBookmarkForm.tsx        # Add bookmark form
│   ├── BookmarkList.tsx           # Bookmark grid
│   ├── BookmarkCard.tsx           # Individual bookmark card
├── lib/
│   └── supabase.ts                # Supabase client
├── public/                         # Static assets
├── package.json                    # Dependencies
├── tsconfig.json                   # TypeScript config
├── next.config.js                  # Next.js config
├── tailwind.config.js              # Tailwind config
├── postcss.config.js               # PostCSS config
├── .env.example                    # Environment template
├── .gitignore                      # Git ignore rules
└── README.md                       # This file
```

## Database Schema

### Bookmarks Table

```sql
bookmarks {
  id: UUID (Primary Key)
  user_id: UUID (Foreign Key to auth.users)
  title: TEXT
  url: TEXT
  created_at: TIMESTAMP
}
```

### Row Level Security Policies

- **SELECT:** Users can only view their own bookmarks
- **INSERT:** Users can only insert their own bookmarks
- **DELETE:** Users can only delete their own bookmarks

## Features Implemented

- ✅ Google OAuth authentication (no email/password signup)
- ✅ Add bookmarks with URL and title
- ✅ View personal bookmarks only (private)
- ✅ Real-time updates via Supabase subscriptions
- ✅ Delete bookmarks
- ✅ Responsive Tailwind CSS design
- ✅ Deployed on Vercel
- ✅ Error handling and validation

## Performance Optimizations

- Uses Server Components where possible
- Real-time subscriptions instead of polling
- CSS optimization with Tailwind CSS
- Minimal bundle size with Next.js optimization
- Caching headers configured for Vercel deployment

## Security Features

- Google OAuth for secure authentication
- Supabase RLS policies enforce data privacy
- HTTPS enforced on production
- Environment variables for sensitive data
- No bookmarks shared between users
- Session-based authentication

## Future Enhancements

- Search and filter bookmarks
- Bookmark categories/tags
- Import/export functionality
- Browser extension for quick saving
- Dark mode support
- Bookmark collections/folders
- Analytics dashboard
- Mobile app

## Contributing

This is a project submission. Feel free to fork and extend!

## License

MIT License - feel free to use this project for learning and personal use.

## Contact

For questions or issues, create an issue on the GitHub repository.

---

**Built with ❤️ using Next.js, Supabase, and Tailwind CSS**
