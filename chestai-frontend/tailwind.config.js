/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        clinic: {
          royal: '#0056D2',
          blue: '#0066FF',
          darkBlue: '#0043a8',
          lightBlue: '#e8f1fd',
          ice: '#f0f6ff',
          bg: '#f4f8fd',
          card: '#ffffff',
          navy: '#0b192c',
          slate: '#1e293b',
          muted: '#64748b',
          border: '#e2e8f0',
          borderBlue: '#dbeafe',
        },
        medical: {
          blue: '#0056D2',
          cyan: '#0284c7',
          green: '#10b981',
          amber: '#f59e0b',
          red: '#ef4444',
          purple: '#7c3aed',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'clinic-card': '0 4px 20px -2px rgba(0, 86, 210, 0.06), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
        'clinic-hover': '0 12px 30px -4px rgba(0, 86, 210, 0.12), 0 4px 10px -2px rgba(0, 0, 0, 0.05)',
        'clinic-btn': '0 4px 14px 0 rgba(0, 86, 210, 0.35)',
        'clinic-subtle': '0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px -1px rgba(0, 0, 0, 0.03)',
      }
    },
  },
  plugins: [],
}
