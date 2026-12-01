import afdBasicSource from '../examples/afd-basico.txt?raw';
import afdImplicitDeadStateSource from '../examples/afd-estado-muerto-implicito.txt?raw';
import afdParitySource from '../examples/afd-paridad-binaria.txt?raw';
import afndBasicSource from '../examples/afnd-basico.txt?raw';
import afndLambdaCycleSource from '../examples/afnd-ciclo-lambda.txt?raw';
import afndMultipleDestinationsSource from '../examples/afnd-destinos-multiples.txt?raw';
import afndEscapedSymbolsSource from '../examples/afnd-simbolos-escapados.txt?raw';
import invalidNondeterministicAfdSource from '../examples/invalido-afd-no-determinista.txt?raw';
import invalidUnknownStateSource from '../examples/invalido-estado-desconocido.txt?raw';
import invalidMultipleSymbolSource from '../examples/invalido-simbolo-multiple.txt?raw';
import invalidMissingEndSource from '../examples/invalido-sin-fin.txt?raw';

export type CorpusExpectation = 'valid' | 'invalid';

/** Curated definition used by the interface, tests, documentation and downloadable corpus. */
export interface AutomatonCorpusExample {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly filename: string;
  readonly expectation: CorpusExpectation;
  readonly source: string;
  readonly sampleInput?: string;
  readonly expectedAccepted?: boolean;
}

/** Valid and deliberately invalid cases covering the parser and both simulators. */
export const AUTOMATON_CORPUS: readonly AutomatonCorpusExample[] = [
  {
    id: 'afd-basico',
    title: 'AFD básico',
    description: 'Ejemplo pequeño con transiciones ausentes y dos estados finales.',
    filename: 'afd-basico.txt',
    expectation: 'valid',
    source: afdBasicSource,
    sampleInput: '01',
    expectedAccepted: true,
  },
  {
    id: 'afd-paridad-binaria',
    title: 'AFD de paridad',
    description: 'Acepta cadenas binarias con una cantidad par de unos.',
    filename: 'afd-paridad-binaria.txt',
    expectation: 'valid',
    source: afdParitySource,
    sampleInput: '1011',
    expectedAccepted: false,
  },
  {
    id: 'afd-estado-muerto-implicito',
    title: 'AFD con estado muerto implícito',
    description: 'Permite comprobar el salto al conjunto vacío cuando falta una transición.',
    filename: 'afd-estado-muerto-implicito.txt',
    expectation: 'valid',
    source: afdImplicitDeadStateSource,
    sampleInput: 'aba',
    expectedAccepted: false,
  },
  {
    id: 'afnd-basico',
    title: 'AFND básico',
    description: 'Combina destinos múltiples, macroestados y clausuras lambda.',
    filename: 'afnd-basico.txt',
    expectation: 'valid',
    source: afndBasicSource,
    sampleInput: '11',
    expectedAccepted: true,
  },
  {
    id: 'afnd-ciclo-lambda',
    title: 'AFND con ciclo lambda',
    description: 'La clausura alcanza un estado final sin quedar atrapada en el ciclo.',
    filename: 'afnd-ciclo-lambda.txt',
    expectation: 'valid',
    source: afndLambdaCycleSource,
    sampleInput: '',
    expectedAccepted: true,
  },
  {
    id: 'afnd-destinos-multiples',
    title: 'AFND con múltiples destinos',
    description: 'Una sola transición genera un macroestado con tres estados.',
    filename: 'afnd-destinos-multiples.txt',
    expectation: 'valid',
    source: afndMultipleDestinationsSource,
    sampleInput: 'ab',
    expectedAccepted: true,
  },
  {
    id: 'afnd-simbolos-escapados',
    title: 'AFND con símbolos escapados',
    description: 'Cubre espacio, salto de línea, tabulador, comilla, barra inversa y Unicode.',
    filename: 'afnd-simbolos-escapados.txt',
    expectation: 'valid',
    source: afndEscapedSymbolsSource,
    sampleInput: " \n\t'\\ñ",
    expectedAccepted: true,
  },
  {
    id: 'invalido-afd-no-determinista',
    title: 'Inválido: AFD no determinista',
    description: 'Un AFD no puede asociar dos destinos al mismo estado y símbolo.',
    filename: 'invalido-afd-no-determinista.txt',
    expectation: 'invalid',
    source: invalidNondeterministicAfdSource,
  },
  {
    id: 'invalido-estado-desconocido',
    title: 'Inválido: estado desconocido',
    description: 'Una transición apunta a un estado no declarado.',
    filename: 'invalido-estado-desconocido.txt',
    expectation: 'invalid',
    source: invalidUnknownStateSource,
  },
  {
    id: 'invalido-simbolo-multiple',
    title: 'Inválido: símbolo múltiple',
    description: 'Cada transición debe consumir exactamente un símbolo.',
    filename: 'invalido-simbolo-multiple.txt',
    expectation: 'invalid',
    source: invalidMultipleSymbolSource,
  },
  {
    id: 'invalido-sin-fin',
    title: 'Inválido: falta FIN',
    description: 'Comprueba el diagnóstico de un fichero incompleto.',
    filename: 'invalido-sin-fin.txt',
    expectation: 'invalid',
    source: invalidMissingEndSource,
  },
];

export const DEFAULT_AFD_EXAMPLE = AUTOMATON_CORPUS[0];
export const DEFAULT_AFND_EXAMPLE = AUTOMATON_CORPUS[3];
