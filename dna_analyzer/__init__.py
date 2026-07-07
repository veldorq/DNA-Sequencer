"""DNA Sequence Analyzer - A comprehensive toolkit for DNA analysis."""

__version__ = "1.0.0"
__author__ = "DNA Analysis Team"

from .core import (
    DNASequence,
    validate_sequence,
    get_gc_content,
    translate_to_protein,
    get_complement,
    get_reverse_complement,
)

__all__ = [
    "DNASequence",
    "validate_sequence",
    "get_gc_content",
    "translate_to_protein",
    "get_complement",
    "get_reverse_complement",
]
