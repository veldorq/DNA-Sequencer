# 🚀 DNA Sequence Analyzer - Quick Start (Web Version)

## ⚡ Get Running in 3 Minutes

### Step 1: Install Backend (1 min)
```bash
cd "c:\study material\DNA\web\backend"
pip install -r requirements.txt
```

### Step 2: Install Frontend (1 min)
```bash
cd "c:\study material\DNA\web\frontend"
npm install
```

### Step 3: Run Both Servers (1 min)

**Terminal 1 - Backend:**
```bash
cd "c:\study material\DNA\web\backend"
python app.py
```

**Terminal 2 - Frontend:**
```bash
cd "c:\study material\DNA\web\frontend"
npm run dev
```

### Step 4: Open Browser
```
http://localhost:3000
```

✅ **Done!** Your DNA Sequence Analyzer web app is running! 🧬

---

## 📋 What You Can Do

| Feature | Input | Output |
|---------|-------|--------|
| **Analyze** | ATCGATCG | GC%, counts, complement, reverse complement |
| **Translate** | ATGATGATGTAA | Protein sequence (MMM*) |
| **Find Motif** | Sequence + "ATG" | All positions where ATG appears |
| **Find ORFs** | DNA sequence | Potential genes (start-stop codons) |
| **Compare** | Sequence 1 + Sequence 2 | Similarity %, distance |

---

## 🎨 Web Interface Features

- **5 Analysis Tabs** - Switch between different analysis types
- **Beautiful UI** - Dark purple gradient, smooth animations
- **Real-time Input** - See results as you type
- **Quick Buttons** - Pre-loaded common motifs (ATG, GATC, TATA, etc.)
- **Mobile Responsive** - Works on phone, tablet, desktop
- **Color Coded Results** - Green for success, red for errors
- **Progress Indicators** - Loading spinners while analyzing

---

## 🔌 Backend API

**REST API running on `http://localhost:5000`**

Examples:
```bash
# Test health
curl http://localhost:5000/api/health

# Validate sequence
curl -X POST http://localhost:5000/api/validate \
  -H "Content-Type: application/json" \
  -d '{"sequence":"ATCGATCG"}'

# Get stats
curl -X POST http://localhost:5000/api/stats \
  -H "Content-Type: application/json" \
  -d '{"sequence":"ATCGATCG"}'
```

See [WEB_SETUP.md](WEB_SETUP.md) for complete API documentation.

---

## 📁 Project Structure

```
web/
├── backend/          ← Flask API (Python)
│   ├── app.py       (Main application - all endpoints)
│   ├── requirements.txt
│   └── .env
│
└── frontend/        ← React UI (JavaScript)
    ├── src/
    │   ├── App.jsx
    │   ├── api.js   (API client)
    │   └── components/
    │       ├── Analyze.jsx
    │       ├── Translate.jsx
    │       ├── MotifFinder.jsx
    │       ├── ORFFinder.jsx
    │       └── Compare.jsx
    ├── package.json
    ├── vite.config.js
    └── index.html
```

---

## ⚙️ Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Backend** | Flask (Python) | REST API, DNA analysis |
| **Frontend** | React (JavaScript) | User interface |
| **Build Tool** | Vite | Fast, modern bundler |
| **HTTP Client** | Axios | API communication |
| **Styling** | CSS3 | Responsive design |
| **Core Logic** | Python (dna_analyzer) | All analysis functions |

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check Python installation
python --version

# Check Flask installed
pip list | findstr Flask

# Install again
pip install -r requirements.txt
```

### Frontend won't start
```bash
# Check Node installation
node --version

# Check npm installed
npm --version

# Clear and reinstall
rm -r node_modules package-lock.json
npm install
```

### Port already in use
```bash
# Find process on port 5000
netstat -ano | findstr :5000

# Kill it
taskkill /PID <PID> /F
```

---

## 📚 Full Documentation

- **[COMMAND_REFERENCE.md](COMMAND_REFERENCE.md)** - CLI command syntax
- **[WEB_SETUP.md](WEB_SETUP.md)** - Detailed setup & API reference
- **[README.md](README.md)** - General project overview

---

## 🎯 Next Steps

1. ✅ Run both servers
2. 🔍 Test each analysis feature
3. 📝 Try example sequences:
   - DNA Stats: `GCTAGCTAGCTAGCTA`
   - Translation: `ATGATGATGATGTAA`
   - Motif Search: `ATGATGATGATG` (search for `ATG`)
   - Compare: `ATCGATCG` vs `ATCGATCA`
   - ORFs: `ATGATGATGTAGATGATGAA`
4. 🚀 Deploy to production (see WEB_SETUP.md)

---

## 💡 Pro Tips

- Use **Quick Motif Buttons** in Motif Finder for common sites
- Adjust **Minimum ORF Length** slider for better results
- **Swap button** in Compare reverses sequences
- All sequences are **case-insensitive** (auto-converted to uppercase)
- Copy any result using mouse selection + Ctrl+C
- **Levenshtein distance** works with different-length sequences
- **Hamming distance** requires same-length sequences

---

## 🆘 Need Help?

1. Check terminal output for error messages
2. Ensure both ports (5000, 3000) aren't in use
3. Verify Python and Node versions meet requirements
4. Try restarting both servers
5. Check [WEB_SETUP.md](WEB_SETUP.md) troubleshooting section

---

**Happy analyzing! 🧬✨**
