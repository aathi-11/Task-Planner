# Task Planner

Simple front-end task planner. Type a task like "cooking" and get a detailed, step-by-step plan with time estimates, tools, and tips.

## Features

- Built-in templates for common tasks
- Pasta recipe template with a shopping list
- Custom fallback plan for any other task
- Optional Hugging Face Inference API generation (model id + API key)
- Bold, colorful responsive layout

## Scripts

- npm install
- npm run dev
- npm run build
- npm run preview

## Notes

This app is front-end only. Update the template data in src/App.jsx to add or customize tasks.

Optional environment variables (frontend-visible):

- VITE_HF_API_KEY for the Hugging Face API key
- VITE_HF_MODEL_ID for the default model id

You can also paste the API key in the UI (stored in localStorage).
