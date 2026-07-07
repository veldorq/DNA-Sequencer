# DNA Sequence Analyzer - Web Version Setup & Running Guide

## Project Structure

```
DNA/
├── dna_analyzer/              # Core Python analysis module (shared)
│   ├── __init__.py
│   ├── core.py               # Core analysis functions
│   └── cli.py
├── web/                       # Web application folder
│   ├── backend/              # Flask REST API
│   │   ├── app.py            # Flask application
│   │   ├── requirements.txt  # Python dependencies
│   │   └── .env              # Environment variables
│   │
│   └── frontend/             # React + Vite UI
│       ├── src/
│       │   ├── App.jsx       # Main app component
│       │   ├── api.js        # API client
│       │   ├── index.css     # Global styles
│       │   ├── main.jsx      # React entry point
│       │   └── components/   # React components
│       │       ├── Analyze.jsx
│       │       ├── Translate.jsx
│       │       ├── MotifFinder.jsx
│       │       ├── ORFFinder.jsx
│       │       └── Compare.jsx
│       ├── package.json      # Node dependencies
│       ├── vite.config.js    # Vite configuration
│       └── index.html        # HTML entry point
│
├── main.py                   # CLI entry point (original)
├── requirements.txt          # CLI requirements
├── README.md                 # General documentation
├── COMMAND_REFERENCE.md      # CLI command reference
└── WEB_SETUP.md             # This file
```

---

## Prerequisites

### Required Software
- **Python 3.7+** - For backend Flask API
- **Node.js 14+** - For frontend development
- **npm** - Node package manager (comes with Node.js)

### Check Installation

```bash
# Check Python
python --version

# Check Node
node --version

# Check npm
npm --version
```

---

## Backend Setup (Flask API)

### Step 1: Install Python Dependencies

```bash
# Navigate to backend directory
cd "c:\study material\DNA\web\backend"

# Install requirements
pip install -r requirements.txt
```

**Installed packages:**
- Flask 2.3.3 - Web framework
- Flask-CORS 4.0.0 - Cross-origin requests
- python-dotenv 1.0.0 - Environment configuration

### Step 2: Run the Flask Server

```bash
# From the backend directory
python app.py
```

**Expected output:**
```
 * Running on http://127.0.0.1:5000
 * Debug mode: on
```

The API will be available at `http://localhost:5000`

### Step 3: Test API Health

Open a browser or use curl:
```bash
curl http://localhost:5000/api/health
```

**Expected response:**
```json
{
  "status": "ok",
  "message": "DNA Sequence Analyzer API is running",
  "version": "1.0.0"
}
```

---

## Frontend Setup (React + Vite)

### Step 1: Install Node Dependencies

```bash
# Navigate to frontend directory
cd "c:\study material\DNA\web\frontend"

# Install dependencies
npm install
```

**Installed packages:**
- React 18.2.0 - UI library
- React DOM 18.2.0 - React rendering
- Axios 1.5.0 - HTTP client
- Vite 4.4.9 - Build tool
- @vitejs/plugin-react 4.0.3 - Vite React support

### Step 2: Start Development Server

```bash
# From the frontend directory
npm run dev
```

**Expected output:**
```
VITE v4.4.9  ready in xxx ms

➜  Local:   http://localhost:3000/
➜  press h to show help
```

The frontend will be available at `http://localhost:3000`

### Step 3: Access the Web App

Open your browser and navigate to:
```
http://localhost:3000
```

---

## Complete Setup (Both Backend & Frontend)

### Option 1: Run in Separate Terminals (Recommended for Development)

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

Then open `http://localhost:3000` in your browser.

### Option 2: Run Backend Only (Frontend Build)

**Build Frontend:**
```bash
cd "c:\study material\DNA\web\frontend"
npm run build
```

**Run Backend:**
```bash
cd "c:\study material\DNA\web\backend"
python app.py
```

Access at `http://localhost:5000`

---

## API Endpoints Reference

All endpoints use POST requests with JSON bodies.

### Health Check
```
GET /api/health
```

### Analysis Endpoints

#### Validate Sequence
```
POST /api/validate
Body: { "sequence": "ATCGATCG" }
Response: { "valid": true, "length": 8, "message": "..." }
```

#### Get Statistics
```
POST /api/stats
Body: { "sequence": "ATCGATCG" }
Response: { "stats": { "length": 8, "gc_content": 50.0, ... } }
```

#### Get Complement
```
POST /api/complement
Body: { "sequence": "ATCGATCG" }
Response: { "original": "ATCGATCG", "complement": "TAGCTAGC" }
```

#### Get Reverse Complement
```
POST /api/reverse-complement
Body: { "sequence": "ATCGATCG" }
Response: { "original": "ATCGATCG", "reverse_complement": "CGATCGAT" }
```

