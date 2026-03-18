export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  safelist: [
    'bg-white/3', 'bg-white/4', 'bg-white/5', 'bg-white/8',
    'border-white/8', 'border-white/10',
  ],
  theme: {
    extend: {
      opacity: {
        '3': '0.03',
        '4': '0.04',
        '8': '0.08',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      },
      colors: {
        brand: {
          cyan: '#22d3ee',
          violet: '#7c3aed',
          fuchsia: '#d946ef'
        }
      },
      backgroundImage: {
        aurora:
          'radial-gradient(ellipse at 20% 10%, rgba(56,189,248,.18) 0%, transparent 50%), radial-gradient(ellipse at 80% 5%, rgba(167,139,250,.18) 0%, transparent 50%), radial-gradient(ellipse at 50% 90%, rgba(45,212,191,.12) 0%, transparent 50%)',
        'hero-mesh':
          'radial-gradient(at 40% 20%, hsla(196,100%,60%,0.15) 0px, transparent 50%), radial-gradient(at 80% 0%, hsla(270,100%,70%,0.12) 0px, transparent 50%), radial-gradient(at 0% 50%, hsla(172,100%,60%,0.10) 0px, transparent 50%)'
      },
      boxShadow: {
        glass: '0 8px 32px rgba(15, 23, 42, 0.12)',
        'glass-dark': '0 8px 32px rgba(0, 0, 0, 0.4)',
        neo: '6px 6px 18px rgba(15, 23, 42, 0.5), -6px -6px 18px rgba(71, 85, 105, 0.18)',
        glow: '0 0 24px rgba(34, 211, 238, 0.35)',
        'glow-violet': '0 0 24px rgba(139, 92, 246, 0.35)'
      },
      animation: {
        'fade-up': 'fadeUp 0.35s ease both',
        float: 'float 4s ease-in-out infinite',
        shimmer: 'shimmer 1.6s infinite'
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' }
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' }
        },
        shimmer: {
          from: { backgroundPosition: '-200% 0' },
          to: { backgroundPosition: '200% 0' }
        }
      }
    }
  },
  plugins: []
};
