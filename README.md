# DNA Sequence Analyzer

A comprehensive command-line toolkit for DNA sequence analysis, featuring sequence validation, translation, motif finding, and sequence comparison.

## Features

- **Sequence Validation**: Verify DNA sequences contain only valid nucleotides (A, T, C, G)
- **Sequence Statistics**: Calculate GC/AT content and nucleotide composition
- **Strand Operations**: Generate complement and reverse complement strands
- **Protein Translation**: Translate DNA sequences to proteins using genetic code
- **Motif Finding**: Locate specific patterns within sequences
- **ORF Detection**: Find open reading frames and potential genes
- **Sequence Comparison**: Compare sequences using Hamming or Levenshtein distance

## Installation

```bash
# Install dependencies
pip install -r requirements.txt
```

## Usage

### Basic Commands

#### Validate a sequence
```bash
python main.py validate "ATCGATCGATCG"
python main.py validate sequence.fasta
```

#### Get sequence statistics
```bash
python main.py stats "ATCGATCGATCG" -n "MySequence"
```

#### Get complement and reverse complement
```bash
python main.py complement "ATCGATCGATCG"
python main.py reverse-complement "ATCGATCGATCG"
```

#### Translate to protein
```bash
python main.py translate "ATGATGATGATG" --frame 0
```

#### Find motifs/patterns
```bash
python main.py find-motif "ATCGATCGATCGATCG" --motif "ATG"
```

#### Find open reading frames
```bash
python main.py find-orfs "ATGATGATGTAGATGATGAA" --min-length 50
```

#### Compare sequences
```bash
python main.py compare "ATCGATCG" "ATCGATCG" --method levenshtein
python main.py compare seq1.fasta seq2.fasta --method hamming
```

## Examples

### Example 1: Analyze a sequence
```bash
python main.py stats "GCTAGCTAGCTAGCTA"
```

Output:
```
Sequence Statistics
Name: N/A
----------------------------------------
┌────────────┬─────────────────┐
│ Metric     │ Value           │
├────────────┼─────────────────┤
│ Length     │ 16 bp           │
│ GC Content │ 50.00%          │
│ AT Content │ 50.00%          │
│ A Count    │ 4               │
│ T Count    │ 4               │
│ C Count    │ 4               │
│ G Count    │ 4               │
└────────────┴─────────────────┘
```

### Example 2: Translate a gene
```bash
python main.py translate "ATGATGATGTAGATGATGAA"
```

This translates the DNA sequence to amino acids using the standard genetic code.

### Example 3: Find a restriction site
```bash
python main.py find-motif "ATCGATCGGATCGATCG" --motif "GATC"
```

Finds all occurrences of the GATC restriction site.

## File Input

Commands support reading sequences from FASTA files:

```bash
python main.py stats sequence.fasta
python main.py translate gene.fasta --frame 0
python main.py compare seq1.fasta seq2.fasta
```

## API Usage

You can also use the analyzer programmatically:

```python
from dna_analyzer import DNASequence

# Create a sequence
dna = DNASequence("ATCGATCGATCG", name="Example")

# Get statistics
stats = dna.get_stats()
print(f"GC Content: {stats['gc_content']:.2f}%")

# Get complement
complement = dna.get_complement()

# Translate to protein
protein = dna.translate_to_protein()

# Find motifs
positions = dna.find_motif("ATG")
```

## Requirements

- Python 3.7+
- click (CLI framework)
- colorama (colored terminal output)
- tabulate (table formatting)

## Project Structure

```
DNA/
├── dna_analyzer/
│   ├── __init__.py         # Package initialization
│   ├── core.py             # Core analysis functions
│   └── cli.py              # Command-line interface
├── main.py                 # Entry point
├── requirements.txt        # Python dependencies
└── README.md              # This file
```

## Genetic Code Reference

The analyzer uses the standard genetic code table (NCBI standard code 1) for protein translation:
- 64 codons specify 20 amino acids
- 3 stop codons: TAA, TAG, TGA
- 1 start codon: ATG (codes for methionine)

## Limitations

- Handles linear DNA sequences only (not circular plasmids)
- Translation uses standard genetic code (no variant codes)
- Pattern matching is exact (no IUPAC ambiguity codes yet)

## Future Enhancements

- [ ] Support for IUPAC ambiguity codes (N, R, Y, etc.)
- [ ] Multiple sequence alignment (MSA)
- [ ] GFF/GTF annotation parsing
- [ ] Codon usage analysis
- [ ] Secondary structure prediction
- [ ] GraphQL API interface
