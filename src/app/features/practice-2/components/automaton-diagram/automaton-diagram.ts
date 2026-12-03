import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnChanges,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import type { NormalizedAutomatonDefinition, StateId } from '../../core/models';
import { formatSymbolLiteral } from '../../core/symbol-literal';

interface DiagramPoint {
  readonly x: number;
  readonly y: number;
}

interface MutableDiagramPoint {
  x: number;
  y: number;
}

interface DiagramEdge {
  readonly id: string;
  readonly from: StateId;
  readonly to: StateId;
  readonly labels: readonly string[];
  readonly transitionIds: readonly string[];
  readonly lambdaTransitionIds: readonly string[];
}

interface DragState {
  readonly pointerId: number;
  readonly state: StateId;
  readonly offsetX: number;
  readonly offsetY: number;
}

type DiagramOutcome = 'accepted' | 'rejected';

const VIEW_WIDTH = 900;
const VIEW_HEIGHT = 560;
const NODE_RADIUS = 31;
const X_MARGIN = 62;
const Y_MARGIN = 66;

/** Interactive SVG representation shared by full and step-by-step simulation. */
@Component({
  selector: 'app-automaton-diagram',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './automaton-diagram.css',
  templateUrl: './automaton-diagram.html',
})
export class AutomatonDiagram implements OnChanges, AfterViewInit {
  @ViewChild('diagramSvg') private diagramSvg?: ElementRef<SVGSVGElement>;
  @ViewChild('canvasFrame') private canvasFrame?: ElementRef<HTMLElement>;

  @Input({ required: true }) definition!: NormalizedAutomatonDefinition;
  @Input() activeStates: readonly StateId[] = [];
  @Input() activeTransitionIds: readonly string[] = [];
  @Input() activeLambdaTransitionIds: readonly string[] = [];
  @Input() outcome: DiagramOutcome | undefined;
  @Input() rejectedStates: readonly StateId[] = [];

