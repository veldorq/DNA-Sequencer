"""Command-line interface for DNA Sequence Analyzer."""

import click
from pathlib import Path
from colorama import init, Fore, Style
from tabulate import tabulate

from .core import (
    DNASequence, validate_sequence, get_gc_content, 
    hamming_distance, levenshtein_distance
)

init(autoreset=True)


def _parse_fasta(content: str) -> str:
    """Parse FASTA format file and extract sequence."""
    lines = []
    for line in content.strip().split('\n'):
        if line.startswith('>'):
            continue  # Skip header
        lines.append(line.strip())
    return ''.join(lines)


@click.group()
@click.version_option(version="1.0.0")
def cli():
    """DNA Sequence Analyzer - Comprehensive DNA analysis toolkit."""
    pass


@cli.command()
@click.argument('sequence', type=str)
@click.option('--name', '-n', help='Name/identifier for the sequence')
def validate(sequence, name):
    """Validate a DNA sequence."""
    # Handle file input
    seq = sequence
    if Path(sequence).exists():
        with open(sequence) as f:
            seq = _parse_fasta(f.read())
    
    if validate_sequence(seq):
        click.echo(f"{Fore.GREEN}✓ Valid DNA sequence{Style.RESET_ALL}")
        click.echo(f"  Length: {len(seq.replace(' ', '').replace(chr(10), ''))} bp")
    else:
        click.echo(f"{Fore.RED}✗ Invalid DNA sequence{Style.RESET_ALL}")
        click.echo("  Must contain only A, T, C, G characters")


@cli.command()
@click.argument('sequence', type=str)
@click.option('--name', '-n', help='Name/identifier for the sequence')
def stats(sequence, name):
    """Show sequence statistics (GC content, nucleotide counts, etc.)."""
    seq = sequence
    if Path(sequence).exists():
        with open(sequence) as f:
            seq = _parse_fasta(f.read())
    
    dna = DNASequence(seq, name)
    stats_data = dna.get_stats()
    
    click.echo(f"\n{Fore.CYAN}Sequence Statistics{Style.RESET_ALL}")
    click.echo(f"Name: {dna.name or 'N/A'}")
    click.echo("-" * 40)
    
    table_data = [
        ["Length", f"{stats_data['length']} bp"],
        ["GC Content", f"{stats_data['gc_content']:.2f}%"],
        ["AT Content", f"{stats_data['at_content']:.2f}%"],
        ["A Count", stats_data['a_count']],
        ["T Count", stats_data['t_count']],
        ["C Count", stats_data['c_count']],
        ["G Count", stats_data['g_count']],
    ]
    
    click.echo(tabulate(table_data, headers=["Metric", "Value"], tablefmt="grid"))


@cli.command()
@click.argument('sequence', type=str)
@click.option('--name', '-n', help='Name/identifier for the sequence')
def complement(sequence, name):
    """Get the complement strand."""
    seq = sequence
    if Path(sequence).exists():
        with open(sequence) as f:
            seq = _parse_fasta(f.read())
    
    dna = DNASequence(seq, name)
    comp = dna.get_complement()
    
    click.echo(f"\n{Fore.CYAN}Complement Strand{Style.RESET_ALL}")
    click.echo(f"Original (5' → 3'):    {dna.sequence}")
    click.echo(f"Complement (3' → 5'): {comp}")


@cli.command()
@click.argument('sequence', type=str)
@click.option('--name', '-n', help='Name/identifier for the sequence')
def reverse_complement(sequence, name):
    """Get the reverse complement strand."""
    seq = sequence
    if Path(sequence).exists():
        with open(sequence) as f:
            seq = _parse_fasta(f.read())
    
    dna = DNASequence(seq, name)
    rev_comp = dna.get_reverse_complement()
    
    click.echo(f"\n{Fore.CYAN}Reverse Complement{Style.RESET_ALL}")
    click.echo(f"Original (5' → 3'):           {dna.sequence}")
    click.echo(f"Reverse Complement (5' → 3'): {rev_comp}")


@cli.command()
@click.argument('sequence', type=str)
@click.option('--frame', '-f', type=click.Choice(['0', '1', '2']), default='0',
              help='Reading frame (0, 1, or 2)')
@click.option('--name', '-n', help='Name/identifier for the sequence')
def translate(sequence, frame, name):
    """Translate DNA sequence to protein."""
    seq = sequence
    if Path(sequence).exists():
        with open(sequence) as f:
            seq = _parse_fasta(f.read())
    
    dna = DNASequence(seq, name)
    protein = dna.translate_to_protein(int(frame))
    
    click.echo(f"\n{Fore.CYAN}Protein Translation{Style.RESET_ALL}")
    click.echo(f"Reading Frame: {frame}")
    click.echo(f"DNA (5' → 3'): {dna.sequence[:60]}{'...' if len(dna.sequence) > 60 else ''}")
    click.echo(f"Protein:       {protein}")
    click.echo(f"Length:        {len(protein)} amino acids")


