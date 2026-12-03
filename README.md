# Mis Plantas · Pruebas con Selenium

CRUD de plantas con inicio de sesión (Node.js, Express y SQLite) y pruebas de
interfaz con Selenium WebDriver. Tarea 4 de Programación III.

## Requisitos

Node.js 22.13 o superior y Google Chrome.

## Ejecutar

```bash
npm install
npm start
```

Abre `http://localhost:3000` e inicia sesión con `admin@plantas.test` / `Plantas2026!`.

## Pruebas

```bash
npm test                # Chrome en segundo plano
npm run test:visible    # Chrome visible
```

El reporte con los resultados y las capturas queda en `test-results/index.html`.
