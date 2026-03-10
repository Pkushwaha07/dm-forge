# DM Forge — Phone App Setup Guide
## By @priyanshudzin

---

## Step 1 — Install Karo (Sirf Pehli Baar)

1. **Node.js** install karo → https://nodejs.org (LTS version download karo)
2. Ye `dm-forge` folder apne laptop pe kisi jagah rakh do (Desktop pe rakh lo)

---

## Step 2 — App Start Karo

Terminal/Command Prompt kholo aur ye run karo:

```
cd Desktop/dm-forge
npm install
npm start
```

Pehli baar `npm install` thoda time lega (1-2 min) — packages download hoti hain.
Uske baad browser mein automatically khul jaayega ✅

---

## Step 3 — Phone Pe Install Karo (Home Screen App)

### Phone aur laptop same WiFi pe connect karo

### Laptop ka IP address pata karo:
- **Windows** → Command Prompt mein type karo: `ipconfig` → IPv4 Address copy karo
- **Mac** → Terminal mein: `ifconfig | grep inet` → 192.168.x.x wala copy karo

### Phone ke Chrome mein open karo:
```
http://192.168.1.X:3000
```
(X ki jagah apna actual IP number daalo)

### Home Screen pe Add karo:
- **Android (Chrome)** → 3 dots menu → "Add to Home Screen" → Install
- **iPhone (Safari)** → Share button → "Add to Home Screen"

---

## Done! 🎉

Ab DM Forge tere phone pe YouTube, Instagram jaisi app ki tarah kaam karega.
Fullscreen. No browser bar. Seedha home screen se open.

---

## Roz Use Karna

Har baar laptop pe `npm start` run karna hoga — phir phone pe automatic kaam karega (same WiFi pe ho toh).

### Bina Laptop Ke Use Karna Chahte Ho?
Vercel pe free deploy kar do — ek baar kaam, hamesha online:
1. https://vercel.com pe account banao (GitHub se login)
2. `dm-forge` folder upload karo
3. Deploy karo — link milega jo kisi bhi phone pe kaam karega

---

## Folder Structure
```
dm-forge/
├── public/
│   ├── index.html
│   ├── manifest.json       ← PWA config
│   └── service-worker.js   ← Offline support
├── src/
│   ├── App.js              ← Main DM Generator
│   └── index.js            ← Entry point
└── package.json
```
