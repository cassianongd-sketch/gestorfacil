@import "tailwindcss";

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  
  --color-brand-green: #00c853;
  --color-brand-green-hover: #00e676;
  --color-brand-dark: #0a0a0a;
  --color-brand-card: #121212;
  --color-brand-border: #262626;
  --color-brand-text-secondary: #a0a0a0;
  --color-brand-danger: #ff1744;
}

@layer base {
  body {
    @apply bg-brand-dark text-white font-sans antialiased;
  }
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  @apply bg-transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  @apply bg-brand-border rounded-full;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  @apply bg-brand-text-secondary;
}
