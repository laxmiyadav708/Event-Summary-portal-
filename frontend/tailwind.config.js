/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",  // All your React component files
    "./public/index.html"           // Your main HTML file
  ],
  theme: {
    extend: {},                     // Extend the default theme here if needed
  },
  plugins: [],                     // Add Tailwind plugins here if used
}
