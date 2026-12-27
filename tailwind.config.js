export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    // خط Cairo يحتاج ارتفاع سطر أكبر
    fontSize: { 'sm': ['.875rem', '1.6'], 'base': ['1rem', '1.6'], 'lg': ['1.125rem', '1.6'], 'xl': ['1.25rem', '1.6'], '2xl': ['1.5rem', '1.6'], '3xl': ['1.875rem', '1.6'], '4xl': ['2.25rem', '1.6'], '6xl': ['3.75rem', '1.3'], '7xl': ['4.5rem', '1.3'] },
    colors: { gold: { DEFAULT: '#D9A441', dark: '#A87718' }, cream: '#FDFBF7', brand: '#1B8E63', warm: '#F4A261', alert: '#E76F51', ink: '#1F3B36' },
    fontFamily: { sans: ['Cairo', 'Tahoma', 'sans-serif'] },
    boxShadow: { soft: '0 0.5rem 1.5rem rgba(31,59,54,.08)' },
  } },
  plugins: [],
};
