export const LANGUAGE_CONFIG = {
  PYTHON: {
    image: 'python:3.13',
    fileName: 'solution.py',
    runCommand: ['python', '/app/solution.py'],
  },
  JAVASCRIPT: {
    image: 'node:20-alpine',
    fileName: 'solution.js',
    runCommand: ['node', '/app/solution.js'],
  },
};
