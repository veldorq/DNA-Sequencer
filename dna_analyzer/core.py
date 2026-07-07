"""Core DNA sequence analysis functions."""

import re
from typing import Dict, List, Tuple, Optional


# Genetic code translation table (RNA to Amino Acid)
GENETIC_CODE = {
    'AUA': 'I', 'AUC': 'I', 'AUU': 'I', 'AUG': 'M',
    'ACA': 'T', 'ACC': 'T', 'ACG': 'T', 'ACU': 'T',
    'AAC': 'N', 'AAU': 'N', 'AAA': 'K', 'AAG': 'K',
    'AGC': 'S', 'AGU': 'S', 'AGA': 'R', 'AGG': 'R',
    'CUA': 'L', 'CUC': 'L', 'CUG': 'L', 'CUU': 'L',
    'CCA': 'P', 'CCC': 'P', 'CCG': 'P', 'CCU': 'P',
    'CAC': 'H', 'CAU': 'H', 'CAA': 'Q', 'CAG': 'Q',
    'CGA': 'R', 'CGC': 'R', 'CGG': 'R', 'CGU': 'R',
    'GUA': 'V', 'GUC': 'V', 'GUG': 'V', 'GUU': 'V',
    'GCA': 'A', 'GCC': 'A', 'GCG': 'A', 'GCU': 'A',
    'GAC': 'D', 'GAU': 'D', 'GAA': 'E', 'GAG': 'E',
    'GGA': 'G', 'GGC': 'G', 'GGG': 'G', 'GGU': 'G',
    'UCA': 'S', 'UCC': 'S', 'UCG': 'S', 'UCU': 'S',
    'UUC': 'F', 'UUU': 'F', 'UUA': 'L', 'UUG': 'L',
    'UAC': 'Y', 'UAU': 'Y', 'UAA': '*', 'UAG': '*',
    'UGC': 'C', 'UGU': 'C', 'UGA': '*', 'UGG': 'W',
}


class DNASequence:
    """Represents and analyzes a DNA sequence."""
    
    def __init__(self, sequence: str, name: str = ""):
        """Initialize a DNA sequence.
        
        Args:
            sequence: DNA sequence string (ATCG)
            name: Optional name/identifier for the sequence
        """
        self.original_sequence = sequence.upper()
        self.sequence = self.original_sequence.replace(" ", "").replace("\n", "")
        self.name = name
        
        if not validate_sequence(self.sequence):
            raise ValueError(f"Invalid DNA sequence. Must contain only A, T, C, G characters.")
    
    def __len__(self):
        return len(self.sequence)
    
    def __str__(self):
        return f"{self.name or 'DNA Sequence'} ({len(self)} bp)"
    
    def get_stats(self) -> Dict:
        """Get comprehensive statistics about the sequence."""
        return {
            'length': len(self),
            'gc_content': get_gc_content(self.sequence),
            'at_content': 100 - get_gc_content(self.sequence),
            'a_count': self.sequence.count('A'),
            't_count': self.sequence.count('T'),
            'c_count': self.sequence.count('C'),
            'g_count': self.sequence.count('G'),
        }
    
    def get_complement(self) -> str:
        """Get the complement strand."""
        return get_complement(self.sequence)
    
    def get_reverse_complement(self) -> str:
        """Get the reverse complement strand."""
        return get_reverse_complement(self.sequence)
    
    def translate_to_protein(self, reading_frame: int = 0) -> str:
        """Translate DNA to protein sequence.
        
        Args:
            reading_frame: Reading frame (0, 1, or 2)
        
        Returns:
            Protein sequence
        """
        return translate_to_protein(self.sequence, reading_frame)
    
    def find_motif(self, motif: str) -> List[int]:
        """Find all occurrences of a motif in the sequence.
        
        Args:
            motif: Pattern to search for
        
        Returns:
            List of starting positions (0-indexed)
        """
        positions = []
        motif = motif.upper()
        for i in range(len(self.sequence) - len(motif) + 1):
            if self.sequence[i:i+len(motif)] == motif:
                positions.append(i)
        return positions
    
    def find_open_reading_frames(self, min_length: int = 100) -> List[Tuple[int, int]]:
        """Find open reading frames (ORFs) in the sequence.
        
        Args:
            min_length: Minimum length of ORF in base pairs
        
        Returns:
            List of (start, end) positions
        """
        orfs = []
        start_codon = 'ATG'
        stop_codons = {'TAA', 'TAG', 'TGA'}
        
        for frame in range(3):
            i = frame
            while i < len(self.sequence) - 2:
                if self.sequence[i:i+3] == start_codon:
                    for j in range(i + 3, len(self.sequence) - 2, 3):
                        if self.sequence[j:j+3] in stop_codons:
                            if j - i >= min_length:
                                orfs.append((i, j + 3))
                            break
                i += 3
        
        return sorted(orfs)


