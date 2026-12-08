# Shivendra Gupta – Portfolio

Static Next.js portfolio, hosted on Vercel.

## Edit content

Everything on the site (profile, about, experience, projects, certificates, skills, education, contact)
is in `data/content.json`. Images are in `public/images/`.

Change the file, then commit and push. Vercel rebuilds and publishes the site in about a minute.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## Contact form email

The contact form posts to `app/api/contact/route.js`, which sends the message to you with Nodemailer over SMTP.
Copy `.env.example` to `.env.local` and fill in your SMTP details. With Gmail, `SMTP_PASS` must be an
App Password (needs 2-Step Verification on). On Vercel, add the same variables under
**Project → Settings → Environment Variables**, then redeploy.

## Deploy on Vercel (first time)

1. Push this folder to a GitHub repository.
2. On vercel.com: **Add New → Project**, import the repository, click **Deploy**.
   Add the contact form variables from `.env.example` under Environment Variables.
