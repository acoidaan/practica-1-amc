---
title: Memoria técnica · Práctica 2
outline: deep
---

# Práctica 2 — Simulación de AFD y AFND

<div class="report-meta">
  <p><strong>Autor:</strong> Acoidan Martín Conrado</p>
  <p><strong>Grupo:</strong> L4</p>
  <p><strong>Asignatura:</strong> Algorítmica y Modelos de Computación</p>
  <p><strong>Implementación:</strong> Angular y TypeScript</p>
</div>

<div class="print-hint">
Puedes <a href="/documentacion/downloads/memoria-practica-2-amc.pdf" download>descargar la versión PDF</a> o generar una copia actualizada mediante <strong>Imprimir → Guardar como PDF</strong>.
</div>

## 1. Objetivo

La aplicación implementa un simulador completo de autómatas finitos deterministas y no deterministas. Permite construir el autómata desde el formato textual exigido por la práctica, validar su definición, reconocer cadenas completas y reproducir cada configuración alcanzada.

La Práctica 2 se integra en el mismo portal Angular que la [Práctica 1](../memoria.md), pero mantiene separados su estado, interfaz y núcleo de dominio.

- [Abrir el simulador](https://practica-1-amc.vercel.app/practica-2)
- [Consultar la guía de uso](./guia-uso.md)
- [Consultar el formato de ficheros](./formato.md)
- [Descargar el corpus de pruebas](./corpus.md)
- [Descargar esta memoria en PDF](/downloads/memoria-practica-2-amc.pdf)
- [Abrir la API TypeScript](https://practica-1-amc.vercel.app/documentacion/api/)

## 2. Cobertura de requisitos

| Requisito                     | Solución                                                |
| ----------------------------- | ------------------------------------------------------- |
| AFD y AFND                    | Implementaciones independientes bajo una interfaz común |
| Entrada manual                | Editor textual integrado                                |
| Entrada desde fichero         | Selector de ficheros `.txt`                             |
| Estado inicial configurable   | Cabecera `INICIAL:`                                     |
| Identificadores alfanuméricos | Validación mediante expresión regular                   |
| Destinos múltiples            | Una transición AFND puede producir varios estados       |
| Transiciones lambda           | Bloque opcional `TRANSICIONES LAMBDA:`                  |
| Clausura lambda               | Recorrido iterativo con conjunto de visitados           |
| Macroestados                  | Conjuntos ordenados y sin duplicados                    |
| Simulación completa           | Cálculo y presentación inmediata de la traza final      |
| Simulación paso a paso        | Reproductor con avance, retroceso y reinicio            |
| Historial                     | Lista de configuraciones de la misma traza              |
| Resultado                     | Indicador explícito `ACEPTADA` o `RECHAZADA`            |
| Representación gráfica        | SVG con estados, arcos, bucles y resaltado              |
| Ficheros de prueba            | Corpus válido e inválido descargable                    |
| Documentación                 | VitePress y referencia TypeDoc                          |

## 3. Arquitectura

La aplicación distingue coordinación visual y lógica de dominio:

```text
src/app/features/practice-2/
├── components/
│   └── automaton-diagram/     SVG, arrastre y resaltado
├── core/
│   ├── automata.ts            simuladores AFD y AFND
│   ├── automaton-parser.ts    formato textual
│   ├── automaton-validation.ts
│   ├── example-corpus.ts      catálogo de pruebas
│   ├── models.ts              contratos inmutables
│   └── symbol-literal.ts      símbolos y escapes
├── examples/                  corpus canónico
├── practice-two-page.ts       coordinación Angular
├── practice-two-page.html
└── practice-two-page.css
```

El núcleo no depende de Angular, del DOM ni del almacenamiento del navegador. Esta separación permite probar parser, validación y simulación sin montar la interfaz.

### 3.1 Contrato común

Los dos simuladores cumplen `AutomatonProcess`:

```ts
interface AutomatonProcess {
  readonly definition: NormalizedAutomatonDefinition;
  isFinalState(state: StateId): boolean;
  recognize(input: string): boolean;
  simulate(input: string): SimulationTrace;
  toString(): string;
}
```

`createFiniteAutomaton` selecciona la implementación correcta después de validar la definición.

## 4. Lectura, validación y normalización

### 4.1 Parser

`parseAutomaton` procesa el formato línea a línea. Admite:

- finales de línea LF y CRLF;
- marca BOM de UTF-8;
- líneas vacías;
- estado inicial distinto del primer estado declarado;
- símbolos escapados;
- varios destinos por transición AFND;
- bloque lambda opcional en AFND.

Los errores sintácticos incluyen el número de línea cuando puede determinarse. El parser rechaza contenido posterior a `FIN`, cabeceras ausentes y bloques lambda declarados en un AFD.

### 4.2 Validación semántica

La validación agrega todos los problemas detectados para evitar el ciclo de corregir un único error cada vez. Se comprueba:

- existencia y unicidad de estados;
- identificadores alfanuméricos;
- pertenencia del inicial y de los finales al conjunto de estados;
- existencia de orígenes y destinos;
- consumo de exactamente un símbolo;
- destino único y transición única por par estado-símbolo en AFD;
- ausencia de lambda en AFD.

### 4.3 Normalización

La normalización:

1. fusiona filas AFND con el mismo origen y símbolo;
2. elimina destinos repetidos;
3. conserva el orden de declaración de los estados;
4. asigna identificadores estables `t0`, `t1`, … y `l0`, `l1`, …;
5. produce una definición inmutable compartida por simulador, tablas y SVG.

Los identificadores estables permiten que la traza señale exactamente qué arcos deben resaltarse.

## 5. Simulación de AFD

El AFD utiliza un índice:

```text
estado → símbolo → transición
```

La configuración contiene como máximo un estado. Para cada símbolo:

1. se consulta la transición del estado actual;
2. se registra su identificador si existe;
3. se sustituye el estado actual por el destino;
4. si no existe transición, se entra en el estado muerto implícito `∅`.

Una vez alcanzado `∅`, los símbolos restantes conservan la configuración vacía. La cadena se acepta si la configuración final contiene un estado final.

La construcción del índice cuesta $O(|\delta|)$ y la simulación de una cadena de longitud $n$ cuesta $O(n)$.

## 6. Simulación de AFND

El AFND trabaja con macroestados: conjuntos de estados activos sin duplicados.

### 6.1 Clausura lambda

La clausura se calcula iterativamente:

```text
visitados ← estados iniciales
pendientes ← estados iniciales

mientras pendientes no esté vacío:
    estado ← extraer primero
    para cada destino lambda de estado:
        si destino no está visitado:
            añadir destino a visitados
            añadir destino a pendientes
```

El conjunto `visitados` garantiza terminación incluso ante ciclos lambda. Además de los estados alcanzados se registran los identificadores de las transiciones recorridas.

### 6.2 Consumo de un símbolo

Para cada símbolo de entrada:

1. se consultan todas las transiciones aplicables desde el macroestado actual;
2. se unen sus destinos en `directStates`;
3. se calcula la clausura lambda de esa unión;
4. el resultado se convierte en el siguiente macroestado.

Si la unión queda vacía, las configuraciones siguientes permanecen vacías. La cadena se acepta cuando al menos un estado de la configuración final es final.

Con índices por estado y símbolo, el coste depende del número de estados activos y de los arcos lambda recorridos. En cada paso queda acotado por $O(|Q| + |\delta_\lambda|)$, además de las consultas de transición.

## 7. Una única traza de ejecución

`simulate` devuelve una `SimulationTrace` completa. Cada `SimulationStep` contiene:

- posición y símbolo consumido;
- configuración anterior;
- destinos directos;
- configuración posterior a la clausura;
- transiciones ordinarias utilizadas;
- transiciones lambda utilizadas.

La simulación completa, el modo paso a paso, el historial, las tablas y el diagrama consumen la misma traza. No hay un segundo algoritmo de simulación en la interfaz; por tanto, avanzar visualmente no puede producir un resultado distinto del reconocimiento completo.

El paso cero representa:

- el estado inicial en AFD;
- la clausura lambda del estado inicial en AFND.

## 8. Representación SVG interactiva

El diagrama se genera a partir de la definición normalizada:

- círculo para cada estado;
- doble círculo para estados finales;
- flecha independiente para el inicial;
- arco dirigido por cada par origen-destino;
- agrupación de etiquetas cuando varios símbolos comparten arco;
- curva especial para bucles y transiciones en sentidos opuestos.

Los estados pueden moverse mediante arrastre o con las flechas del teclado. Las coordenadas se limitan al lienzo y se almacenan en `localStorage` usando una clave derivada de la definición. El botón de reordenación elimina la disposición guardada y recupera la distribución automática. La disposición y el resaltado visibles pueden descargarse como un SVG vectorial autónomo para incorporarlo a la memoria.

Durante la reproducción:

- los estados del macroestado actual se resaltan en naranja;
- los arcos cuyos identificadores aparecen en el paso se resaltan con mayor grosor;
- las transiciones lambda se tratan igual que las ordinarias.

La representación es deliberadamente SVG y no depende de una biblioteca de grafos. Esto reduce el tamaño, evita introducir otro modelo de datos y permite reutilizar directamente los identificadores de la traza.

## 9. Interfaz y experiencia de uso

El flujo de la página es:

1. definición manual, fichero o corpus;
2. detalle técnico validado;
3. escenario de simulación con controles, diagrama e historial.

El diagrama se sitúa junto a los controles de reproducción para que la ejecución pueda seguirse directamente sobre el autómata. En escritorio se mantiene visible mientras avanza el historial; en móvil el lienzo centra automáticamente el estado o macroestado activo. Sobre el SVG se muestran el paso, el símbolo consumido y el resultado provisional. El color distingue el estado de la ejecución: naranja mientras continúa, verde para la configuración aceptada y rojo para la rechazada. Cuando una transición ausente conduce a `∅`, se conserva en rojo la última configuración existente para mostrar exactamente dónde murió la ejecución.

Las tablas se mantienen como comprobación precisa, pero el diagrama es la representación principal. Los errores aparecen junto al editor y no sustituyen silenciosamente el último autómata válido. Para mejorar la fluidez se eliminaron desenfoques de fondo y sombras SVG costosas, se redujeron repintados y el componente gráfico utiliza detección de cambios `OnPush`.

La disposición de los estados, el editor y la simulación permanecen completamente locales. No existe backend ni se transmite el contenido de los ficheros.

## 10. Corpus de pruebas

El corpus canónico se encuentra en `src/app/features/practice-2/examples/`. Un script lo copia a `/automata/` durante la construcción y genera un manifiesto y un índice descargable.

Los casos cubren:

- AFD parcial y estado muerto;
- AFD completo de paridad;
- AFND con destinos múltiples;
- ciclos lambda;
- aceptación de la cadena vacía;
- caracteres escapados y Unicode;
- no determinismo ilegal en AFD;
- estados desconocidos;
- símbolos de longitud incorrecta;
- fichero sin terminador `FIN`.

La tabla completa de entradas y resultados se encuentra en [Corpus de pruebas](./corpus.md).

## 11. Verificación automatizada

La suite incluye pruebas de:

- literales y secuencias de escape;
- parser y diagnósticos con línea;
- validación y normalización;
- serialización y lectura posterior;
- estado muerto del AFD;
- macroestados AFND;
- clausuras lambda y ciclos;
- corpus válido e inválido;
- componente Angular;
- diagrama SVG y resaltado de arcos.

La integración continua ejecuta:

```bash
npm ci
npm test -- --watch=false
npm run site:build
```

`site:build` regenera corpus, figuras, TypeDoc, VitePress y la aplicación Angular.

## 12. Decisiones y límites

### Decisiones

- TypeScript fue autorizado expresamente para la entrega.
- La lógica permanece pura y Angular actúa como coordinador.
- El AFND se simula por macroestados, no enumerando caminos separados.
- La ausencia de transición AFD se representa mediante `∅` sin exigir un estado artificial en el fichero.
- La entrada manual utiliza el mismo formato textual que los ficheros, evitando dos modelos de edición incompatibles.

### Límites conscientes

- El posicionamiento automático prioriza claridad general, no minimización óptima de cruces, que es un problema distinto y costoso.
- Para grafos densos puede ser conveniente arrastrar algunos estados.
- Los identificadores de estado son alfanuméricos, de acuerdo con el enunciado y el parser implementado.

## 13. Despliegue

La solución es estática y se despliega desde `main` mediante Vercel:

- portal: `https://practica-1-amc.vercel.app/`;
- Práctica 1: `/practica-1`;
- Práctica 2: `/practica-2`;
- documentación: `/documentacion/`;
- corpus descargable: `/automata/`.

Las reescrituras de Vercel permiten abrir directamente las rutas Angular sin recibir un error 404.

## 14. Conclusión

La implementación cubre el ciclo completo solicitado: lectura, validación, construcción, simulación, inspección y representación gráfica de AFD y AFND. La separación entre núcleo y presentación, la traza común y el corpus automatizado permiten justificar el comportamiento y mantener la práctica verificable.
