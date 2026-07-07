# DNA Sequence Analyzer - Complete Command Reference

## Table of Contents
1. [Getting Started](#getting-started)
2. [Input Methods](#input-methods)
3. [Command Syntax](#command-syntax)
4. [Analysis Types](#analysis-types)
5. [Examples](#examples)
6. [Output Reference](#output-reference)

---

## Getting Started

### Display Help
```bash
python main.py --help
python main.py <command> --help
```

### Display Version
```bash
python main.py --version
```

---

## Input Methods

All commands accept input in three ways:

### 1. Direct DNA Sequence (as string)
```bash
python main.py stats "ATCGATCGATCG"
```

### 2. FASTA File
```bash
python main.py stats sequence.fasta
python main.py stats genes.fa
```

FASTA format:
```
>sequence_name
ATCGATCGATCGATCGATCG
ATCGATCGATCGATCGATCG
```

### 3. With Optional Sequence Name
```bash
python main.py stats "ATCGATCGATCG" --name "MyGene"
python main.py stats "ATCGATCGATCG" -n "MyGene"
```

---

## Command Syntax

### 1. VALIDATE - Check if sequence is valid DNA

**Purpose:** Verify that a sequence contains only valid DNA nucleotides (A, T, C, G)

**Syntax:**
```bash
python main.py validate <SEQUENCE> [--name NAME]
```

**Options:**
- `<SEQUENCE>` (required): DNA sequence or path to FASTA file
- `--name, -n` (optional): Name/identifier for the sequence

**Returns:**
- ✓ Valid DNA sequence + Length in bp
- ✗ Invalid DNA sequence + Error message

**Examples:**
```bash
# Valid sequence
python main.py validate "ATCGATCGATCG"
python main.py validate sequence.fasta

# With name
python main.py validate "ATCGATCGATCG" -n "Lambda Gene"
```

---

### 2. STATS - Get sequence statistics

**Purpose:** Calculate nucleotide composition and content analysis

**Syntax:**
```bash
python main.py stats <SEQUENCE> [--name NAME]
```

**Options:**
- `<SEQUENCE>` (required): DNA sequence or path to FASTA file
- `--name, -n` (optional): Name/identifier for the sequence

**Returns:**
- Total sequence length (bp)
- GC Content (%)
- AT Content (%)
- Individual counts: A, T, C, G

**Examples:**
```bash
python main.py stats "GCTAGCTAGCTAGCTA"
python main.py stats myseq.fasta -n "Sample1"
```

**What it does:**
- Counts each nucleotide
- Calculates GC% = (G + C) / Total × 100
- Calculates AT% = (A + T) / Total × 100
- Useful for predicting DNA melting temperature (Tm)
- High GC content = thermally stable, High AT = less stable

---

### 3. COMPLEMENT - Get complement strand

**Purpose:** Generate the complementary DNA strand

**Syntax:**
```bash
python main.py complement <SEQUENCE> [--name NAME]
```

**Options:**
- `<SEQUENCE>` (required): DNA sequence or path to FASTA file
- `--name, -n` (optional): Name/identifier for the sequence

**Returns:**
- Original strand (5' → 3')
- Complement strand (3' → 5')

**Examples:**
```bash
python main.py complement "ATCGATCG"
python main.py complement gene.fasta -n "Gene_A"
```

**What it does:**
- Applies base pairing rules: A↔T, C↔G
- Maintains 5'→3' directionality in output
- Original: 5'-ATCGATCG-3'
- Complement: 3'-TAGCTAGC-5' (shown as 5'→3' display)

---

### 4. REVERSE-COMPLEMENT - Get reverse complement strand

**Purpose:** Generate the reverse complement (opposite strand, reverse direction)

**Syntax:**
```bash
python main.py reverse-complement <SEQUENCE> [--name NAME]
```

**Options:**
- `<SEQUENCE>` (required): DNA sequence or path to FASTA file
- `--name, -n` (optional): Name/identifier for the sequence

**Returns:**
- Original strand (5' → 3')
- Reverse complement strand (5' → 3')

**Examples:**
```bash
python main.py reverse-complement "ATCGATCG"
python main.py reverse-complement dna.fasta
```

**What it does:**
- Complements the sequence: A↔T, C↔G
- Reverses the result
- Represents the coding strand of the opposite DNA helix
- Original: 5'-ATCGATCG-3'
- Reverse Complement: 5'-CGATCGAT-3'

---

### 5. TRANSLATE - Convert DNA to protein sequence

**Purpose:** Translate DNA to amino acid sequence using the genetic code

**Syntax:**
```bash
python main.py translate <SEQUENCE> [--frame FRAME] [--name NAME]
```

**Options:**
- `<SEQUENCE>` (required): DNA sequence or path to FASTA file
- `--frame, -f` (optional): Reading frame (0, 1, or 2) - default: 0
- `--name, -n` (optional): Name/identifier for the sequence

**Returns:**
- Reading frame used
- Original DNA sequence
- Protein sequence (1-letter amino acid codes)
- Length in amino acids

**Examples:**
```bash
# Reading frame 0 (default)
python main.py translate "ATGATGATGATGTAA"

# Different reading frames
python main.py translate "ATGATGATGATGTAA" --frame 1
python main.py translate "ATGATGATGATGTAA" -f 2

# From FASTA file
python main.py translate gene.fasta -n "MyGene"
```

**What it does:**
- Converts DNA to RNA (T → U)
- Reads codons (3 base triplets) in specified reading frame
- Translates each codon to amino acid using standard genetic code
- Stops at stop codon (*) or end of sequence
- Frame 0: starts at position 0
- Frame 1: starts at position 1
- Frame 2: starts at position 2

**Codon Example:**
- ATG (DNA) → AUG (RNA) → M (Methionine)
- TAA, TAG, TGA (DNA) → Stop codons

**Amino Acid Codes:**
```
A=Alanine, C=Cysteine, D=Aspartic acid, E=Glutamic acid, F=Phenylalanine,
G=Glycine, H=Histidine, I=Isoleucine, K=Lysine, L=Leucine, M=Methionine,
N=Asparagine, P=Proline, Q=Glutamine, R=Arginine, S=Serine, T=Threonine,
V=Valine, W=Tryptophan, Y=Tyrosine, *=Stop
```

---

### 6. FIND-MOTIF - Search for DNA patterns

**Purpose:** Find all occurrences of a DNA motif/pattern (e.g., restriction sites)

**Syntax:**
```bash
python main.py find-motif <SEQUENCE> --motif MOTIF [--name NAME]
python main.py find-motif <SEQUENCE> -m MOTIF [--name NAME]
```

**Options:**
- `<SEQUENCE>` (required): DNA sequence or path to FASTA file
- `--motif, -m` (required): Pattern to search for
- `--name, -n` (optional): Name/identifier for the sequence

**Returns:**
- Motif pattern searched for
- Number of occurrences found
- List of positions (0-indexed) with surrounding context

**Examples:**
```bash
# Find start codon
python main.py find-motif "ATGATGATGATG" --motif "ATG"

# Find restriction site
python main.py find-motif "ATCGATCGATCG" -m "GATC"

# Search in file
python main.py find-motif gene.fasta --motif "TATA"
```

**Common Motifs:**
- **ATG** - Start codon
- **TAA, TAG, TGA** - Stop codons
- **GAATTC** - EcoRI restriction site
- **GATC** - BamHI restriction site
- **TATA** - TATA box (promoter)
- **GGCC** - HaeIII restriction site

**What it does:**
- Performs exact string matching (case-insensitive)
- Returns 0-indexed positions
- Shows 10 bp context before and after each match
- Displays first 20 matches (more info shown if >20 found)

---

### 7. FIND-ORFS - Find open reading frames

**Purpose:** Identify potential genes by finding open reading frames (ORFs)

**Syntax:**
```bash
python main.py find-orfs <SEQUENCE> [--min-length LENGTH] [--name NAME]
python main.py find-orfs <SEQUENCE> [-l LENGTH] [--name NAME]
```

**Options:**
- `<SEQUENCE>` (required): DNA sequence or path to FASTA file
- `--min-length, -l` (optional): Minimum ORF length in bp - default: 100
- `--name, -n` (optional): Name/identifier for the sequence

**Returns:**
- Minimum ORF length used
- Number of ORFs found
- Table with:
  - ORF number
  - Start position
  - End position
  - Length (bp)
  - First 10 amino acids of protein

**Examples:**
```bash
# Default minimum length (100 bp)
python main.py find-orfs "ATGATGATGTAGATGATGAA"

# Custom minimum length
python main.py find-orfs gene.fasta --min-length 50
python main.py find-orfs dna.fasta -l 200

# With naming
python main.py find-orfs sequence.fasta -n "Chromosome1" -l 300
```

**What it does:**
- Searches all 3 reading frames for ORFs
- ORF starts with ATG (start codon)
- ORF ends with TAA, TAG, or TGA (stop codons)
- Filters by minimum length (default 100 bp)
- Returns positions and predicted protein sequences
- Useful for gene prediction and annotation

**Example Output:**
```
ORF #1: Start=0, End=300, Length=300 bp
ORF #2: Start=150, End=450, Length=300 bp
ORF #3: Start=500, End=800, Length=300 bp
```

---

### 8. COMPARE - Compare two DNA sequences

**Purpose:** Calculate similarity between two DNA sequences

**Syntax:**
```bash
python main.py compare <SEQ1> <SEQ2> [--method METHOD]
python main.py compare <SEQ1> <SEQ2> [-m METHOD]
```

**Options:**
- `<SEQ1>` (required): First DNA sequence or path to FASTA file
- `<SEQ2>` (required): Second DNA sequence or path to FASTA file
- `--method, -m` (optional): Distance metric (hamming or levenshtein) - default: levenshtein

**Returns:**
- Sequence 1 length (bp)
- Sequence 2 length (bp)
- Distance metric used
- Distance value (number of differences)
- Similarity percentage

**Examples:**
```bash
# Direct sequences
python main.py compare "ATCGATCG" "ATCGATCG"
python main.py compare "ATCGATCG" "ATCGATCA"

# From files
python main.py compare seq1.fasta seq2.fasta

# Specific method
python main.py compare "ATCGATCG" "ATCGATCA" --method hamming
python main.py compare seq1.fasta seq2.fasta -m levenshtein

# Mixed input
python main.py compare "ATCGATCG" sequence.fasta
```

**Comparison Methods:**

#### Hamming Distance
- **Requirement:** Sequences must be same length
- **Calculation:** Counts positions where bases differ
- **Example:**
  - Seq 1: ATCGATCG
  - Seq 2: ATCGAGCG
  - Diff: -----X--
  - Distance: 1
  - Similarity: 87.5%

#### Levenshtein Distance (default)
- **Requirement:** Works with any length
- **Calculation:** Minimum edits (insertions, deletions, substitutions)
- **Best for:** Sequences with indels (insertions/deletions)
- **Example:**
  - Seq 1: ATCGATCG (8 bp)
  - Seq 2: ATCGAA (6 bp)
  - Distance: 2
  - Similarity: 75%

**Automatic Method Selection:**
- If using Hamming with different-length sequences → automatically switches to Levenshtein

---

## Analysis Types

### Sequence Composition Analysis
- **Commands:** `stats`, `validate`
- **Use Case:** Understand base distribution, GC content
- **Applications:** Predicting Tm, identifying species, detecting bias

### Structural Analysis
- **Commands:** `complement`, `reverse-complement`
- **Use Case:** Understand DNA double helix structure
- **Applications:** Finding reverse complement for opposite strand, primer design

### Functional Analysis
- **Commands:** `translate`, `find-orfs`
- **Use Case:** Predict protein function from DNA
- **Applications:** Gene prediction, ORF annotation, protein design

### Pattern Recognition
- **Commands:** `find-motif`
- **Use Case:** Find regulatory elements, restriction sites
- **Applications:** Finding promoters, restriction mapping, motif discovery

### Comparative Analysis
- **Commands:** `compare`
- **Use Case:** Compare sequences for similarity
- **Applications:** Ortholog detection, mutation analysis, phylogenetics

---

## Examples

### Example 1: Analyze a Gene
```bash
python main.py stats "GCTAGCTAGCTAGCTAGCTAGCTA" -n "GeneA"
python main.py translate "GCTAGCTAGCTAGCTAGCTAGCTA" -f 0
python main.py find-motif "GCTAGCTAGCTAGCTAGCTAGCTA" -m "ATG"
```

### Example 2: Find Genes in a Sequence
```bash
python main.py find-orfs mygenome.fasta -l 300 -n "Chromosome1"
```

### Example 3: Compare Sequences for Mutations
```bash
python main.py compare "ATCGATCGATCGATCG" "ATCGATCGAGCGATCG" -m hamming
```

### Example 4: Design Primers (Reverse Complement)
```bash
python main.py reverse-complement "ATCGATCGATCGATCG"
```

### Example 5: Verify Sequence Quality
```bash
python main.py validate "ATCGATCGATCGATCG"
```

### Example 6: Multiple Analyses on Same Sequence
```bash
# Save sequence to variable and run multiple analyses
python main.py stats sequence.fasta -n "Sample"
python main.py translate sequence.fasta -f 0
python main.py complement sequence.fasta
python main.py find-motif sequence.fasta -m "TATA"
```

---

## Output Reference

### Color Coding
- 🟢 **Green (✓):** Success/Valid sequences
- 🔴 **Red (✗):** Error/Invalid sequences
- 🟡 **Yellow (⚠):** Warnings/Info
- 🔵 **Cyan:** Section headers/Labels

### Table Format
All statistics displayed in formatted tables with:
- Metric names
- Values
- Units (bp for base pairs, % for percentages)

### Position Indexing
- **0-indexed:** First position = 0
  - Position 0 = First nucleotide
  - Position 1 = Second nucleotide
  - etc.

### Sequence Directionality
- **5' → 3':** Standard notation (left to right)
- **3' → 5':** Complement strand (reverse orientation)

---

## Tips & Tricks

### Performance
- Large sequences (>100 MB) may take time
- Use appropriate minimum ORF length to reduce results
- Limit motif search to common sites

### File Input
- Supports FASTA format with any extension (.fasta, .fa, .seq)
- Automatically skips header lines starting with '>'
- Handles multi-line sequences (spaces/newlines removed)

### Accuracy
- Uses standard genetic code (NCBI code 1)
- All calculations use standard bioinformatics formulas
- No ambiguity codes (N, R, Y, etc.) supported yet

### Combining Commands
- Pipe sequences or save output and reuse
- Use `--name` flag to track sequences through analysis

---

## Genetic Code Reference

### Start Codons
- **ATG** → M (Methionine) - only start codon

### Stop Codons
- **TAA, TAG, TGA** → * (Stop)

### All 64 Codons
```
TTT → F | TTC → F | TTA → L | TTG → L
TCT → S | TCC → S | TCA → S | TCG → S
TAT → Y | TAC → Y | TAA → * | TAG → *
TGT → C | TGC → C | TGA → * | TGG → W

CTT → L | CTC → L | CTA → L | CTG → L
CCT → P | CCC → P | CCA → P | CCG → P
CAT → H | CAC → H | CAA → Q | CAG → Q
CGT → R | CGC → R | CGA → R | CGG → R

ATT → I | ATC → I | ATA → I | ATG → M
ACT → T | ACC → T | ACA → T | ACG → T
AAT → N | AAC → N | AAA → K | AAG → K
AGT → S | AGC → S | AGA → R | AGG → R

GTT → V | GTC → V | GTA → V | GTG → V
GCT → A | GCC → A | GCA → A | GCG → A
GAT → D | GAC → D | GAA → E | GAG → E
GGT → G | GGC → G | GGA → G | GGG → G
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Invalid DNA sequence" | Check sequence contains only A, T, C, G |
| File not found | Use full path or ensure file is in correct directory |
| No results for motif | Check motif spelling/case, sequence may not contain it |
| No ORFs found | Increase --min-length, sequence may be too short |
| Hamming distance error | Sequences must be same length for Hamming (tries Levenshtein) |

