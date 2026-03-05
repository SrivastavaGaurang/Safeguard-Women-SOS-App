/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
    theme: {
        extend: {
            colors: {
                sos: { DEFAULT: '#D32F2F', light: '#FF5252', dark: '#7B0000' },
                dark: { DEFAULT: '#0D0D0D', card: '#1A1A1A', border: '#2A2A2A' },
            },
            fontFamily: { sans: ['Inter', 'sans-serif'] },
            animation: {
                'pulse-red': 'pulse-red 2s ease-in-out infinite',
                'fade-in': 'fade-in 0.4s ease',
            },
            keyframes: {
                'pulse-red': {
                    '0%,100%': { boxShadow: '0 0 0 0 rgba(211,47,47,0.4)' },
                    '50%': { boxShadow: '0 0 0 20px rgba(211,47,47,0)' },
                },
                'fade-in': { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1 } },
            },
        },
    },
    plugins: [],
};
