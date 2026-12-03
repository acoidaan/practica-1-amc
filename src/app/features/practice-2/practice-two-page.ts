import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { downloadTextFile } from '../../browser/download-file';
import { AutomatonDiagram } from './components/automaton-diagram/automaton-diagram';
import { createFiniteAutomaton } from './core/automata';
import { AutomatonParseError, parseAutomaton } from './core/automaton-parser';
import {
  AUTOMATON_CORPUS,
  DEFAULT_AFD_EXAMPLE,
  DEFAULT_AFND_EXAMPLE,
  type AutomatonCorpusExample,
} from './core/example-corpus';
import type {
  AutomatonProcess,
  InputSymbol,
  SimulationStep,
  SimulationTrace,
  StateId,
} from './core/models';
import { formatSymbolLiteral } from './core/symbol-literal';

type ExampleType = 'AFD' | 'AFND';
type SimulationMode = 'full' | 'step';
type SimulationOutcome = 'accepted' | 'rejected';

/** Complete browser coordinator for loading, validating and simulating Practice 2 automata. */
@Component({
  selector: 'app-practice-two-page',
  imports: [AutomatonDiagram, FormsModule, RouterLink],
  styleUrl: './practice-two-page.css',
  templateUrl: './practice-two-page.html',
})
export class PracticeTwoPage {
  @ViewChild('executionStage') private executionStage?: ElementRef<HTMLElement>;

  readonly corpus = AUTOMATON_CORPUS;
  sourceText = DEFAULT_AFD_EXAMPLE.source;
  sourceName = DEFAULT_AFD_EXAMPLE.title;
  isSourceDirty = false;
  parseError: string | undefined = undefined;
  automaton: AutomatonProcess | undefined = createFiniteAutomaton(
    parseAutomaton(DEFAULT_AFD_EXAMPLE.source),
  );

  inputText = '';
  trace: SimulationTrace | undefined = undefined;
  simulationMode: SimulationMode = 'full';
  visibleStepIndex = -1;

  get alphabet(): readonly InputSymbol[] {
    return [...new Set(this.automaton?.definition.transitions.map(({ symbol }) => symbol) ?? [])];
  }

  get currentStep(): SimulationStep | undefined {
    return this.trace?.steps[this.visibleStepIndex];
  }

  get visibleSteps(): readonly SimulationStep[] {
    if (this.trace === undefined || this.visibleStepIndex < 0) return [];
    return this.trace.steps.slice(0, this.visibleStepIndex + 1);
  }

  get isSimulationComplete(): boolean {
    return this.trace !== undefined && this.visibleStepIndex === this.trace.steps.length - 1;
  }

  get canAdvance(): boolean {
    return this.trace !== undefined && this.visibleStepIndex < this.trace.steps.length - 1;
  }

  get canGoBack(): boolean {
    return this.trace !== undefined && this.visibleStepIndex > 0;
  }

  get simulationOutcome(): SimulationOutcome | undefined {
    if (!this.isSimulationComplete || this.trace === undefined) return undefined;
    return this.trace.accepted ? 'accepted' : 'rejected';
  }

  get rejectedDiagramStates(): readonly StateId[] {
    if (this.simulationOutcome !== 'rejected' || this.currentStep === undefined) return [];
    return this.currentStep.afterStates.length > 0
      ? this.currentStep.afterStates
      : this.currentStep.beforeStates;
  }

  onSourceChanged(sourceText: string): void {
    this.sourceText = sourceText;
    this.sourceName = 'Entrada manual';
    this.isSourceDirty = true;
    this.parseError = undefined;
  }

  loadExample(type: ExampleType): void {
    this.loadCorpusExample(type === 'AFD' ? DEFAULT_AFD_EXAMPLE : DEFAULT_AFND_EXAMPLE);
  }

  loadCorpusExample(example: AutomatonCorpusExample): void {
    this.sourceText = example.source;
    this.sourceName = example.title;
    this.inputText = example.sampleInput ?? '';
    this.isSourceDirty = true;
    this.buildAutomaton();
  }

  corpusDownloadUrl(example: AutomatonCorpusExample): string {
    return `/automata/${example.filename}`;
  }

  async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file === undefined) return;

    try {
      this.sourceText = await file.text();
      this.sourceName = file.name;
      this.buildAutomaton();
    } catch {
      this.parseError = `No se pudo leer el fichero ${file.name}.`;
    } finally {
      input.value = '';
    }
  }

  buildAutomaton(): void {
    try {
      const definition = parseAutomaton(this.sourceText);
      this.automaton = createFiniteAutomaton(definition);
      this.parseError = undefined;
      this.isSourceDirty = false;
      this.clearSimulation();
    } catch (error) {
      this.parseError =
        error instanceof AutomatonParseError || error instanceof Error
          ? error.message
          : 'No se pudo interpretar el autómata.';
    }
  }

  downloadAutomaton(): void {
    if (this.automaton === undefined) return;
    const suffix = this.automaton.definition.type.toLowerCase();
    downloadTextFile(`automata-${suffix}.txt`, this.automaton.toString());
  }

  simulateAll(): void {
    if (this.automaton === undefined) return;
    this.trace = this.automaton.simulate(this.inputText);
    this.simulationMode = 'full';
    this.visibleStepIndex = this.trace.steps.length - 1;
    this.revealExecution();
  }

  startStepSimulation(): void {
    if (this.automaton === undefined) return;
    this.trace = this.automaton.simulate(this.inputText);
    this.simulationMode = 'step';
    this.visibleStepIndex = 0;
    this.revealExecution();
  }

  nextStep(): void {
    if (this.canAdvance) this.visibleStepIndex += 1;
  }

  previousStep(): void {
    if (this.canGoBack) this.visibleStepIndex -= 1;
  }

  restartSimulation(): void {
    if (this.trace !== undefined) this.visibleStepIndex = 0;
  }

  clearSimulation(): void {
    this.trace = undefined;
    this.visibleStepIndex = -1;
  }

  isSymbolTransitionActive(id: string): boolean {
    return this.currentStep?.transitionIds.includes(id) ?? false;
  }

  isLambdaTransitionActive(id: string): boolean {
    return this.currentStep?.lambdaTransitionIds.includes(id) ?? false;
  }

  formatStates(states: readonly StateId[]): string {
    if (states.length === 0) return '∅';
    if (this.automaton?.definition.type === 'AFD' && states.length === 1) return states[0];
    return `{ ${states.join(', ')} }`;
  }

  formatSymbol(symbol: InputSymbol | null): string {
    return symbol === null ? 'Inicio' : formatSymbolLiteral(symbol);
  }

  stepDescription(step: SimulationStep): string {
    if (step.symbol === null) {
      return this.automaton?.definition.type === 'AFND'
        ? 'Clausura lambda del estado inicial'
        : 'Estado inicial';
    }
    return `Consumir ${formatSymbolLiteral(step.symbol)}`;
  }

  private revealExecution(): void {
    requestAnimationFrame(() => {
      this.executionStage?.nativeElement.scrollIntoView?.({ block: 'start' });
    });
  }
}
