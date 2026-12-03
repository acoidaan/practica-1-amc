# Guía de uso — Práctica 2

## Abrir el simulador

La versión publicada se encuentra en:

[https://practica-1-amc.vercel.app/practica-2](https://practica-1-amc.vercel.app/practica-2)

Para ejecutarla localmente:

```bash
npm install
npm start
```

Después se abre `http://localhost:4200/practica-2`.

## 1. Elegir o introducir un autómata

Hay cuatro formas de preparar la definición:

- **Ejemplo AFD**: carga el ejemplo determinista inicial.
- **Ejemplo AFND**: carga un caso con macroestados y lambda.
- **Cargar fichero**: selecciona un `.txt` local.
- **Corpus de pruebas completo**: permite cargar o descargar casos válidos e inválidos.

También puede escribirse directamente en el editor. Tras modificarlo aparece **Cambios sin aplicar**. El botón **Validar y construir** comprueba la definición y, si es válida, sustituye el autómata activo.

Si la definición es incorrecta, se muestra un diagnóstico y se conserva el último autómata válido para no perder una simulación por un error de edición.

## 2. Interpretar el diagrama

El diagrama se encuentra dentro del escenario de simulación, inmediatamente debajo del campo de entrada y de sus botones. De esta forma, los controles de reproducción y el autómata permanecen juntos. En escritorio el escenario visual se mantiene visible mientras se consulta el historial; en pantallas pequeñas el lienzo centra automáticamente los estados activos y permite desplazamiento horizontal.

El dibujo muestra:

- círculo: estado ordinario;
- doble círculo: estado final;
- flecha con la palabra `inicio`: estado inicial;
- arco dirigido: transición;
- `λ`: transición que no consume entrada;
- estado naranja: configuración actual;
- arco naranja: transición usada en el paso visible.

### Reorganizar estados

Se puede:

- arrastrar un estado con ratón, lápiz o pantalla táctil;
- enfocarlo con el teclado y moverlo con las flechas;
- pulsar **Reordenar automáticamente** para restaurar la distribución inicial.

Las posiciones se guardan en el navegador para cada definición concreta. **Descargar SVG** exporta la disposición actual, incluidos los estados y arcos resaltados, como una imagen vectorial autónoma adecuada para la memoria.

## 3. Consultar el detalle técnico

El resumen validado presenta:

- número de estados;
- estado inicial;
- estados finales;
- alfabeto inferido;
- transiciones ordinarias;
- transiciones lambda en AFND.

Durante el paso a paso, las mismas filas utilizadas por la ejecución se resaltan. Las tablas son una comprobación exacta del diagrama, no una simulación independiente.

## 4. Introducir la cadena

El campo **Cadena a reconocer** admite cualquier secuencia de símbolos, incluida la cadena vacía.

Los espacios, saltos de línea y tabuladores escritos en el campo son símbolos reales. No deben escribirse como `\n` o `\t` salvo que el autómata deba consumir literalmente una barra y una letra.

Al cambiar la cadena se limpia el resultado anterior.

## 5. Simular de una vez

**Simular de una vez** calcula la traza y muestra directamente:

- configuración final;
- historial completo;
- resultado `ACEPTADA` o `RECHAZADA`;
- estados y arcos correspondientes al último paso.

La cadena se acepta si la configuración final contiene al menos un estado final. Mientras la ejecución está en curso, la configuración y los arcos utilizados se muestran en naranja. Al terminar:

- una configuración aceptada y su última transición se muestran en verde;
- una configuración rechazada y su última transición se muestran en rojo;
- si el autómata cae en `∅`, se colorean en rojo los estados desde los que se intentó consumir el símbolo que no tenía salida.

## 6. Simular paso a paso

**Iniciar paso a paso** desplaza la vista hasta el escenario visual y muestra la configuración inicial:

- estado inicial en un AFD;
- clausura lambda inicial en un AFND.

Sobre el propio dibujo aparecen el símbolo consumido, el número de paso, el resultado provisional y los controles. Los estados y arcos naranjas cambian al avanzar, por lo que toda la ejecución puede seguirse sin abandonar el autómata.

Los controles permiten:

- **Siguiente**: consumir el próximo símbolo;
- **Anterior**: revisar el paso anterior;
- **Reiniciar**: volver a la configuración inicial.

En AFND, cada entrada del historial distingue el movimiento directo de la configuración posterior a la clausura lambda.

## 7. Descargar el autómata normalizado

**Descargar normalizado** genera un fichero limpio y válido:

- destinos repetidos eliminados;
- transiciones equivalentes fusionadas;
- símbolos escapados correctamente;
- terminador `FIN` incluido.

El fichero descargado puede cargarse de nuevo sin pérdida de información.

## 8. Utilizar el corpus

Cada elemento del corpus tiene dos acciones:

1. pulsar su tarjeta para cargarlo en el editor;
2. pulsar `↓` para descargar el `.txt`.

Los casos inválidos están identificados expresamente y deben producir un error. No son fallos del corpus.

También puede descargarse el [índice completo](https://practica-1-amc.vercel.app/automata/README.txt).

## 9. Diagnósticos frecuentes

### «Falta la línea FIN»

Añadir `FIN` después de la última transición.

### «El estado … no está declarado»

Incluir el estado en `ESTADOS:` o corregir su identificador.

### «Debe consumir exactamente un símbolo»

Cada literal de transición representa un único carácter. `'ab'` no es válido.

### «Un AFD necesita exactamente un destino»

Usar un único destino o declarar el autómata como `AFND` si el no determinismo es intencionado.

### El autómata cae en `∅`

No existe una transición para el estado y símbolo actuales. En un AFD esto equivale a entrar en un estado muerto implícito.

## 10. Construcción y pruebas

```bash
npm test -- --watch=false
npm run site:build
```

El segundo comando genera la aplicación, la documentación, la referencia API y el corpus descargable.
