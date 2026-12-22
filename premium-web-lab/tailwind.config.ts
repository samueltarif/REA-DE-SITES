import type { Config } from 'tailwindcss'

export default <Config>{
  content: [
    './app/**/*.{vue,js,ts}'
  ],
  theme: {
    extend: {
      colors: {
        studio: {
          bg: '#0b0e15',
          panel: '#12151c',
          hover: '#1a1e28',
          border: '#232834',
          ink: '#f0f2f5',
          muted: '#8b949e',
          accent: '#d4a359'
        }
      },
      borderRadius: {
        none: '0px',
        sm: '0px',
        DEFAULT: '0px',
        md: '0px',
        lg: '0px'
      },
      fontFamily: {
        sans: ['Space Grotesk', 'Geist', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace']
      }
    }
  },
  plugins: []
}
