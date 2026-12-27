# chippu-web

One-page landing site for **chippu**, the minimalist pixel-art Pomodoro timer.

## Connect your real Download button (2 steps)
1. Build your Windows installer inside `../chippu`:
   ```powershell
   npm install --save-dev electron-builder
   npm run build:win
   ```
   This creates `../chippu/dist/chippu-Setup.exe`.
2. Create a GitHub Release (`v1.0.0`) on your repo, upload `chippu-Setup.exe`, and then replace `YOUR-USERNAME` at the top of [`script.js`](./script.js) with your real GitHub username.

## Deploy for free
Upload this `chippu-web/` folder directly to **GitHub Pages**, **Netlify Drop**, or **Vercel**. No build step required.
