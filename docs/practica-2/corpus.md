# Corpus de pruebas

El corpus contiene casos válidos y entradas deliberadamente incorrectas. Puede cargarse desde la interfaz o descargarse desde:

- [Índice del corpus](https://practica-1-amc.vercel.app/automata/README.txt)
- [Manifiesto JSON](https://practica-1-amc.vercel.app/automata/manifest.json)

Los ficheros canónicos residen en `src/app/features/practice-2/examples/`. `npm run corpus:build` los copia a `public/automata/` y genera los dos índices anteriores.

## Casos válidos

| Fichero                                                                                                         | Cobertura                                    | Cadena de referencia           | Resultado |
| --------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------------ | --------- |
| [`afd-basico.txt`](https://practica-1-amc.vercel.app/automata/afd-basico.txt)                                   | AFD parcial y dos finales                    | `01`                           | Aceptada  |
| [`afd-paridad-binaria.txt`](https://practica-1-amc.vercel.app/automata/afd-paridad-binaria.txt)                 | AFD completo y bucles                        | `1011`                         | Rechazada |
| [`afd-estado-muerto-implicito.txt`](https://practica-1-amc.vercel.app/automata/afd-estado-muerto-implicito.txt) | Transición ausente hacia `∅`                 | `aba`                          | Rechazada |
| [`afnd-basico.txt`](https://practica-1-amc.vercel.app/automata/afnd-basico.txt)                                 | Macroestados, varios destinos y lambda       | `11`                           | Aceptada  |
| [`afnd-ciclo-lambda.txt`](https://practica-1-amc.vercel.app/automata/afnd-ciclo-lambda.txt)                     | Ciclo lambda y cadena vacía                  | `ε`                            | Aceptada  |
| [`afnd-destinos-multiples.txt`](https://practica-1-amc.vercel.app/automata/afnd-destinos-multiples.txt)         | Tres destinos en una fila                    | `ab`                           | Aceptada  |
| [`afnd-simbolos-escapados.txt`](https://practica-1-amc.vercel.app/automata/afnd-simbolos-escapados.txt)         | Espacio, LF, tabulador, comilla, barra y `ñ` | secuencia de los seis símbolos | Aceptada  |

## Casos inválidos

| Fichero                                                                                                           | Error esperado                                       |
| ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| [`invalido-afd-no-determinista.txt`](https://practica-1-amc.vercel.app/automata/invalido-afd-no-determinista.txt) | Un AFD declara varios destinos para el mismo símbolo |
| [`invalido-estado-desconocido.txt`](https://practica-1-amc.vercel.app/automata/invalido-estado-desconocido.txt)   | Una transición apunta a `q2`, que no está declarado  |
| [`invalido-simbolo-multiple.txt`](https://practica-1-amc.vercel.app/automata/invalido-simbolo-multiple.txt)       | El literal `'ab'` contiene dos símbolos              |
| [`invalido-sin-fin.txt`](https://practica-1-amc.vercel.app/automata/invalido-sin-fin.txt)                         | Falta el terminador `FIN`                            |

## Verificación automatizada

La suite recorre el catálogo completo:

1. analiza todos los casos válidos;
2. construye el simulador adecuado;
3. comprueba la cadena y resultado documentados;
4. serializa y vuelve a analizar cada definición;
5. exige que todos los casos inválidos lancen `AutomatonParseError`;
6. comprueba que identificadores y nombres de fichero sean únicos.

Esto evita que el corpus se convierta en documentación desactualizada respecto a la implementación.

## Añadir un caso

1. Crear el `.txt` en `src/app/features/practice-2/examples/`.
2. Registrarlo en `core/example-corpus.ts`.
3. Indicar entrada y resultado esperado si es válido.
4. Ejecutar:

```bash
npm test -- --watch=false
npm run corpus:build
```

5. Actualizar esta tabla si el caso aporta una categoría nueva.
