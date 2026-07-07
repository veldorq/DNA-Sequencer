import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const apiClient = {
  // Health
  health: () => api.get('/health'),

  // Validation
  validate: (sequence) => api.post('/validate', { sequence }),

  // Statistics
  stats: (sequence) => api.post('/stats', { sequence }),

  // Complement
  complement: (sequence) => api.post('/complement', { sequence }),

  // Reverse Complement
  reverseComplement: (sequence) => api.post('/reverse-complement', { sequence }),

  // Translation
  translate: (sequence, frame = 0) => 
    api.post('/translate', { sequence, frame }),

  // Motif Search
  findMotif: (sequence, motif) => 
    api.post('/find-motif', { sequence, motif }),

  // ORF Search
  findOrfs: (sequence, min_length = 100) => 
    api.post('/find-orfs', { sequence, min_length }),

  // Comparison
  compare: (sequence1, sequence2, method = 'levenshtein') => 
    api.post('/compare', { sequence1, sequence2, method }),
};

export default api;
