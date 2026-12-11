# Frontend — Development Environment

## Overview

The frontend provides a browser-based development environment for writing, managing, and inspecting programs written in a domain-specific testing language.

The application is designed as an IDE-like workspace, providing a source code editor, external Java library management, and dedicated visualization panels for compiler analysis results.

## Technology Stack

| Technology             | Purpose                             |
| ---------------------- | ----------------------------------- |
| React                  | User interface                      |
| TypeScript             | Static typing                       |
| Vite                   | Development server and build system |
| Tailwind CSS           | Styling and design system           |
| shadcn/ui              | Reusable UI primitives              |
| Radix UI               | Accessible UI components            |
| Zustand                | Application state management        |
| Monaco Editor          | Source code editing                 |
| Lucide React           | Interface icons                     |
| React Resizable Panels | Resizable workspace layout          |
| ESLint                 | Static code analysis                |
| Prettier               | Code formatting                     |

## Getting Started

### Install dependencies

```bash
npm ci
```

### Start the development server

```bash
npm run dev
```

### Build the application

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

## Code Quality

Run static analysis:

```bash
npm run lint
```

Format the source code:

```bash
npm run format
```

Check code formatting:

```bash
npm run format:check
```

## Project Structure

```text
src/
├── app/
├── components/
├── features/
├── hooks/
├── lib/
├── services/
├── stores/
├── styles/
├── types/
├── App.tsx
├── index.css
└── main.tsx
```

- `app/`: application-level providers and configuration.
- `components/`: reusable UI components and workspace layout.
- `features/`: feature-specific components and utilities.
- `hooks/`: reusable React hooks.
- `lib/`: shared utility functions.
- `services/`: application operations and external integrations.
- `stores/`: Zustand state management.
- `styles/`: global design tokens and theme configuration.
- `types/`: shared TypeScript definitions.

## Current Development Status

The frontend currently provides:

- Resizable IDE-like workspace.
- Light, dark, and system themes.
- Monaco-based source code editor.
- Custom syntax highlighting.
- Multiple open source documents.
- File import and download-based export.
- Unsaved changes protection.
- External JAR file management.
- Function Explorer interface.
- Diagnostics Viewer interface.
- Tokens Viewer interface.
- Symbol Table Viewer interface.

Compiler analysis viewers are prepared to display analysis results. The production of these results and the discovery of Java functions require integration with the compiler backend.

## Architecture Principles

The frontend follows a modular, feature-oriented architecture.

Presentation, application state, shared utilities, and application operations are separated to improve maintainability, reusability, and extensibility.

Compiler-specific processing is delegated to the Java backend. The frontend is responsible for user interaction, source code editing, and visualization of the results produced by the compiler.