  readonly viewBox = `0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`;
  edges: readonly DiagramEdge[] = [];
  positions: Readonly<Record<StateId, DiagramPoint>> = {};
  private dragState: DragState | undefined;
  private layoutStorageKey = '';
  private centeringFrame: number | undefined;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['definition'] !== undefined && this.definition !== undefined) {
      this.edges = this.buildEdges();
      this.layoutStorageKey = `amc-automaton-layout:${this.hashDefinition()}`;
      this.positions = this.loadStoredPositions() ?? this.createAutomaticPositions();
    }
    if (
      changes['definition'] !== undefined ||
      changes['activeStates'] !== undefined ||
      changes['rejectedStates'] !== undefined
    ) {
      this.scheduleHighlightedStateCentering();
    }
  }

  ngAfterViewInit(): void {
    this.scheduleHighlightedStateCentering();
  }

  positionOf(state: StateId): DiagramPoint {
    return this.positions[state] ?? { x: VIEW_WIDTH / 2, y: VIEW_HEIGHT / 2 };
  }

  isFinalState(state: StateId): boolean {
    return this.definition.finalStates.includes(state);
  }

  isStateActive(state: StateId): boolean {
    return this.activeStates.includes(state);
  }

  isStateAccepted(state: StateId): boolean {
    return this.outcome === 'accepted' && this.isStateActive(state);
  }

  isStateRejected(state: StateId): boolean {
    return this.outcome === 'rejected' && this.rejectedStates.includes(state);
  }

  isStateRunning(state: StateId): boolean {
    return (
      this.isStateActive(state) && !this.isStateAccepted(state) && !this.isStateRejected(state)
    );
  }

  isEdgeActive(edge: DiagramEdge): boolean {
    return (
      edge.transitionIds.some((id) => this.activeTransitionIds.includes(id)) ||
      edge.lambdaTransitionIds.some((id) => this.activeLambdaTransitionIds.includes(id))
    );
  }

  isEdgeAccepted(edge: DiagramEdge): boolean {
    return this.outcome === 'accepted' && this.isEdgeActive(edge);
  }

  isEdgeRejected(edge: DiagramEdge): boolean {
    return this.outcome === 'rejected' && this.isEdgeActive(edge);
  }

  isEdgeRunning(edge: DiagramEdge): boolean {
    return this.isEdgeActive(edge) && this.outcome === undefined;
  }

  edgeMarker(edge: DiagramEdge): string {
    if (this.isEdgeAccepted(edge)) return 'url(#automaton-arrow-accepted)';
    if (this.isEdgeRejected(edge)) return 'url(#automaton-arrow-rejected)';
    if (this.isEdgeRunning(edge)) return 'url(#automaton-arrow-active)';
    return 'url(#automaton-arrow)';
  }

  edgeLabel(edge: DiagramEdge): string {
    return edge.labels.join(', ');
  }

  edgePath(edge: DiagramEdge): string {
    const from = this.positionOf(edge.from);
    const to = this.positionOf(edge.to);

    if (edge.from === edge.to) {
      return [
        `M ${from.x - 20} ${from.y - 25}`,
        `C ${from.x - 65} ${from.y - 98}, ${from.x + 65} ${from.y - 98}, ${from.x + 20} ${from.y - 25}`,
      ].join(' ');
    }

    const vectorX = to.x - from.x;
    const vectorY = to.y - from.y;
    const length = Math.hypot(vectorX, vectorY) || 1;
    const unitX = vectorX / length;
    const unitY = vectorY / length;
    const start = {
      x: from.x + unitX * NODE_RADIUS,
      y: from.y + unitY * NODE_RADIUS,
    };
    const end = {
      x: to.x - unitX * (NODE_RADIUS + 8),
      y: to.y - unitY * (NODE_RADIUS + 8),
    };

    if (this.hasReverseEdge(edge)) {
      const control = {
        x: (start.x + end.x) / 2 - unitY * 52,
        y: (start.y + end.y) / 2 + unitX * 52,
      };
      return `M ${start.x} ${start.y} Q ${control.x} ${control.y} ${end.x} ${end.y}`;
    }

    return `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
  }

  edgeLabelPosition(edge: DiagramEdge): DiagramPoint {
    const from = this.positionOf(edge.from);
    const to = this.positionOf(edge.to);

    if (edge.from === edge.to) return { x: from.x, y: from.y - 91 };

    const vectorX = to.x - from.x;
    const vectorY = to.y - from.y;
    const length = Math.hypot(vectorX, vectorY) || 1;
    const unitX = vectorX / length;
    const unitY = vectorY / length;
    const midpoint = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    const curveOffset = this.hasReverseEdge(edge) ? 27 : 0;

    return {
      x: midpoint.x - unitY * curveOffset,
      y: midpoint.y + unitX * curveOffset - 7,
    };
  }

  initialArrowPath(): string {
    const initial = this.positionOf(this.definition.initialState);
    const endX = initial.x - NODE_RADIUS - 8;
    return `M ${Math.max(8, endX - 67)} ${initial.y} L ${endX} ${initial.y}`;
  }

  stateFontSize(state: StateId): number {
    if (state.length <= 4) return 14;
    if (state.length <= 7) return 11;
    return 9;
  }

  onPointerDown(event: PointerEvent, state: StateId): void {
    if (event.button !== 0) return;
    const pointer = this.svgPoint(event);
    const position = this.positionOf(state);
    this.dragState = {
      pointerId: event.pointerId,
      state,
      offsetX: pointer.x - position.x,
      offsetY: pointer.y - position.y,
    };
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    event.preventDefault();
  }

  onPointerMove(event: PointerEvent): void {
    if (this.dragState === undefined || this.dragState.pointerId !== event.pointerId) return;
    const pointer = this.svgPoint(event);
    this.updatePosition(this.dragState.state, {
      x: pointer.x - this.dragState.offsetX,
      y: pointer.y - this.dragState.offsetY,
    });
  }

  onPointerUp(event: PointerEvent): void {
    if (this.dragState?.pointerId !== event.pointerId) return;
    this.dragState = undefined;
    this.storePositions();
  }

  onStateKeydown(event: KeyboardEvent, state: StateId): void {
    const movement: Readonly<Record<string, DiagramPoint>> = {
      ArrowLeft: { x: -12, y: 0 },
      ArrowRight: { x: 12, y: 0 },
      ArrowUp: { x: 0, y: -12 },
      ArrowDown: { x: 0, y: 12 },
    };
    const delta = movement[event.key];
    if (delta === undefined) return;

    const current = this.positionOf(state);
    this.updatePosition(state, { x: current.x + delta.x, y: current.y + delta.y });
    this.storePositions();
    event.preventDefault();
  }

  resetLayout(): void {
    this.positions = this.createAutomaticPositions();
    try {
      localStorage.removeItem(this.layoutStorageKey);
    } catch {
      // Storage is optional; the in-memory layout still works.
    }
  }

  downloadSvg(): void {
    const source = this.diagramSvg?.nativeElement;
    if (source === undefined) return;

    const clone = source.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(VIEW_WIDTH));
    clone.setAttribute('height', String(VIEW_HEIGHT));
    clone.querySelectorAll('[tabindex]').forEach((element) => element.removeAttribute('tabindex'));

    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    style.textContent = `
      .export-background { fill: #f8f8fc; }
      .transition-edge, .initial-arrow { fill: none; stroke: #8a8f9d; stroke-linecap: round; stroke-width: 2.2; }
      .transition-edge-active { stroke: #e87500; stroke-width: 4.5; }
      .transition-edge-accepted { stroke: #168a55; stroke-width: 4.5; }
      .transition-edge-rejected { stroke: #c83d48; stroke-width: 4.5; }
      #automaton-arrow path { fill: #8a8f9d; }
      #automaton-arrow-active path { fill: #e87500; }
      #automaton-arrow-accepted path { fill: #168a55; }
      #automaton-arrow-rejected path { fill: #c83d48; }
      .transition-label, .initial-label { fill: #4a4f5d; font-family: monospace; font-size: 13px; font-weight: 700; paint-order: stroke; stroke: white; stroke-width: 8px; text-anchor: middle; }
      .transition-label-active { fill: #b14f00; font-weight: 900; }
      .transition-label-accepted { fill: #087343; font-weight: 900; }
      .transition-label-rejected { fill: #a92d37; font-weight: 900; }
      .initial-label { fill: #667085; font-family: sans-serif; font-size: 11px; stroke-width: 6px; }
      .state-circle, .final-circle { fill: white; stroke: #333847; stroke-width: 2.5; }
      .final-circle { fill: none; stroke-width: 1.8; }
      .state-node-active .state-circle { fill: #fff0df; stroke: #e87500; stroke-width: 4; }
      .state-node-active .final-circle { stroke: #e87500; stroke-width: 2.5; }
      .state-node-accepted .state-circle { fill: #e6f7ed; stroke: #168a55; stroke-width: 4; }
      .state-node-accepted .final-circle { stroke: #168a55; stroke-width: 2.8; }
      .state-node-rejected .state-circle { fill: #fdebed; stroke: #c83d48; stroke-width: 4; }
      .state-node-rejected .final-circle { stroke: #c83d48; stroke-width: 2.8; }
      .state-label { fill: #171923; font-family: monospace; font-weight: 800; text-anchor: middle; dominant-baseline: central; }
    `;
    const background = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    background.setAttribute('class', 'export-background');
    background.setAttribute('width', String(VIEW_WIDTH));
    background.setAttribute('height', String(VIEW_HEIGHT));
    clone.insertBefore(background, clone.firstChild);
    clone.insertBefore(style, clone.firstChild);

    const contents = `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(clone)}`;
    const url = URL.createObjectURL(new Blob([contents], { type: 'image/svg+xml;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `automata-${this.definition.type.toLowerCase()}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  }

  private scheduleHighlightedStateCentering(): void {
    if (this.centeringFrame !== undefined) cancelAnimationFrame(this.centeringFrame);
    this.centeringFrame = requestAnimationFrame(() => {
      this.centeringFrame = undefined;
      const frame = this.canvasFrame?.nativeElement;
      const svg = this.diagramSvg?.nativeElement;
      const highlightedStates =
        this.outcome === 'rejected' && this.rejectedStates.length > 0
          ? this.rejectedStates
          : this.activeStates;
      if (frame === undefined || svg === undefined || highlightedStates.length === 0) return;

      const activePositions = highlightedStates.map((state) => this.positionOf(state));
      const centerX =
        activePositions.reduce((sum, position) => sum + position.x, 0) / activePositions.length;
      const renderedX = (centerX / VIEW_WIDTH) * svg.clientWidth;
      const targetLeft = renderedX - frame.clientWidth / 2;
      if (typeof frame.scrollTo === 'function') {
        frame.scrollTo({ left: targetLeft, behavior: 'auto' });
      } else {
        frame.scrollLeft = targetLeft;
      }
    });
  }

  private buildEdges(): readonly DiagramEdge[] {
    const groups = new Map<
      string,
      {
        from: StateId;
        to: StateId;
        labels: Set<string>;
        transitionIds: Set<string>;
        lambdaTransitionIds: Set<string>;
      }
    >();

    const groupFor = (from: StateId, to: StateId) => {
      const key = `${from}\u0000${to}`;
      let group = groups.get(key);
      if (group === undefined) {
        group = {
          from,
          to,
          labels: new Set<string>(),
          transitionIds: new Set<string>(),
          lambdaTransitionIds: new Set<string>(),
        };
        groups.set(key, group);
      }
      return group;
    };

    for (const transition of this.definition.transitions) {
      for (const destination of transition.to) {
        const group = groupFor(transition.from, destination);
        group.labels.add(formatSymbolLiteral(transition.symbol));
        group.transitionIds.add(transition.id);
      }
    }

    for (const transition of this.definition.lambdaTransitions) {
      for (const destination of transition.to) {
        const group = groupFor(transition.from, destination);
        group.labels.add('λ');
        group.lambdaTransitionIds.add(transition.id);
      }
    }

    return [...groups.values()].map((group, index) => ({
      id: `edge-${index}`,
      from: group.from,
      to: group.to,
      labels: [...group.labels],
      transitionIds: [...group.transitionIds],
      lambdaTransitionIds: [...group.lambdaTransitionIds],
    }));
  }

  private hasReverseEdge(edge: DiagramEdge): boolean {
    return (
      edge.from !== edge.to &&
      this.edges.some((candidate) => candidate.from === edge.to && candidate.to === edge.from)
    );
  }

  private createAutomaticPositions(): Readonly<Record<StateId, DiagramPoint>> {
    const states = this.definition.states;
    if (states.length === 1) {
      return { [states[0]]: { x: VIEW_WIDTH / 2, y: VIEW_HEIGHT / 2 } };
    }

    const horizontalRadius = Math.min(330, 155 + states.length * 16);
    const verticalRadius = Math.min(205, 110 + states.length * 12);
    const positions: Record<StateId, DiagramPoint> = {};

    states.forEach((state, index) => {
      const angle = -Math.PI / 2 + (index * Math.PI * 2) / states.length;
      positions[state] = {
        x: VIEW_WIDTH / 2 + Math.cos(angle) * horizontalRadius,
        y: VIEW_HEIGHT / 2 + Math.sin(angle) * verticalRadius,
      };
    });

    return positions;
  }

  private updatePosition(state: StateId, point: MutableDiagramPoint): void {
    this.positions = {
      ...this.positions,
      [state]: {
        x: Math.min(VIEW_WIDTH - X_MARGIN, Math.max(X_MARGIN, point.x)),
        y: Math.min(VIEW_HEIGHT - Y_MARGIN, Math.max(Y_MARGIN, point.y)),
      },
    };
  }

  private svgPoint(event: PointerEvent): DiagramPoint {
    const svg = (event.currentTarget as Element).closest('svg') as SVGSVGElement | null;
    const matrix = svg?.getScreenCTM();
    if (svg === null || matrix === null || matrix === undefined) {
      return { x: event.offsetX, y: event.offsetY };
    }

    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    return point.matrixTransform(matrix.inverse());
  }

  private hashDefinition(): string {
    const source = JSON.stringify(this.definition);
    let hash = 2166136261;
    for (let index = 0; index < source.length; index += 1) {
      hash ^= source.charCodeAt(index);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
  }

  private loadStoredPositions(): Readonly<Record<StateId, DiagramPoint>> | undefined {
    try {
      const source = localStorage.getItem(this.layoutStorageKey);
      if (source === null) return undefined;
      const stored = JSON.parse(source) as Record<string, DiagramPoint>;
      const positions: Record<StateId, DiagramPoint> = {};

      for (const state of this.definition.states) {
        const point = stored[state];
        if (point === undefined || !Number.isFinite(point.x) || !Number.isFinite(point.y)) {
          return undefined;
        }
        positions[state] = {
          x: Math.min(VIEW_WIDTH - X_MARGIN, Math.max(X_MARGIN, point.x)),
          y: Math.min(VIEW_HEIGHT - Y_MARGIN, Math.max(Y_MARGIN, point.y)),
        };
      }
      return positions;
    } catch {
      return undefined;
    }
  }

  private storePositions(): void {
    try {
      localStorage.setItem(this.layoutStorageKey, JSON.stringify(this.positions));
    } catch {
      // Storage is optional; dragging remains available for the current page lifetime.
    }
  }
}
