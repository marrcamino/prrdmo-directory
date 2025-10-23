## ⚡ About

This is a **Svelte + Shadcn-Svelte SPA template** designed to run **fully offline** and **portable** — directly from a flash drive or any local folder, **without installation**.

---

## 🧩 Tech Stack

- 🧱 **Frontend:** Svelte 5, TypeScript, Tailwind 5, Shadcn-Svelte, Vite
- 🧠 **Routing:** svelte-spa-router
- 🔧 **Backend:** Flask (Python 3)
- 💾 **Database:** Sqlite (database file)
- 📦 **Python runtime:** Portable Python (no system install required)

---

## 🧠 Notes on Lazy Loading

- ❌ Lazy loading is not supported in this type of portable setup.
- ❗ This template is designed to load all components eagerly so it can run fully offline after build.
- ❓ Using lazy loading will cause the app to break when opened from the built **index.html**, since dynamic imports depend on a web server environment

---

## 🛠️ Installation

- ⚡ Frontend dependencies: Install with npm install
- ⚡ Backend dependencies: Run setup-python.bat in the root folder to install all Python packages into the portable Python environment.

---

## ⚙️ Development

**Server**

```shell
portable-python\python.exe api\main.py
```

**Frontend**

```shell
npm run dev
```

---

## 💻 Production

When you run `npm run build` All production-ready files and folders will be placed inside a new folder under `dist/` named with a timestamp, for example: `dist/build-1759990567890/`

---

## 🚀 Running the App in Production

**Start the backend server**:
Run the file `start_server.bat`, This will automatically start the Flask backend using the portable Python environment.

**Stop the backend server**:
When you’re done, close the server with `stop_server.bat`

**Open the frontend**:
use the app, simply open the `index.html` file located inside the corresponding `dist/build-<timestamp>/` folder in any modern web browser
