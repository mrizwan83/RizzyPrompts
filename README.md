# RizzyPrompts

Find, share and vote on AI prompts.

**[Open RizzyPrompts](https://rizzy-prompts.vercel.app)**

![The RizzyPrompts home page](docs/home.jpg)

## What you can do

* Browse prompts, or search by tag or username
* Copy a prompt with one click
* Sign in with Google or GitHub
* Post, edit and delete your own prompts
* Vote prompts up or down

## Built with

Next.js, React, MongoDB, NextAuth and Tailwind CSS. It runs on Vercel.

## Run it yourself

You need Node 24, a MongoDB database, and sign-in keys from [Google](https://console.cloud.google.com/apis/credentials) and [GitHub](https://github.com/settings/developers).

1. Run `npm install`
2. Create a file named `.env`:

   ```
   GOOGLE_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   GITHUB_ID=your-github-client-id
   GITHUB_SECRET=your-github-client-secret
   MONGODB_URI=your-mongodb-address
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=any-long-random-text
   ```
3. Run `npm run dev` and open http://localhost:3000

## License

MIT
