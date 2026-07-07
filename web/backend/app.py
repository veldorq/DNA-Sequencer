"""Flask backend API for DNA Sequence Analyzer."""

import sys
from pathlib import Path
from flask import Flask, request, jsonify
from flask_cors import CORS
import traceback

# Add parent directory to path to import dna_analyzer
sys.path.insert(0, str(Path(__file__).parent.parent.parent))

from dna_analyzer.core import (
    DNASequence, validate_sequence, get_gc_content, 
    hamming_distance, levenshtein_distance
)

app = Flask(__name__)
CORS(app)


# ============================================================================
# HEALTH CHECK
# ============================================================================

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint."""
    return jsonify({
        'status': 'ok',
        'message': 'DNA Sequence Analyzer API is running',
        'version': '1.0.0'
    })


# ============================================================================
# VALIDATION
# ============================================================================

@app.route('/api/validate', methods=['POST'])
def validate():
    """Validate a DNA sequence."""
    try:
        data = request.get_json()
        sequence = data.get('sequence', '').upper()
        
        if not sequence:
            return jsonify({'error': 'Sequence is required'}), 400
        
        is_valid = validate_sequence(sequence)
        
        return jsonify({
            'valid': is_valid,
            'sequence': sequence,
            'length': len(sequence),
            'message': 'Valid DNA sequence' if is_valid else 'Invalid DNA sequence (must contain only A, T, C, G)'
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================================
# STATISTICS
# ============================================================================

@app.route('/api/stats', methods=['POST'])
def stats():
    """Get sequence statistics."""
    try:
        data = request.get_json()
        sequence = data.get('sequence', '').upper()
        
        if not sequence:
            return jsonify({'error': 'Sequence is required'}), 400
        
        dna = DNASequence(sequence)
        stats_data = dna.get_stats()
        
        return jsonify({
            'stats': stats_data,
            'sequence': sequence
        })
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================================
# COMPLEMENT
# ============================================================================

@app.route('/api/complement', methods=['POST'])
def complement():
    """Get complement strand."""
    try:
        data = request.get_json()
        sequence = data.get('sequence', '').upper()
        
        if not sequence:
            return jsonify({'error': 'Sequence is required'}), 400
        
        dna = DNASequence(sequence)
        comp = dna.get_complement()
        
        return jsonify({
            'original': sequence,
            'complement': comp,
            'length': len(sequence)
        })
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================================
# REVERSE COMPLEMENT
# ============================================================================

@app.route('/api/reverse-complement', methods=['POST'])
def reverse_complement():
    """Get reverse complement strand."""
    try:
        data = request.get_json()
        sequence = data.get('sequence', '').upper()
        
        if not sequence:
            return jsonify({'error': 'Sequence is required'}), 400
        
        dna = DNASequence(sequence)
        rev_comp = dna.get_reverse_complement()
        
        return jsonify({
            'original': sequence,
            'reverse_complement': rev_comp,
            'length': len(sequence)
        })
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================================
# TRANSLATION
# ============================================================================

@app.route('/api/translate', methods=['POST'])
def translate():
    """Translate DNA to protein."""
    try:
        data = request.get_json()
        sequence = data.get('sequence', '').upper()
        frame = int(data.get('frame', 0))
        
        if not sequence:
            return jsonify({'error': 'Sequence is required'}), 400
        
        if frame not in [0, 1, 2]:
            return jsonify({'error': 'Frame must be 0, 1, or 2'}), 400
        
        dna = DNASequence(sequence)
        protein = dna.translate_to_protein(frame)
        
        return jsonify({
            'dna': sequence,
            'protein': protein,
            'frame': frame,
            'length': len(protein),
            'message': f'Translated {len(sequence)} bp to {len(protein)} amino acids'
        })
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================================
# MOTIF SEARCH
# ============================================================================

@app.route('/api/find-motif', methods=['POST'])
def find_motif():
    """Find motif occurrences."""
    try:
        data = request.get_json()
        sequence = data.get('sequence', '').upper()
        motif = data.get('motif', '').upper()
        
        if not sequence:
            return jsonify({'error': 'Sequence is required'}), 400
        if not motif:
            return jsonify({'error': 'Motif is required'}), 400
        
        dna = DNASequence(sequence)
        positions = dna.find_motif(motif)
        
        # Build detailed results with context
        results = []
        for pos in positions:
            context_start = max(0, pos - 10)
            context_end = min(len(sequence), pos + len(motif) + 10)
            context = sequence[context_start:context_end]
            
            results.append({
                'position': pos,
                'context': context,
                'context_start': context_start
            })
        
        return jsonify({
            'motif': motif,
            'sequence': sequence,
            'count': len(positions),
            'positions': results
        })
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================================
# FIND ORFS
# ============================================================================

@app.route('/api/find-orfs', methods=['POST'])
def find_orfs():
    """Find open reading frames."""
    try:
        data = request.get_json()
        sequence = data.get('sequence', '').upper()
        min_length = int(data.get('min_length', 100))
        
        if not sequence:
            return jsonify({'error': 'Sequence is required'}), 400
        
        dna = DNASequence(sequence)
        orfs = dna.find_open_reading_frames(min_length)
        
        # Build detailed results
        results = []
        for i, (start, end) in enumerate(orfs, 1):
            length = end - start
            orf_seq = sequence[start:end]
            try:
                protein = dna.translate_to_protein(start % 3)[:20]  # First 20 aa
            except:
                protein = "N/A"
            
            results.append({
                'id': i,
                'start': start,
                'end': end,
                'length': length,
                'sequence': orf_seq,
                'protein': protein
            })
        
        return jsonify({
            'sequence': sequence,
            'min_length': min_length,
            'count': len(orfs),
            'orfs': results
        })
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================================
# SEQUENCE COMPARISON
# ============================================================================

@app.route('/api/compare', methods=['POST'])
def compare():
    """Compare two DNA sequences."""
    try:
        data = request.get_json()
        seq1 = data.get('sequence1', '').upper()
        seq2 = data.get('sequence2', '').upper()
        method = data.get('method', 'levenshtein').lower()
        
        if not seq1 or not seq2:
            return jsonify({'error': 'Both sequences are required'}), 400
        
        if method not in ['hamming', 'levenshtein']:
            return jsonify({'error': 'Method must be "hamming" or "levenshtein"'}), 400
        
        # Try hamming first if requested
        if method == 'hamming':
            if len(seq1) != len(seq2):
                # Fall back to Levenshtein
                distance = levenshtein_distance(seq1, seq2)
                method = 'levenshtein'
                similarity = ((max(len(seq1), len(seq2)) - distance) / max(len(seq1), len(seq2))) * 100
            else:
                distance = hamming_distance(seq1, seq2)
                similarity = ((len(seq1) - distance) / len(seq1)) * 100
        else:
            distance = levenshtein_distance(seq1, seq2)
            max_len = max(len(seq1), len(seq2))
            similarity = ((max_len - distance) / max_len) * 100
        
        return jsonify({
            'seq1_length': len(seq1),
            'seq2_length': len(seq2),
            'method': method,
            'distance': distance,
            'similarity': round(similarity, 2)
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============================================================================
# ERROR HANDLERS
# ============================================================================

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors."""
    return jsonify({'error': 'Endpoint not found'}), 404


@app.errorhandler(500)
def server_error(error):
    """Handle 500 errors."""
    return jsonify({'error': 'Internal server error'}), 500


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
