# Portal de prácticas AMC

[![Continuous integration](https://github.com/acoidaan/practica-1-amc/actions/workflows/ci.yml/badge.svg)](https://github.com/acoidaan/practica-1-amc/actions/workflows/ci.yml)

[Portal](https://practica-1-amc.vercel.app/) · [Práctica 1](https://practica-1-amc.vercel.app/practica-1) · [Práctica 2](https://practica-1-amc.vercel.app/practica-2) · [Documentación](https://practica-1-amc.vercel.app/documentacion/) · [Memoria P2](https://practica-1-amc.vercel.app/documentacion/downloads/memoria-practica-2-amc.pdf) · [API](https://practica-1-amc.vercel.app/documentacion/api/) · [GitHub](https://github.com/acoidaan/practica-1-amc)

Aplicación Angular que reúne dos prácticas de **Algorítmica y Modelos de Computación**:

- **Práctica 1:** implementación, visualización y comparación experimental de cuatro estrategias para el problema del par de puntos más cercano.
- **Práctica 2:** construcción y simulación completa o paso a paso de AFD y AFND, incluidos macroestados, clausuras lambda y representación SVG reorganizable.

Todo se ejecuta localmente en el navegador. No se necesita backend y no se envían datasets, autómatas ni cadenas a ningún servidor.

## Requisitos

- Node.js `22.23.3`, definido en `.nvmrc`;
- npm `10.9.9` o compatible.

```bash
nvm use
npm ci
```

## Desarrollo

```bash
npm start
```

Rutas locales:

- `http://localhost:4200/` — portal;
- `http://localhost:4200/practica-1` — par más cercano;
- `http://localhost:4200/practica-2` — autómatas;
- `http://localhost:4200/documentacion/` — documentación.

## Verificación

```bash
npm test -- --watch=false
npm run site:build
npm audit
npx prettier --check .
git diff --check
```

GitHub Actions ejecuta las pruebas y la construcción completa en cada push o pull request dirigido a `main`.

## Construcción completa

```bash
npm run site:build
```

El comando ejecuta:

1. generación del corpus descargable de autómatas;
2. generación de figuras de la Práctica 1;
3. referencia TypeDoc de ambos núcleos;
4. portal documental VitePress;
5. aplicación Angular de producción.

La salida se escribe en `dist/practica-1-amc/browser/`.

## Arquitectura

```text
src/app/
├── browser/                    descargas y Web Worker de P1
├── core/                       núcleo puro de P1
├── features/
│   ├── portal-home/            portada
│   ├── practice-1/             coordinación e interfaz P1
│   └── practice-2/
│       ├── components/         diagrama SVG
│       ├── core/               parser, validación y simuladores
│       └── examples/           corpus canónico
├── app.routes.ts               rutas con carga diferida
└── app.ts                      shell
```

Las rutas de ambas prácticas se cargan de forma diferida y no comparten estado. Los algoritmos se mantienen fuera de Angular para poder verificarlos mediante pruebas unitarias.

## Práctica 1

Incluye:

- búsqueda exhaustiva;
- búsqueda exhaustiva con poda;
- divide y vencerás básico;
- divide y vencerás mejorado;
- HeapSort propio;
- datasets TSPLIB;
- laboratorio SVG y código sincronizado;
- estudio experimental en Web Worker;
- exportación CSV;
- memoria académica y figuras reproducibles.

Documentación: [`docs/memoria.md`](docs/memoria.md) y [`docs/guia-uso.md`](docs/guia-uso.md).

## Práctica 2

Incluye:

- formato textual oficial y entrada manual;
- carga y descarga de `.txt`;
- validación agregada con diagnósticos;
- AFD con estado muerto implícito;
- AFND mediante macroestados;
- clausura lambda resistente a ciclos;
- simulación completa y paso a paso desde una única traza;
- diagrama SVG con estados arrastrables y resaltado de arcos;
- corpus válido e inválido descargable.

Documentación:

- [`docs/practica-2/memoria.md`](docs/practica-2/memoria.md);
- [`docs/practica-2/guia-uso.md`](docs/practica-2/guia-uso.md);
- [`docs/practica-2/formato.md`](docs/practica-2/formato.md);
- [`docs/practica-2/corpus.md`](docs/practica-2/corpus.md).

## Scripts principales

| Comando                     | Función                                             |
| --------------------------- | --------------------------------------------------- |
| `npm start`                 | Regenera documentación y abre Angular en desarrollo |
| `npm test -- --watch=false` | Ejecuta todas las pruebas una vez                   |
| `npm run build`             | Construye solo Angular                              |
| `npm run corpus:build`      | Genera los ficheros descargables de P2              |
| `npm run api:build`         | Genera TypeDoc                                      |
| `npm run docs:dev`          | Abre VitePress con recarga automática               |
| `npm run docs:build`        | Construye VitePress                                 |
| `npm run site:build`        | Construye toda la entrega                           |

## Despliegue

Vercel ejecuta `npm run site:build` y publica `dist/practica-1-amc/browser`.

[`vercel.json`](vercel.json) incluye reescrituras para las rutas Angular. El repositorio de despliegue es [`acoidaan/practica-1-amc`](https://github.com/acoidaan/practica-1-amc); la copia académica también se conserva dentro de `uni-tutor`.
