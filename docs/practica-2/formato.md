# Formato de ficheros de autómatas

## Estructura general

```text
TIPO: AFD | AFND
ESTADOS: estado [estado...]
INICIAL: estado
FINALES: [estado...]
TRANSICIONES:
origen 'símbolo' destino [destino...]
[TRANSICIONES LAMBDA:]
[origen destino [destino...]]
FIN
```

Las líneas vacías se ignoran. Se admiten finales de línea LF y CRLF y una marca BOM inicial de UTF-8.

## Cabeceras

Las cabeceras deben aparecer en este orden:

1. `TIPO:`;
2. `ESTADOS:`;
3. `INICIAL:`;
4. `FINALES:`;
5. `TRANSICIONES:`.

`TRANSICIONES LAMBDA:` es opcional, solo puede aparecer una vez y únicamente en un AFND. `FIN` cierra el fichero; no se permite contenido posterior.

## Estados

Los identificadores son alfanuméricos:

```text
q0
Estado12
7
```

No se admiten espacios, guiones ni signos dentro del identificador. Los estados deben declararse antes de usarse como iniciales, finales, orígenes o destinos.

`FINALES:` puede quedar vacío:

```text
FINALES:
```

## Transiciones ordinarias

### AFD

Cada fila tiene exactamente un destino:

```text
q0 'a' q1
```

No pueden existir dos filas con el mismo origen y símbolo ni transiciones lambda.

No es obligatorio declarar una transición para cada símbolo. Una transición ausente lleva al estado muerto implícito `∅`.

### AFND

Una fila puede tener varios destinos:

```text
q0 'a' q0 q1 q2
```

También pueden repetirse el origen y símbolo en varias filas. La normalización fusiona sus destinos y elimina duplicados.

## Transiciones lambda

No incluyen símbolo:

```text
TRANSICIONES LAMBDA:
q0 q1
q1 q0 q2
```

La segunda fila crea destinos hacia `q0` y `q2`. Los ciclos son válidos; el simulador utiliza un conjunto de visitados para terminar la clausura.

## Literales de símbolo

Todo símbolo aparece entre comillas simples y representa exactamente un carácter Unicode.

| Literal | Símbolo consumido |
| ------- | ----------------- |
| `'a'`   | letra `a`         |
| `'ñ'`   | letra `ñ`         |
| `' '`   | espacio           |
| `'\n'`  | salto de línea    |
| `'\r'`  | retorno de carro  |
| `'\t'`  | tabulador         |
| `'\0'`  | carácter nulo     |
| `'\''`  | comilla simple    |
| `'\\'`  | barra inversa     |

No se aceptan escapes desconocidos ni cadenas de varios caracteres:

```text
q0 'ab' q1       # inválido
q0 '\x' q1       # inválido
```

Los comentarios no forman parte del formato; las anotaciones anteriores solo ilustran el error y no deben copiarse a un fichero real.

## Ejemplo AFD

```text
TIPO: AFD
ESTADOS: par impar
INICIAL: par
FINALES: par
TRANSICIONES:
par '0' par
par '1' impar
impar '0' impar
impar '1' par
FIN
```

Acepta las cadenas binarias con una cantidad par de unos.

## Ejemplo AFND con lambda

```text
TIPO: AFND
ESTADOS: q0 q1 q2
INICIAL: q0
FINALES: q2
TRANSICIONES:
q2 'a' q2
TRANSICIONES LAMBDA:
q0 q1
q1 q0 q2
FIN
```

La cadena vacía se acepta porque la clausura lambda inicial contiene `q2`. El ciclo `q0 → q1 → q0` no produce un recorrido infinito.

## Serialización normalizada

La descarga normalizada mantiene el mismo formato. Antes de escribir:

- fusiona transiciones AFND equivalentes;
- elimina destinos repetidos;
- conserva el orden de declaración de los estados;
- vuelve a escapar símbolos especiales;
- añade `FIN`.

Se garantiza que el resultado puede analizarse de nuevo y produce la misma definición normalizada.
