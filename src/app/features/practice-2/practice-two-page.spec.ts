import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PracticeTwoPage } from './practice-two-page';

function fileSelectionEvent(sourceText: string, fileName = 'automata.txt'): Event {
  const file = new File([sourceText], fileName);
  return { target: { files: [file], value: fileName } } as unknown as Event;
}

describe('PracticeTwoPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PracticeTwoPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('starts with a valid AFD and renders both input methods', async () => {
    const fixture = TestBed.createComponent(PracticeTwoPage);
    await fixture.whenStable();

    const page = fixture.componentInstance;
    const host = fixture.nativeElement as HTMLElement;

    expect(page.automaton?.definition.type).toBe('AFD');
    expect(host.querySelector('input[type="file"]')).not.toBeNull();
    expect(host.querySelector('#automaton-source')).not.toBeNull();
    expect(host.querySelector('#input-string')).not.toBeNull();
    expect(host.textContent).toContain('Simular de una vez');
    expect(host.textContent).toContain('Iniciar paso a paso');
  });

  it('loads the AFND example and exposes its lambda transitions', () => {
    const fixture = TestBed.createComponent(PracticeTwoPage);
    const page = fixture.componentInstance;

    page.loadExample('AFND');

    expect(page.automaton?.definition.type).toBe('AFND');
    expect(page.automaton?.definition.lambdaTransitions).toHaveLength(2);
    expect(page.parseError).toBeUndefined();
  });

  it('simulates the same trace completely or step by step', () => {
    const fixture = TestBed.createComponent(PracticeTwoPage);
    const page = fixture.componentInstance;
    page.inputText = '01';

    page.simulateAll();
    expect(page.trace?.accepted).toBe(true);
    expect(page.visibleStepIndex).toBe(2);
    expect(page.isSimulationComplete).toBe(true);

    page.startStepSimulation();
    expect(page.visibleStepIndex).toBe(0);
    expect(page.currentStep?.afterStates).toEqual(['q0']);
    page.nextStep();
    expect(page.visibleStepIndex).toBe(1);
    page.nextStep();
    expect(page.currentStep?.afterStates).toEqual(['q3']);
    expect(page.isSimulationComplete).toBe(true);
    page.previousStep();
    expect(page.visibleStepIndex).toBe(1);
  });

  it('shows every step directly on the automaton diagram', async () => {
    const fixture = TestBed.createComponent(PracticeTwoPage);
    const page = fixture.componentInstance;
    page.inputText = '01';
    page.startStepSimulation();
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('.execution-status')?.textContent).toContain('Estado inicial');
    expect(
      [...host.querySelectorAll('.state-node-active title')].map((node) => node.textContent),
    ).toEqual(['q0']);
    expect(host.querySelectorAll('.transition-edge-active')).toHaveLength(0);

    (host.querySelector('.next-button') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(page.visibleStepIndex).toBe(1);
    expect(host.querySelector('.execution-status')?.textContent).toContain("Consumir '0'");
    expect(
      [...host.querySelectorAll('.state-node-active title')].map((node) => node.textContent),
    ).toEqual(['q1']);
    expect(host.querySelectorAll('.transition-edge-active')).toHaveLength(1);

    (host.querySelector('.next-button') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(page.simulationOutcome).toBe('accepted');
    expect(host.querySelector('.state-node-accepted title')?.textContent).toBe('q3');
    expect(host.querySelectorAll('.transition-edge-accepted')).toHaveLength(1);
  });

  it('marks the last existing state in red when the automaton dies in the empty set', async () => {
    const fixture = TestBed.createComponent(PracticeTwoPage);
    const page = fixture.componentInstance;
    page.inputText = '00';
    page.simulateAll();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(page.trace?.accepted).toBe(false);
    expect(page.currentStep?.afterStates).toEqual([]);
    expect(page.rejectedDiagramStates).toEqual(['q1']);
    expect(host.querySelector('.state-node-rejected title')?.textContent).toBe('q1');
    expect(host.querySelectorAll('.transition-edge-rejected')).toHaveLength(0);
    expect(host.querySelector('.macrostate-rejected')?.textContent).toContain('∅');
  });

  it('reports invalid manual input without replacing the active automaton', () => {
    const fixture = TestBed.createComponent(PracticeTwoPage);
    const page = fixture.componentInstance;
    const previousAutomaton = page.automaton;

    page.onSourceChanged('TIPO: INVALIDO');
    page.buildAutomaton();

    expect(page.parseError).toContain('debe ser AFD o AFND');
    expect(page.automaton).toBe(previousAutomaton);
    expect(page.isSourceDirty).toBe(true);
  });

  it('loads valid and invalid cases from the downloadable corpus', () => {
    const fixture = TestBed.createComponent(PracticeTwoPage);
    const page = fixture.componentInstance;
    const escaped = page.corpus.find(({ id }) => id === 'afnd-simbolos-escapados');
    const invalid = page.corpus.find(({ id }) => id === 'invalido-estado-desconocido');

    expect(escaped).toBeDefined();
    expect(invalid).toBeDefined();

    page.loadCorpusExample(escaped!);
    expect(page.automaton?.recognize(page.inputText)).toBe(true);
    expect(page.sourceName).toBe('AFND con símbolos escapados');

    const previousAutomaton = page.automaton;
    page.loadCorpusExample(invalid!);
    expect(page.parseError).toContain('destino no declarado q2');
    expect(page.automaton).toBe(previousAutomaton);
    expect(page.corpusDownloadUrl(invalid!)).toBe('/automata/invalido-estado-desconocido.txt');
  });

  it('loads and builds a selected text file', async () => {
    const fixture = TestBed.createComponent(PracticeTwoPage);
    const page = fixture.componentInstance;
    const source = `TIPO: AFD
ESTADOS: s f
INICIAL: s
FINALES: f
TRANSICIONES:
s 'x' f
FIN`;

    await page.onFileSelected(fileSelectionEvent(source, 'simple.txt'));

    expect(page.sourceName).toBe('simple.txt');
    expect(page.automaton?.definition.initialState).toBe('s');
    expect(page.automaton?.recognize('x')).toBe(true);
  });
});