#### Translate to Protein
```
POST /api/translate
Body: { "sequence": "ATGATGATGATGTAA", "frame": 0 }
Response: { "dna": "...", "protein": "MMMM*", "length": 5, ... }
```

#### Find Motif
```
POST /api/find-motif
Body: { "sequence": "ATGATGATGATG", "motif": "ATG" }
Response: { "motif": "ATG", "count": 4, "positions": [...] }
```

#### Find ORFs
```
POST /api/find-orfs
Body: { "sequence": "...", "min_length": 100 }
Response: { "count": 3, "orfs": [{...}, {...}] }
```

#### Compare Sequences
```
POST /api/compare
Body: { "sequence1": "ATCG", "sequence2": "ATCG", "method": "levenshtein" }
Response: { "distance": 0, "similarity": 100.0, ... }
```

---

## Frontend Features

### Tab-Based Navigation
- **📊 Analyze** - Sequence composition, complement, reverse complement
- **🔄 Translate** - DNA to protein with selectable reading frames
- **🔍 Motif** - Find patterns/restriction sites with quick buttons
- **🎯 ORFs** - Open reading frame detection with adjustable minimum length
- **⚖️ Compare** - Compare two sequences with multiple metrics

### Color-Coded Results
- 🟢 **Green** - Success/Valid
- 🔴 **Red** - Error
- 🟡 **Yellow** - Warning
- 🟣 **Blue** - Info
- 🔵 **Cyan** - Headers

### Responsive Design
- Mobile-friendly interface
- Works on desktop, tablet, phone
- Auto-adjusting grid layouts

---

## Troubleshooting

### Issue: Backend connection error in frontend
**Solution:** 
- Ensure backend is running on `http://localhost:5000`
- Check CORS is enabled in Flask (`Flask-CORS` is installed)
- Check firewall isn't blocking port 5000

### Issue: npm dependencies not installing
**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules and package-lock.json
rm -r node_modules package-lock.json

# Reinstall
npm install
```

### Issue: Port 5000 or 3000 already in use
**Solution:**
```bash
# Change Flask port (in app.py, change: app.run(port=5001))
# Or change Vite port (in vite.config.js, change: port: 3001)

# Or kill process on port (Windows):
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Issue: Python module not found error
**Solution:**
```bash
# Ensure you're in the correct directory
# And backend/app.py can find the parent dna_analyzer module
# The path is set in app.py: sys.path.insert(0, str(Path(__file__).parent.parent.parent))
```

---

## Development Commands

### Backend
```bash
# Run Flask development server
python app.py

# Run with different port
# Edit app.py: app.run(port=5001)
```

### Frontend
```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

---

## Production Deployment

### Build Frontend
```bash
cd web/frontend
npm run build
```

Creates optimized files in `dist/` folder.

### Deploy Backend
```bash
# Use production WSGI server (not Flask development server)
pip install gunicorn

# Run with gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### Cloud Deployment Options
- **Backend:** Heroku, AWS Lambda, Google Cloud, Azure
- **Frontend:** Netlify, Vercel, AWS S3 + CloudFront
- **Full Stack:** Docker containerization

---

## Performance Tips

### Backend
- Use production WSGI server (gunicorn, uWSGI)
- Enable caching for repeated queries
- Use database for large sequence storage

### Frontend
- Browser caching enabled
- Code splitting for large components
- Lazy loading for analysis results

### General
- Process large sequences in chunks
- Implement rate limiting
- Add monitoring and logging

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                  Browser (User)                          │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓ HTTP Requests
        ┌────────────────────────────┐
        │  React Frontend (Vite)     │
        │  - Port: 3000              │
        │  - Components: 5 tabs      │
        │  - Responsive UI           │
        └────────────────┬───────────┘
                         │
                         ↓ API Calls (JSON)
        ┌────────────────────────────┐
        │  Flask Backend API         │
        │  - Port: 5000              │
        │  - Endpoints: 8 routes     │
        │  - CORS enabled            │
        └────────────────┬───────────┘
                         │
                         ↓
        ┌────────────────────────────┐
        │  DNA Analyzer Core         │
        │  - Python module           │
        │  - All analysis functions  │
        │  - Genetic code table      │
        └────────────────────────────┘
```

---

## Environment Configuration

### Backend (.env)
```
FLASK_ENV=development
FLASK_DEBUG=True
FLASK_APP=app.py
```

For production:
```
FLASK_ENV=production
FLASK_DEBUG=False
```

### Frontend (vite.config.js)
Proxy configuration already set to forward `/api/*` requests to backend.

---

## Next Steps

1. Start backend: `python app.py`
2. Start frontend: `npm run dev`
3. Open `http://localhost:3000` in browser
4. Test all 5 analysis features
5. Read API documentation for custom integrations

Enjoy your DNA Sequence Analyzer! 🧬

