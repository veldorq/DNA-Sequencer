# DNA Sequence Analyzer

A Python-based bioinformatics toolkit for DNA sequence validation, analysis, translation, motif detection, ORF prediction, and sequence comparison — with both a **CLI** and a **React + Flask web application**.

## Features

- **Sequence Validation** — Verify DNA sequences contain only A, T, C, G
- **Sequence Statistics** — GC/AT content and nucleotide composition
- **Strand Operations** — Complement and reverse complement
- **Protein Translation** — DNA to protein using the standard genetic code
- **Motif Finding** — Locate patterns and restriction sites
- **ORF Detection** — Find open reading frames
- **Sequence Comparison** — Hamming or Levenshtein distance
- **Web Dashboard** — Interactive Plotly charts, sequence viewer, and export (PNG, CSV, PDF)

## Installation

### CLI

```bash
pip install -r requirements.txt
```

### Web Application

```bash
# Backend
cd web/backend
pip install -r requirements.txt
python app.py

# Frontend (separate terminal)
cd web/frontend
npm install
npm run dev
```

Open http://localhost:3000 (API runs on port 5000).

## CLI Usage

```bash
python main.py validate "ATCGATCGATCG"
python main.py stats "ATCGATCGATCG" -n "MySequence"
python main.py complement "ATCGATCGATCG"
python main.py reverse-complement "ATCGATCGATCG"
python main.py translate "ATGATGATGATG" --frame 0
python main.py find-motif "ATCGATCGATCGATCG" --motif "ATG"
python main.py find-orfs "ATGATGATGTAGATGATGAA" --min-length 50
python main.py compare "ATCGATCG" "ATCGATCC" --method levenshtein
```

FASTA file input is supported for all commands.

## Programmatic API

```python
from dna_analyzer import DNASequence

dna = DNASequence("ATCGATCGATCG", name="Example")
stats = dna.get_stats()
protein = dna.translate_to_protein()
positions = dna.find_motif("ATG")
```

## Project Structure

```
DNA/
├── dna_analyzer/          # Core analysis engine
├── main.py                # CLI entry point
├── web/
│   ├── backend/           # Flask REST API
│   └── frontend/          # React + Vite UI
├── requirements.txt
└── README.md
```

## Requirements

- Python 3.7+
- Node.js 16+ (web frontend)

See `COMMAND_REFERENCE.md`, `WEB_SETUP.md`, and `QUICKSTART_WEB.md` for detailed documentation.
