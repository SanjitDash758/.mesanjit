"use client";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { openFlowNode } from "@/lib/flowBus";

type PipeNodeId =
  | "request"
  | "gateway"
  | "input"
  | "router"
  | "context"
  | "crosscutting"
  | "model-gateway"
  | "llm"
  | "tool-runtime"
  | "workflow-runtime"
  | "validation"
  | "synthesis"
  | "output-guardrails"
  | "response";

type PipeNode = {
  id: PipeNodeId;
  title: string;
  subtitle?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind?: "pill" | "box" | "llm";
  flowTarget: string;
};

type EdgeDef = {
  id: string;
  from: PipeNodeId;
  to: PipeNodeId;
  d: string;
  dashed?: boolean;
  bidirectional?: boolean;
  amber?: boolean;
};

// Vertical compact geometry fitting the right-hand Hero column cleanly
const CW = 460;
const CH = 528;

const NODES: PipeNode[] = [
  // Row 1: Request -> Gateway -> Input -> Intent Router
  {
    id: "request",
    title: "Request",
    x: 10,
    y: 18,
    w: 72,
    h: 34,
    kind: "pill",
    flowTarget: "request",
  },
  {
    id: "gateway",
    title: "Gateway",
    subtitle: "AuthN",
    x: 104,
    y: 11,
    w: 92,
    h: 48,
    flowTarget: "api",
  },
  {
    id: "input",
    title: "Input processing",
    subtitle: "& guardrails",
    x: 218,
    y: 11,
    w: 118,
    h: 48,
    flowTarget: "api",
  },
  {
    id: "router",
    title: "Intent",
    subtitle: "Router",
    x: 358,
    y: 11,
    w: 92,
    h: 48,
    flowTarget: "api",
  },

  // Row 2: Context builder (solid) + Cross-cutting (dashed)
  {
    id: "context",
    title: "Context builder",
    subtitle: "retrieval, memory, state, policy",
    x: 22,
    y: 102,
    w: 204,
    h: 56,
    flowTarget: "db",
  },
  {
    id: "crosscutting",
    title: "Cross-cutting",
    subtitle: "tracing, evals, cost control, caching",
    x: 242,
    y: 102,
    w: 204,
    h: 56,
    flowTarget: "db",
  },

  // Row 3: Model gateway
  {
    id: "model-gateway",
    title: "Model gateway",
    subtitle: "routing, caching, fallback",
    x: 120,
    y: 194,
    w: 220,
    h: 52,
    flowTarget: "agent",
  },

  // Row 4: Central amber LLM node
  {
    id: "llm",
    title: "LLM",
    subtitle: "reasoning core",
    x: 162,
    y: 280,
    w: 136,
    h: 46,
    kind: "llm",
    flowTarget: "agent",
  },

  // Row 5: Tool runtime (↔) | Workflow runtime (↔) | Validation
  {
    id: "tool-runtime",
    title: "Tool runtime",
    subtitle: "registry, authZ,\nsandbox",
    x: 10,
    y: 364,
    w: 142,
    h: 60,
    flowTarget: "tools",
  },
  {
    id: "workflow-runtime",
    title: "Workflow runtime",
    subtitle: "state, durability,\nretries",
    x: 162,
    y: 364,
    w: 144,
    h: 60,
    flowTarget: "automation",
  },
  {
    id: "validation",
    title: "Validation",
    subtitle: "schema & facts",
    x: 316,
    y: 364,
    w: 134,
    h: 60,
    flowTarget: "automation",
  },

  // Row 6: Response synthesis -> Output guardrails -> Response
  {
    id: "synthesis",
    title: "Response",
    subtitle: "synthesis",
    x: 42,
    y: 462,
    w: 122,
    h: 48,
    flowTarget: "automation",
  },
  {
    id: "output-guardrails",
    title: "Output",
    subtitle: "guardrails",
    x: 186,
    y: 462,
    w: 122,
    h: 48,
    flowTarget: "automation",
  },
  {
    id: "response",
    title: "Response",
    x: 330,
    y: 469,
    w: 96,
    h: 34,
    kind: "pill",
    flowTarget: "automation",
  },
];

