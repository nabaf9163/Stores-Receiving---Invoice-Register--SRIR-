# SRIR - Stores Receiving & Invoice Register

**Offline-first digital records management for stores receiving and invoices**

![Version](https://img.shields.io/badge/version-1.0.0-green)
![Status](https://img.shields.io/badge/status-production-blue)
![Platform](https://img.shields.io/badge/platform-web-orange)

---

## 📋 Overview

SRIR is a **Progressive Web Application (PWA)** designed for stores managers to digitally capture, index, and retrieve Stores Receiving Advices (SRAs) and invoices. Built with an **offline-first architecture**, it works without internet connectivity and stores all data locally on your device.

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| **📱 Offline-First** | Works without internet, data stored locally in IndexedDB |
| **📄 SRA Management** | Record and track all incoming store receiving advices |
| **💰 Invoice Tracking** | Link invoices to SRAs with status tracking |
| **📦 Partial Deliveries** | Track expected vs received quantities |
| **🔍 Master Register** | Search and filter all records |
| **📊 Dashboard** | Visual overview with statistics by programme |
| **📲 Mobile Receiving Form** | Send forms to officers, get data back via WhatsApp |
| **📥 Quick Import** | Paste WhatsApp messages to auto-create records |
| **💾 Data Export** | JSON backup and CSV export for reporting |
| **🌙 Dark/Light Mode** | Comfortable viewing in any environment |

---

## 🚀 Quick Start

### Opening the App
1. Double-click `index.html` to open in your browser
2. Or right-click → Open with → Chrome/Edge

### First-Time Setup
1. Go to **Settings** tab
2. Add your **Suppliers** (e.g., Central Medical Stores)
3. Add your **Programmes** (e.g., ARV, TB, Malaria)
4. Add your **Currencies** (e.g., USD, GHS)

### Installing as Desktop App
1. Open in Chrome or Edge
2. Click the install icon (⊕) in the address bar
3. Click "Install" - the app appears in your Start menu

---

## 📁 File Structure

```
SRIR/
├── index.html          # Main application
├── styles.css          # Design system & themes
├── app.js              # Application logic
├── manifest.json       # PWA configuration
├── sw.js               # Service worker (offline)
├── receiving-form.html # Mobile form for officers
└── docs/
    ├── README.md       # This file
    ├── SOP.md          # Standard Operating Procedures
    └── Google_Form_Setup_Guide.md
```

---

## 📱 Mobile Receiving Form

Send the `receiving-form.html` link to your receiving officers. After submission, they can:
- **WhatsApp**: Send report directly to you
- **Email**: Send via email client
- **Copy**: Copy text to paste anywhere

To import their report into the main app:
1. Go to **New Entry → Import Report**
2. Paste the WhatsApp message
3. Click **Parse Report**
4. Review data and click **Save as SRA**

---

## 💾 Data Management

### Backup Your Data
- **Settings → Export Backup (JSON)**: Full database backup
- **Settings → Export to CSV**: Spreadsheet-compatible format

### Restore Data
- **Settings → Import Backup**: Restore from JSON file

### Recommended Backup Schedule
| Frequency | Action |
|-----------|--------|
| Daily | Review new entries |
| Weekly | Export JSON backup |
| Monthly | Archive to external drive |

---

## 🛠️ Technical Details

| Technology | Purpose |
|------------|---------|
| HTML5 | Application structure |
| CSS3 | Styling with custom properties |
| Vanilla JavaScript | Application logic |
| IndexedDB | Local database storage |
| Service Worker | Offline functionality |
| PWA Manifest | App installation |

---

## ⚠️ Important Notes

1. **Data is stored locally** on your device only
2. **Back up regularly** - device loss means data loss without backup
3. **Test on your browser** - Chrome and Edge recommended
4. **Single user** - designed for individual store manager use

---

## 📞 Support

For issues, feature requests, or training:

**Nabaf MedInfo Ltd**  
🌐 [nabaf-medinfo-ltd.com](https://nabaf-medinfo-ltd.com)

---

**Version 1.0.0** | Built 2026 | Nabaf MedInfo Ltd
