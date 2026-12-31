\# StyleAble AI – Frontend



The frontend application for StyleAble AI, a fashion styling and digital wardrobe platform.



\## Features



\- \*\*Dashboard:\*\* Main application overview.

\- \*\*My Wardrobe:\*\* Upload, view, and delete clothing items.

\- \*\*Outfit Ideas:\*\* Explore sample outfit recommendations.

\- \*\*Virtual Try-On:\*\* Placeholder interface. Try-on service integration is not yet verified.



\## Technology Stack



\- React 19

\- Vite

\- JavaScript

\- Lucide React

\- Oxlint



\## Installation



Install dependencies:



```bash

npm install

```



\## Development



Start the frontend development server:



```bash

npm run dev -- --host 127.0.0.1 --port 5175 --strictPort

```



Open http://localhost:5175 in your browser.



\## Production Build



```bash

npm run build

```



\## Code Quality



```bash

npm run lint

```



\## Backend Connection



The frontend connects to the local backend:



`http://localhost:5000`



The backend must be running for wardrobe API operations.



\## Current Limitations



\- Outfit Ideas currently uses sample frontend data.

\- Virtual Try-On is not connected to a verified service.

\- Wardrobe operations depend on the local backend.

\- Cloud storage and multi-user persistence are not implemented.



\## Project Status



StyleAble AI is an actively developed hackathon MVP.