const EDGES: EdgeDef[] = [
  // Row 1 L->R
  { id: "r-gw", from: "request", to: "gateway", d: "M 82 35 L 104 35" },
  { id: "gw-in", from: "gateway", to: "input", d: "M 196 35 L 218 35" },
  { id: "in-rt", from: "input", to: "router", d: "M 336 35 L 358 35" },

  // Router -> Context builder (curved down-left)
  {
    id: "rt-ctx",
    from: "router",
    to: "context",
    d: "M 404 59 C 404 82, 124 72, 124 102",
  },

  // Context builder -> Model gateway (solid)
  {
    id: "ctx-mgw",
    from: "context",
    to: "model-gateway",
    d: "M 124 158 C 124 176, 188 174, 188 194",
  },

  // Cross-cutting -> Model gateway (dashed)
  {
    id: "cc-mgw",
    from: "crosscutting",
    to: "model-gateway",
    d: "M 344 158 C 344 176, 272 174, 272 194",
    dashed: true,
  },

  // Model gateway -> LLM
  {
    id: "mgw-llm",
    from: "model-gateway",
    to: "llm",
    d: "M 230 246 L 230 280",
    amber: true,
  },

  // LLM <-> Tool runtime
  {
    id: "llm-tool",
    from: "llm",
    to: "tool-runtime",
    d: "M 190 326 C 190 344, 81 340, 81 364",
    bidirectional: true,
  },

  // LLM <-> Workflow runtime
  {
    id: "llm-wf",
    from: "llm",
    to: "workflow-runtime",
    d: "M 230 326 L 230 364",
    bidirectional: true,
  },

  // LLM -> Validation
  {
    id: "llm-val",
    from: "llm",
    to: "validation",
    d: "M 270 326 C 270 344, 383 340, 383 364",
    amber: true,
  },

  // Validation -> Response synthesis
  {
    id: "val-syn",
    from: "validation",
    to: "synthesis",
    d: "M 383 424 C 383 444, 103 438, 103 462",
    amber: true,
  },

  // Row 6 L->R
  {
    id: "syn-out",
    from: "synthesis",
    to: "output-guardrails",
    d: "M 164 486 L 186 486",
  },
  {
    id: "out-res",
    from: "output-guardrails",
    to: "response",
    d: "M 308 486 L 330 486",
  },
];

const PLAY_ORDER: PipeNodeId[] = [
  "request",
  "gateway",
  "input",
  "router",
  "context",
  "crosscutting",
  "model-gateway",
  "llm",
  "tool-runtime",
  "workflow-runtime",
  "validation",
  "synthesis",
  "output-guardrails",
  "response",
];

