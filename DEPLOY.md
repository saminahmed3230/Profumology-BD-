# Hosting Guide — Profumology BD

Profumology BD is a **static React + Vite site**. You do **not** need a backend server, database, or API keys to host it. All generated product images are automatically copied into `dist/src/assets/images/` during the build by the `copy-unbundled-src-assets` plugin in `vite.config.ts`.

---

## Requirements

- **Node.js**: `20+` (Node `22` recommended)
- **Install command**: `npm install`
- **Build command**: `npm run build`
- **Output / publish directory**: `dist`
- **Environment variables**: **None required** (the starter `.env.example` keys are unused by the storefront)

---

## Option 1: Vercel (Easiest)

1. Push this project to a GitHub repository.
2. Go to [vercel.com](https://vercel.com), click **Add New → Project**, and import the repository.
3. Vercel automatically detects `vercel.json` (`npm run build`, output `dist`).
4. Click **Deploy**.
5. (Optional) Add your custom domain under **Settings → Domains**.

---

## Option 2: Netlify

1. Push this project to GitHub (or run `npm run build` locally and drag-and-drop the `dist/` folder into [app.netlify.com/drop](https://app.netlify.com/drop)).
2. If importing from GitHub, Netlify automatically reads `netlify.toml` (`npm run build`, publish `dist`).
3. Click **Deploy site**.

---

## Option 3: Cloudflare Pages

1. Push this project to GitHub.
2. In the Cloudflare dashboard, go to **Workers & Pages → Create → Pages → Connect to Git**.
3. Use these settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. `public/_redirects` is included automatically for clean SPA routing.
5. Click **Save and Deploy**.

---

## Option 4: cPanel / Shared Hosting / VPS (Nginx or Apache)

1. Run locally:
   ```bash
   npm install
   npm run build
   ```
2. Upload the **contents** of the generated `dist/` folder (not the `dist` folder itself) to your host's `public_html/` directory (make sure `src/assets/images/*.jpg` inside `dist/` are uploaded too).
3. For Apache (cPanel), add this `.htaccess` file in `public_html/`:
   ```apache
   <IfModule mod_rewrite.c>
     RewriteEngine On
     RewriteBase /
     RewriteRule ^index\.html$ - [L]
     RewriteCond %{REQUEST_FILENAME} !-f
     RewriteCond %{REQUEST_FILENAME} !-d
     RewriteRule . /index.html [L]
   </IfModule>
   ```
4. For Nginx, point `root` to your `dist` folder and add:
   ```nginx
   location / {
     try_files $uri $uri/ /index.html;
   }
   ```

---

## Local Verification Before Deploying

```bash
npm install
npm run lint
npm run build
npm run preview
```

Then open the preview URL printed in your terminal to confirm all pages and images load cleanly.

---

## Before Going Live Checklist

- **Contact details**: Replace placeholder phone (`+880 1700-000000`) and email (`hello@profumologybd.com`) in `src/App.tsx`.
- **Social/Meta tags**: Update `index.html` if you connect a custom domain (e.g., add `og:url` and `og:image`).
- **Keep `vite.config.ts` intact**: Do not remove the `copy-unbundled-src-assets` plugin, or the 6 studio photos in `src/assets/images/` won't be copied to `dist/`.
- **Optional cleanup**: `package.json` includes unused starter packages (`@google/genai`, `express`, `dotenv`). Leaving them is fine, or you can remove them later if you want a smaller `node_modules` install.
- **Real orders & payments**: Currently checkout orders and cart data save in the visitor's browser `localStorage`. Connect a backend, Google Sheet, WhatsApp checkout link, or payment gateway (e.g., SSLCommerz / bKash) when you're ready to process live orders.