def validate_sequence(sequence: str) -> bool:
    """Validate if sequence contains only valid DNA characters (ATCG).
    
    Args:
        sequence: DNA sequence string
    
    Returns:
        True if valid, False otherwise
    """
    sequence = sequence.upper().replace(" ", "").replace("\n", "")
    return bool(re.match(r'^[ATCG]*$', sequence)) and len(sequence) > 0


def get_gc_content(sequence: str) -> float:
    """Calculate GC content (percentage of G and C bases).
    
    Args:
        sequence: DNA sequence string
    
    Returns:
        GC content as percentage (0-100)
    """
    if not sequence:
        return 0.0
    sequence = sequence.upper()
    gc_count = sequence.count('G') + sequence.count('C')
    return (gc_count / len(sequence)) * 100


def get_complement(sequence: str) -> str:
    """Get the complement strand (A↔T, C↔G).
    
    Args:
        sequence: DNA sequence string
    
    Returns:
        Complement sequence
    """
    complement_map = {'A': 'T', 'T': 'A', 'C': 'G', 'G': 'C'}
    return ''.join(complement_map.get(base, base) for base in sequence.upper())


def get_reverse_complement(sequence: str) -> str:
    """Get the reverse complement (reverse + complement).
    
    Args:
        sequence: DNA sequence string
    
    Returns:
        Reverse complement sequence
    """
    return get_complement(sequence)[::-1]


def translate_to_protein(sequence: str, reading_frame: int = 0) -> str:
    """Translate DNA sequence to protein.
    
    Args:
        sequence: DNA sequence string
        reading_frame: Reading frame (0, 1, or 2)
    
    Returns:
        Protein sequence (1-letter amino acid codes)
    """
    if not 0 <= reading_frame <= 2:
        raise ValueError("Reading frame must be 0, 1, or 2")
    
    # Convert DNA to RNA (T → U)
    rna = sequence.upper().replace('T', 'U')[reading_frame:]
    
    # Translate codons to amino acids
    protein = ""
    for i in range(0, len(rna) - 2, 3):
        codon = rna[i:i+3]
        if len(codon) == 3:
            amino_acid = GENETIC_CODE.get(codon, 'X')  # X for unknown
            protein += amino_acid
            if amino_acid == '*':  # Stop codon
                break
    
    return protein


def hamming_distance(seq1: str, seq2: str) -> int:
    """Calculate Hamming distance between two sequences.
    
    Args:
        seq1: First sequence
        seq2: Second sequence
    
    Returns:
        Number of differing positions (sequences must be same length)
    """
    if len(seq1) != len(seq2):
        raise ValueError("Sequences must be the same length")
    
    return sum(1 for a, b in zip(seq1.upper(), seq2.upper()) if a != b)


def levenshtein_distance(seq1: str, seq2: str) -> int:
    """Calculate Levenshtein distance (edit distance) between sequences.
    
    Args:
        seq1: First sequence
        seq2: Second sequence
    
    Returns:
        Minimum number of edits (insertions, deletions, substitutions)
    """
    seq1, seq2 = seq1.upper(), seq2.upper()
    m, n = len(seq1), len(seq2)
    
    # Create DP table
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if seq1[i-1] == seq2[j-1]:
                dp[i][j] = dp[i-1][j-1]
            else:
                dp[i][j] = 1 + min(dp[i-1][j],    # deletion
                                   dp[i][j-1],    # insertion
                                   dp[i-1][j-1])  # substitution
    
    return dp[m][n]
