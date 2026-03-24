/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                brand: {
                    main: '#00C2E0',
                    navy: '#0F172A',
                    slate: '#1E293B',
                    border: '#334155',
                    text: {
                        primary: '#FFFFFF',
                        secondary: '#CBD5E1',
                    }
                },
                accent: {
                    cyan: '#00C2E0',
                },
                status: {
                    success: '#22C55E',
                    error: '#EC4899',
                    warning: '#F59E0B',
                }
            },
            fontFamily: {
                sans: ['Roboto', 'Inter', 'sans-serif'],
                headings: ['Inter', 'sans-serif'],
            },
            borderRadius: {
                'brand-card': '18px',
                'brand-btn': '12px',
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
            }
        },
    },
    plugins: [],
}

