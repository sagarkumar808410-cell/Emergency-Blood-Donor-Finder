/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#DC2626',
        'deep-red': '#991B1B',
        success: '#16A34A',
        info: '#2563EB',
        warning: '#F59E0B',
        page: '#F8FAFC',
        surface: '#FFFFFF',
        ink: '#14243A',
        muted: '#64748B',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(20, 36, 58, 0.08), 0 1px 2px rgba(20, 36, 58, 0.04)',
        pop: '0 10px 30px rgba(20, 36, 58, 0.16)',
      },
    },
  },
  plugins: [],
}
