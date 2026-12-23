<div align="center">
  <img src="./public/logo.svg" alt="Personal Projects" height="100">

  # Personal Projects Frontend

  **GitHub-like web application to browse the source code of personal projects.**  
  **Aplicación web estilo GitHub para explorar el código fuente de proyectos personales.**

  [ ![ React ]( https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB ) ]( https://react.dev/ )
  [ ![ Vite ]( https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white ) ]( https://vitejs.dev/ )
  [ ![ Bootstrap ]( https://img.shields.io/badge/Bootstrap-7952B3?style=flat-square&logo=bootstrap&logoColor=white ) ]( https://getbootstrap.com/ )
  [ ![ License: MIT ]( https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square ) ]( https://opensource.org/licenses/MIT )

  [ ![ Live Demo ]( https://img.shields.io/badge/Live_Demo-projects.alanotonielgarciahernandez.com-blue?style=flat-square ) ]( https://projects.alanotonielgarciahernandez.com )
</div>

---

## Demo / Demostración

**Live / En vivo:** [ https://projects.alanotonielgarciahernandez.com ]( https://projects.alanotonielgarciahernandez.com )

<!-- Add screenshots -->
![ Explore ]( ./docs/screenshots/explore.png )
![ Project ]( ./docs/screenshots/project.png )
![ Commits ]( ./docs/screenshots/commits.png )

## What it does / Qué hace

- Browse the file tree of any project.  
  *Navegar el árbol de archivos de cualquier proyecto.*

- View commit history and differences between versions.  
  *Ver el historial de commits y las diferencias entre versiones.*

- Preview file contents (code, Markdown, etc.).  
  *Previsualizar el contenido de archivos (código, Markdown, etc.).*

- Download the project at any specific commit.  
  *Descargar el proyecto en cualquier commit específico.*

- View open issues.  
  *Consultar issues abiertos.*

## Tech Stack / Tecnologías

- **Language / Lenguaje:** JavaScript
- **Framework:** React + Vite
- **Routing:** React Router
- **Styling:** Bootstrap + React-Bootstrap
- **HTTP Client:** Axios
- **Syntax Highlighter:** React Syntax Highlighter
- **Markdown:** React Markdown

## How to run it / Cómo correrlo

### Requirements / Requisitos

- Node.js 18+
- Yarn
- The backend running (or a public URL), unless `VITE_DEMO=true`

### Steps / Pasos

```bash
git clone https://github.com/alanotonielgarciahernandez/personal-projects-frontend.git
cd personal-projects-frontend
yarn install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:3000
VITE_DEMO=false
```

```bash
yarn dev
```

### Static demo / Demostración estática

Set `VITE_DEMO=true` to serve the snapshots in `public/demo` without the backend.  
*Define `VITE_DEMO=true` para servir las capturas de `public/demo` sin el backend.*

Refresh those snapshots with the backend running:  
*Actualiza esas capturas con el backend en ejecución:*

```bash
yarn snapshot:demo
```

Then build and preview the static site:  
*Después construye y previsualiza el sitio estático:*

```bash
yarn build
yarn preview
```

## Technical decisions / Decisiones técnicas

- Built as a custom frontend that consumes a GraphQL API instead of the public GitHub API.  
  *Construido como un frontend personalizado que consume una API GraphQL en lugar de la API pública de GitHub.*

- Focused on the core GitHub browsing features (file tree, history, preview, download).  
  *Enfocado en las funciones principales de navegación de GitHub (árbol de archivos, historial, preview, descarga).*

## Related / Relacionado

Backend: [ personal-projects-backend ]( https://github.com/alanotonielgarciahernandez/personal-projects-backend )

## License / Licencia

MIT
