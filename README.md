# LeafLog · Registro y seguimiento de riego para plantas

Aplicación web (Node.js, Express y SQLite) con inicio de sesión, inventario de plantas
y recordatorios de riego, probada con Selenium WebDriver (JavaScript).
Proyecto Final de Programación III · Primer Release `v1.0.0`.

## Requisitos

Node.js 22.13 o superior y Google Chrome.

## Ejecutar

```bash
npm install
npm start
```

Abre `http://localhost:3000` e inicia sesión con `admin@plantas.test` / `Plantas2026!`,
o crea una cuenta nueva desde «Crear cuenta».

## Historias de usuario del Primer Release

| HU | Historia |
|----|----------|
| HU-01 | Iniciar sesión |
| HU-02 | Registrar una planta |
| HU-03 | Consultar y buscar plantas |
| HU-04 | Editar una planta |
| HU-05 | Eliminar una planta |
| HU-06 | Registrar una cuenta de usuario |
| HU-07 | Marcar una planta como regada hoy (calcula el próximo riego) |
| HU-08 | Cerrar sesión |
| HU-09 | Asignar y filtrar por ubicación |
| HU-10 | Ver las plantas que necesitan riego hoy |

## Pruebas

```bash
npm test                # Chrome en segundo plano
npm run test:visible    # Chrome visible
```

31 escenarios (camino feliz, negativa y límites por historia). El reporte con los
resultados y las capturas queda en `test-results/index.html`.