export default function HeroFlow() {
  const prefersReducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [hovered, setHovered] = useState<PipeNodeId | null>(null);

  useEffect(() => {
    if (paused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % PLAY_ORDER.length);
    }, 1050);
    return () => window.clearInterval(timer);
  }, [paused, prefersReducedMotion]);

  const activeId = hovered ?? PLAY_ORDER[activeIdx];
  const completedSet = new Set(PLAY_ORDER.slice(0, activeIdx));

  function handleClick(node: PipeNode) {
    openFlowNode(node.flowTarget);
    const el = document.getElementById("flow");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div
      className="relative h-full w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        setHovered(null);
      }}
    >
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.15]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber/10 blur-3xl" />

      <div className="relative flex h-full flex-col rounded-xl border border-border/60 bg-panel/40 p-4 backdrop-blur-sm sm:p-5">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between text-[10px]">
          <div className="flex items-center gap-2 text-muted">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                paused ? "bg-amber" : "animate-pulse bg-accent"
              }`}
            />
            <span className="tracking-widest">PIPELINE</span>
          </div>
          <span className="tracking-widest text-muted">
            {paused ? "PAUSED" : "RUNNING"}
          </span>
        </div>

        {/* Diagram stage */}
        <div
          className="relative mx-auto w-full flex-1"
          style={{ aspectRatio: `${CW} / ${CH}` }}
        >
          {/* SVG connectors */}
          <svg
            viewBox={`0 0 ${CW} ${CH}`}
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden
          >
            <defs>
              <marker
                id="hp-arrow-muted"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 8 5 L 0 9 z" fill="var(--color-border)" />
              </marker>
              <marker
                id="hp-arrow-accent"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 8 5 L 0 9 z" fill="var(--color-accent)" />
              </marker>
              <marker
                id="hp-arrow-amber"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 8 5 L 0 9 z" fill="var(--color-amber)" />
              </marker>
            </defs>

            {EDGES.map((edge) => {
              const isEdgeActive =
                edge.to === activeId || edge.from === activeId;
              const isPassed =
                completedSet.has(edge.from) &&
                (completedSet.has(edge.to) || edge.to === activeId);
              const useAmber = edge.amber && (isEdgeActive || isPassed);

              const stroke = useAmber
                ? "var(--color-amber)"
                : isEdgeActive || isPassed
                  ? "var(--color-accent)"
                  : "var(--color-border)";
              const markerEnd = useAmber
                ? "url(#hp-arrow-amber)"
                : isEdgeActive || isPassed
                  ? "url(#hp-arrow-accent)"
                  : "url(#hp-arrow-muted)";
              const markerStart = edge.bidirectional
                ? useAmber
                  ? "url(#hp-arrow-amber)"
                  : isEdgeActive || isPassed
                    ? "url(#hp-arrow-accent)"
                    : "url(#hp-arrow-muted)"
                : undefined;

              return (
                <g key={edge.id}>
                  <path
                    d={edge.d}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={isEdgeActive ? 1.8 : 1.3}
                    strokeDasharray={edge.dashed ? "4 3" : undefined}
                    markerEnd={markerEnd}
                    markerStart={markerStart}
                    style={{ transition: "stroke 220ms" }}
                  />
                  {!paused &&
                    !prefersReducedMotion &&
                    edge.to === activeId && (
                      <circle
                        r="3"
                        fill={
                          useAmber
                            ? "var(--color-amber)"
                            : "var(--color-accent)"
                        }
                      >
                        <animateMotion
                          dur="0.85s"
                          repeatCount="indefinite"
                          path={edge.d}
                        />
                      </circle>
                    )}
                </g>
              );
            })}
          </svg>

          {/* Interactive nodes */}
          {NODES.map((node) => {
            const isActive = node.id === activeId;
            const isDone = !hovered && completedSet.has(node.id);
            const isLLM = node.kind === "llm";
            const isPill = node.kind === "pill";

            return (
              <motion.button
                key={node.id}
                type="button"
                onClick={() => handleClick(node)}
                onMouseEnter={() => setHovered(node.id)}
                onFocus={() => {
                  setPaused(true);
                  setHovered(node.id);
                }}
                onBlur={() => {
                  setPaused(false);
                  setHovered(null);
                }}
                whileHover={{ scale: 1.03 }}
                transition={{ duration: 0.14 }}
                style={{
                  left: `${(node.x / CW) * 100}%`,
                  top: `${(node.y / CH) * 100}%`,
                  width: `${(node.w / CW) * 100}%`,
                  height: `${(node.h / CH) * 100}%`,
                }}
                className={`absolute flex cursor-pointer flex-col items-center justify-center border px-1 text-center transition-colors focus:outline-none focus:ring-2 focus:ring-accent ${
                  isPill ? "rounded-full" : "rounded-md"
                } ${
                  isLLM
                    ? isActive
                      ? "border-amber bg-amber/20 text-amber shadow-[0_0_24px_rgba(245,158,11,0.38)]"
                      : "border-amber/75 bg-amber/10 text-amber shadow-[0_0_14px_rgba(245,158,11,0.16)]"
                    : isActive
                      ? "border-accent bg-accent/12 text-fg shadow-[0_0_18px_rgba(34,211,168,0.22)]"
                      : isDone
                        ? "border-accent/40 bg-panel text-fg/90"
                        : "border-border bg-panel/90 text-fg/80 hover:border-accent/50"
                }`}
                aria-label={`Inspect ${node.title} in workflow`}
              >
                <span
                  className={`font-medium leading-tight ${
                    isLLM ? "text-[11px] tracking-wider" : "text-[9px] sm:text-[9.5px]"
                  }`}
                >
                  {node.title}
                </span>
                {node.subtitle && (
                  <span className="mt-0.5 whitespace-pre-line text-[7.5px] leading-[1.15] text-muted sm:text-[8px]">
                    {node.subtitle}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Footer legend */}
        <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5 text-[9px] text-muted">
          <span>
            <span className={paused ? "text-amber" : "text-accent"}>●</span>{" "}
            {paused ? "paused — hover" : "packet in transit"}
          </span>
          <span className="tabular-nums">
            {paused ? "click a node ↓" : "14 stages"}
          </span>
        </div>
      </div>
    </div>
  );
}