@cli.command()
@click.argument('sequence', type=str)
@click.option('--motif', '-m', required=True, help='Motif/pattern to search for')
@click.option('--name', '-n', help='Name/identifier for the sequence')
def find_motif(sequence, motif, name):
    """Find motif/pattern occurrences in sequence."""
    seq = sequence
    if Path(sequence).exists():
        with open(sequence) as f:
            seq = _parse_fasta(f.read())
    
    dna = DNASequence(seq, name)
    positions = dna.find_motif(motif)
    
    click.echo(f"\n{Fore.CYAN}Motif Search{Style.RESET_ALL}")
    click.echo(f"Motif: {motif}")
    click.echo(f"Occurrences found: {len(positions)}")
    
    if positions:
        click.echo(f"\nPositions (0-indexed):")
        for pos in positions[:20]:  # Show first 20
            end_pos = pos + len(motif)
            click.echo(f"  Position {pos}: {dna.sequence[max(0, pos-10):end_pos+10]}")
        
        if len(positions) > 20:
            click.echo(f"  ... and {len(positions) - 20} more occurrences")


@cli.command()
@click.argument('sequence', type=str)
@click.option('--min-length', '-l', type=int, default=100,
              help='Minimum ORF length in base pairs')
@click.option('--name', '-n', help='Name/identifier for the sequence')
def find_orfs(sequence, min_length, name):
    """Find open reading frames (ORFs)."""
    seq = sequence
    if Path(sequence).exists():
        with open(sequence) as f:
            seq = _parse_fasta(f.read())
    
    dna = DNASequence(seq, name)
    orfs = dna.find_open_reading_frames(min_length)
    
    click.echo(f"\n{Fore.CYAN}Open Reading Frames{Style.RESET_ALL}")
    click.echo(f"Minimum length: {min_length} bp")
    click.echo(f"ORFs found: {len(orfs)}")
    
    if orfs:
        table_data = []
        for i, (start, end) in enumerate(orfs[:20], 1):
            length = end - start
            orf_seq = dna.sequence[start:end]
            protein = dna.translate_to_protein(start % 3)[:10]  # First 10 aa
            table_data.append([i, start, end, length, protein + "..."])
        
        click.echo(tabulate(table_data, 
                           headers=["#", "Start", "End", "Length (bp)", "Protein (first 10 aa)"],
                           tablefmt="grid"))
        
        if len(orfs) > 20:
            click.echo(f"\n... and {len(orfs) - 20} more ORFs")


@cli.command()
@click.argument('sequence1', type=str)
@click.argument('sequence2', type=str)
@click.option('--method', '-m', type=click.Choice(['hamming', 'levenshtein']), 
              default='levenshtein', help='Distance calculation method')
def compare(sequence1, sequence2, method):
    """Compare two DNA sequences."""
    seq1 = sequence1
    seq2 = sequence2
    
    if Path(sequence1).exists():
        with open(sequence1) as f:
            seq1 = _parse_fasta(f.read())
    if Path(sequence2).exists():
        with open(sequence2) as f:
            seq2 = _parse_fasta(f.read())
    
    seq1 = seq1.upper().replace(" ", "").replace("\n", "")
    seq2 = seq2.upper().replace(" ", "").replace("\n", "")
    
    click.echo(f"\n{Fore.CYAN}Sequence Comparison{Style.RESET_ALL}")
    click.echo(f"Sequence 1 length: {len(seq1)} bp")
    click.echo(f"Sequence 2 length: {len(seq2)} bp")
    
    try:
        if method == 'hamming':
            if len(seq1) != len(seq2):
                click.echo(f"{Fore.YELLOW}⚠ Sequences have different lengths. Using Levenshtein distance instead.{Style.RESET_ALL}")
                distance = levenshtein_distance(seq1, seq2)
                method = 'levenshtein'
            else:
                distance = hamming_distance(seq1, seq2)
                similarity = ((len(seq1) - distance) / len(seq1)) * 100
        else:
            distance = levenshtein_distance(seq1, seq2)
            max_len = max(len(seq1), len(seq2))
            similarity = ((max_len - distance) / max_len) * 100
        
        click.echo(f"\nMethod: {method.capitalize()}")
        click.echo(f"Distance: {distance}")
        click.echo(f"Similarity: {similarity:.2f}%")
    except ValueError as e:
        click.echo(f"{Fore.RED}Error: {e}{Style.RESET_ALL}")


if __name__ == '__main__':
    cli()
