import { createFiniteAutomaton } from './automata';
import { AutomatonParseError, parseAutomaton } from './automaton-parser';
import { AUTOMATON_CORPUS } from './example-corpus';

describe('AUTOMATON_CORPUS', () => {
  it('parses every valid example and obtains the documented recognition result', () => {
    const validExamples = AUTOMATON_CORPUS.filter(({ expectation }) => expectation === 'valid');

    expect(validExamples.length).toBeGreaterThanOrEqual(7);
    for (const example of validExamples) {
      const process = createFiniteAutomaton(parseAutomaton(example.source));
      expect(process.recognize(example.sampleInput ?? ''), example.id).toBe(
        example.expectedAccepted,
      );
    }
  });

  it('rejects every deliberately invalid example with a useful parser error', () => {
    const invalidExamples = AUTOMATON_CORPUS.filter(({ expectation }) => expectation === 'invalid');

    expect(invalidExamples.length).toBeGreaterThanOrEqual(4);
    for (const example of invalidExamples) {
      expect(() => parseAutomaton(example.source), example.id).toThrow(AutomatonParseError);
    }
  });

  it('round-trips every valid example through the normalized serializer', () => {
    for (const example of AUTOMATON_CORPUS.filter(({ expectation }) => expectation === 'valid')) {
      const original = createFiniteAutomaton(parseAutomaton(example.source));
      const reparsed = createFiniteAutomaton(parseAutomaton(original.toString()));

      expect(reparsed.definition, example.id).toEqual(original.definition);
    }
  });

  it('uses unique ids and filenames', () => {
    expect(new Set(AUTOMATON_CORPUS.map(({ id }) => id)).size).toBe(AUTOMATON_CORPUS.length);
    expect(new Set(AUTOMATON_CORPUS.map(({ filename }) => filename)).size).toBe(
      AUTOMATON_CORPUS.length,
    );
  });
});
