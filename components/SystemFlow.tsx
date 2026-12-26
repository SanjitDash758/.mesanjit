"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  GitBranch,
  Sparkles,
  FlaskConical,
  RefreshCw,
  Check,
  Terminal,
  Code2,
  ExternalLink,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { onOpenFlowNode } from "@/lib/flowBus";

type NodeTone = "accent" | "amber";

type SubItem = {
  name: string;
  meta: string;
  status: "ok" | "active" | "branch";
};

type WorkflowStep = {
  id: string;
  label: string;
  subtitle: string;
  file: string;
  badge: string;
  tone: NodeTone;
  summary: string;
  logLevel: "INIT" | "SELECT" | "EXPAND" | "EVAL" | "BACKPROP" | "OP" | "BRANCH";
  logMessage: string;
  code: string;
  subItems?: SubItem[];
};

type Scenario = {
  id: string;
  file: string;
  tabLabel: string;
  command: string;
  subtitle: string;
  outcome: string;
  loopBack?: boolean;
  scoreTrace?: { round: string; label: string; score: number }[];
  steps: WorkflowStep[];
};

const PAPER_URL =
  "https://proceedings.iclr.cc/paper_files/paper/2025/file/5492ecbce4439401798dcd2c90be94cd-Paper-Conference.pdf";

const SCENARIOS: Scenario[] = [
  {
    id: "mcts-loop",
    file: "aflow_mcts.py",
    tabLabel: "MCTS Search Loop",
    command: "aflow.search(dataset=GSM8K, N_max=20, top_k=3)",
    subtitle: "Algorithm 1 — Code-space workflow optimization via MCTS",
    outcome: "Best GSM8K workflow: 0.9352 solve rate (from 0.8591)",
    loopBack: true,
    scoreTrace: [
      { round: "R1", label: "Blank template", score: 0.8591 },
      { round: "R2", label: "+ ScEnsemble", score: 0.8872 },
      { round: "R3", label: "+ Programmer", score: 0.916 },
      { round: "R8", label: "Format prompt", score: 0.9333 },
      { round: "R10", label: "Verify prompt", score: 0.9352 },
    ],
    steps: [
      {
        id: "init",
        label: "INITIALIZE",
        subtitle: "Split & template",
        file: "init.py",
        badge: "W₀",
        tone: "accent",
        summary:
          "Starts from a minimal template workflow W₀. Splits the dataset 20% validation / 80% test (seed 42), runs W₀ 5×, and keeps high-variance validation instances for sharper signal.",
        logLevel: "INIT",
        logMessage: "split D → 20% DV / 80% DT · selected high-variance tasks",
        code: `DV, DT = random_split(D, 0.2, 0.8, seed=42)
scores = execute(W0, evaluator=G, dataset=DV)
DV = select_high_variance(DV, scores)
best = W0  # baseline score: 0.8591`,
      },
      {
        id: "select",
        label: "SELECT",
        subtitle: "Soft mixed prob.",
        file: "select.py",
        badge: "MCTS",
        tone: "accent",
        summary:
          "Samples a parent workflow from the top-k candidates (plus W₀ so exploration never collapses) using a mix of uniform exploration and score-weighted softmax exploitation.",
        logLevel: "SELECT",
        logMessage: "Pmixed(i) = λ·(1/n) + (1−λ)·softmax(α·(si − smax))",
        code: `# Paper Eq. (3) (note: Alg. 1 swaps λ/α constants)
P_uniform = 1 / n
P_score = exp(α * (s_i - s_max)) / Σ exp(α * (s_j - s_max))
P_mixed = λ * P_uniform + (1 - λ) * P_score
parent = sample_categorical(P_mixed)`,
      },
      {
        id: "expand",
        label: "EXPAND",
        subtitle: "LLM optimizer",
        file: "optimizer.py",
        badge: "CODE",
        tone: "accent",
        summary:
          "An optimizer LLM (Claude-3.5-sonnet in the paper) inspects the parent's tree experience and makes a single targeted edit — modifying a prompt or adding a reusable Operator via Python code.",
        logLevel: "EXPAND",
        logMessage: "optimizer edited W · added Operator(ScEnsemble / Programmer)",
        code: `# Single-step code mutation using operator set O
O = [Custom, Format, ReviewRevise,
     Ensemble, Test, Programmer]
child_workflow, mod = optimizer(
    parent=parent,
    experience=parent.experiences,
    operators=O,
)`,
        subItems: [
          { name: "Prompt edit", meta: "node", status: "ok" },
          { name: "Add Operator", meta: "O", status: "active" },
          { name: "Code edge", meta: "if/else", status: "branch" },
        ],
      },
      {
        id: "evaluate",
        label: "EVALUATE",
        subtitle: "5× validation runs",
        file: "executor.py",
        badge: "5×",
        tone: "accent",
        summary:
          "Executes the candidate workflow 5 times on DV using the executor LLM (e.g., GPT-4o-mini or DeepSeek-V2.5) to measure mean score, variance, and token cost.",
        logLevel: "EVAL",
        logMessage: "5/5 runs complete · mean=0.9160 · tracking token cost",
        code: `results = []
for run in range(5):
    score, cost = executor(child_workflow, G, DV)
    results.append((score, cost))
mean_score = mean(r[0] for r in results)
# Logs exact predictions vs expected outputs`,
      },
      {
        id: "backprop",
        label: "BACKPROP",
        subtitle: "Tree experience",
        file: "memory.py",
        badge: "EXP",
        tone: "amber",
        summary:
          "Propagates the score, exact code modification, and success/failure outcome back to the parent node — avoiding repeated bad edits like Round 5's ungrounded review node.",
        logLevel: "BACKPROP",
        logMessage: "logged mod + Δscore to parent · checking early stop (n=5)",
        code: `experience = {
    "parent": parent.id,
    "modification": mod,
    "avg_score": mean_score,
    "delta": mean_score - parent.score,
}
parent.experiences.append(experience)
if top_k_unchanged(rounds=5):
    return best_workflow`,
      },
    ],
  },
  {
    id: "gsm8k-workflow",
    file: "gsm8k_opt.py",
    tabLabel: "GSM8K Result",
    command: "workflow = load_best('GSM8K')  # solve rate: 93.5%",
    subtitle: "Figure 5(B) — Best workflow discovered by AFLOW on GSM8K",
    outcome: "93.5% solve rate (GPT-4o-mini executor, Round 10)",
    steps: [
      {
        id: "input",
        label: "PROBLEM",
        subtitle: "Math input",
        file: "input.py",
        badge: "STR",
        tone: "accent",
        summary:
          "Receives a grade-school math word problem string and initializes the async workflow graph discovered at Round 10 of AFLOW's search.",
        logLevel: "INIT",
        logMessage: "loaded GSM8K problem · invoking 5× reasoning fan-out",
        code: `async def __call__(self, problem: str):
    solutions = []
    # Discovered path: R1 → R2 → R3 → R8 → R10`,
      },
      {
        id: "custom5",
        label: "CUSTOM ×5",
        subtitle: "Step-by-step gen",
        file: "custom_op.py",
        badge: "5×",
        tone: "accent",
        summary:
          "Generates 5 diverse reasoning paths using the refined MATH_SOLVE_PROMPT (Rounds 8 & 10 added explicit step-by-step verification and clean numeric formatting).",
        logLevel: "OP",
        logMessage: "generated 5 candidate solutions with self-check prompt",
        code: `for _ in range(5):
    sol = await self.custom(
        input=problem,
        instruction=MATH_SOLVE_PROMPT,
    )
    solutions.append(sol["response"])`,
        subItems: [
          { name: "path_1..2", meta: "Custom", status: "ok" },
          { name: "path_3..4", meta: "Custom", status: "active" },
          { name: "path_5", meta: "Custom", status: "ok" },
        ],
      },
      {
        id: "ensemble",
        label: "SC_ENSEMBLE",
        subtitle: "Added Round 2",
        file: "ensemble_op.py",
        badge: "R2",
        tone: "accent",
        summary:
          "Added in Round 2 (+2.81% score jump: 0.8591 → 0.8872). Selects the most consistent answer among the 5 generated reasoning traces.",
        logLevel: "OP",
        logMessage: "consensus selected · score jump 0.8591 → 0.8872",
        code: `final_solution = await self.sc_ensemble(
    solutions=solutions,
    problem=problem,
)`,
      },
      {
        id: "programmer",
        label: "PROGRAMMER",
        subtitle: "Added Round 3",
        file: "programmer_op.py",
        badge: "R3",
        tone: "amber",
        summary:
          "Added in Round 3 (+2.88% jump: 0.8872 → 0.9160). Writes and executes Python code to verify calculations (up to 3 retry attempts inside a sandboxed thread).",
        logLevel: "OP",
        logMessage: "python solve() verified · score jump 0.8872 → 0.9160",
        code: `verification = await self.programmer(
    problem=problem,
    analysis=final_solution["response"],
)  # Executes solve() with timeout=180s`,
      },
      {
        id: "return",
        label: "IF / ELSE",
        subtitle: "Code edge return",
        file: "return.py",
        badge: "OUT",
        tone: "accent",
        summary:
          "Code-represented conditional edge: if executable Python verification produced an output, return it; otherwise gracefully fall back to the ensemble answer.",
        logLevel: "BRANCH",
        logMessage: "verification['output'] truthy → returning verified value",
        code: `if verification["output"]:
    return verification["output"], self.total_cost
else:
    return final_solution["response"], self.total_cost`,
      },
    ],
  },
  {
    id: "mbpp-workflow",
    file: "mbpp_opt.py",
    tabLabel: "MBPP Result",
    command: "workflow = load_best('MBPP')  # pass@1: 83.4%",
    subtitle: "Appendix B.1 — AlphaCodium-like workflow found autonomously",
    outcome: "83.4% pass@1 (+30.0 pts over ADAS on MBPP)",
    steps: [
      {
        id: "codegen",
        label: "CODE_GEN ×3",
        subtitle: "Parallel drafts",
        file: "code_gen.py",
        badge: "3×",
        tone: "accent",
        summary:
          "Generates 3 candidate Python functions matching the exact signature and imports from the MBPP prompt specification.",
        logLevel: "OP",
        logMessage: "drafted 3 candidate functions via custom_code_generate",
        code: `solutions = []
for _ in range(3):
    sol = await self.custom_code_generate(
        problem=problem,
        entry_point=entry_point,
        instruction=CODE_GENERATE_PROMPT,
    )
    solutions.append(sol["response"])`,
        subItems: [
          { name: "draft_1", meta: "py", status: "ok" },
          { name: "draft_2", meta: "py", status: "active" },
          { name: "draft_3", meta: "py", status: "ok" },
        ],
      },
      {
        id: "ensemble",
        label: "SC_ENSEMBLE",
        subtitle: "Pick best draft",
        file: "ensemble_op.py",
        badge: "OP",
        tone: "accent",
        summary:
          "Ranks and chooses the strongest candidate implementation across the 3 drafts before investing compute in test generation.",
        logLevel: "OP",
        logMessage: "selected highest-consensus candidate implementation",
        code: `best_solution = await self.sc_ensemble(
    solutions=solutions,
    problem=problem,
)`,
      },
      {
        id: "gen-tests",
        label: "GEN_TESTS",
        subtitle: "Edge-case asserts",
        file: "tests_prompt.py",
        badge: "TST",
        tone: "accent",
        summary:
          "AFLOW autonomously invented a test-generation step similar to AlphaCodium: drafts 3–5 extra assert statements targeting edge cases.",
        logLevel: "EXPAND",
        logMessage: "synthesized 3–5 edge-case assert statements",
        code: `additional_tests = await self.custom(
    input=f"Problem: {problem}\\nSolution: {best_solution['response']}",
    instruction=GENERATE_TESTS_PROMPT,
)
enhanced = f"{problem}\\n\\nAdditional tests:\\n{additional_tests['response']}"`,
      },
      {
        id: "test-op",
        label: "TEST OP",
        subtitle: "Exec & reflect",
        file: "test_op.py",
        badge: "×3",
        tone: "amber",
        summary:
          "Executes the function against public + generated tests inside a reflection loop (up to 3 iterations), capturing exact assertion failures.",
        logLevel: "EVAL",
        logMessage: "running test loop (max 3) with failure reflection",
        code: `test_result = await self.test(
    problem=enhanced,
    solution=best_solution["response"],
    entry_point=entry_point,
    test_loop=3,
)`,
      },
      {
        id: "fix-branch",
        label: "IF / FIX",
        subtitle: "Pass or repair",
        file: "fix_code.py",
        badge: "END",
        tone: "accent",
        summary:
          "If all checks pass, return immediately. Otherwise, trigger a targeted FIX_CODE_PROMPT node fed with the failing solution and exact error traceback.",
        logLevel: "BRANCH",
        logMessage: "branch: pass → return | fail → custom(FIX_CODE_PROMPT)",
        code: `if test_result["result"]:
    return test_result["solution"], self.total_cost
else:
    fixed = await self.custom(
        input=f"{problem}\\nFailed: {best_solution}\\nError: {test_result}",
        instruction=FIX_CODE_PROMPT,
    )
    return fixed["response"], self.total_cost`,
      },
    ],
  },
];

// Map HeroFlow node IDs onto AFLOW stages so HeroFlow links keep working
const HERO_ID_MAP: Record<string, number> = {
  request: 0,
  api: 1,
  db: 1,
  agent: 2,
  tools: 3,
  automation: 4,
};

const STEP_ICONS = [GitBranch, Layers, Sparkles, FlaskConical, RefreshCw];

const BENCHMARK_STATS = [
  { value: "+5.7%", label: "vs. manual baselines (avg)" },
  { value: "+19.5%", label: "vs. ADAS automated search" },
  { value: "80.3%", label: "avg across 6 benchmarks" },
  { value: "4.55%", label: "cost vs. GPT-4o (selected tasks)" },
];

const LOG_COLORS: Record<WorkflowStep["logLevel"], string> = {
  INIT: "text-fg/70",
  SELECT: "text-accent",
  EXPAND: "text-accent",
  EVAL: "text-accent/90",
  BACKPROP: "text-amber",
  OP: "text-accent",
  BRANCH: "text-amber",
};

export default function SystemFlow() {
  const prefersReducedMotion = useReducedMotion();
  const [scenarioId, setScenarioId] = useState<string>(SCENARIOS[0].id);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  const scenario = useMemo(
    () => SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0],
    [scenarioId],
  );
  const steps = scenario.steps;
  const activeStep = steps[activeIndex] ?? steps[0];

  useEffect(() => {
    if (!isPlaying || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % steps.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isPlaying, prefersReducedMotion, steps.length, scenarioId]);

  useEffect(() => {
    const unsubscribe = onOpenFlowNode((heroId) => {
      const idx = HERO_ID_MAP[heroId];
      if (idx !== undefined && idx < steps.length) {
        setActiveIndex(idx);
        setIsPlaying(false);
      }
    });
    return () => unsubscribe();
  }, [steps.length]);

  const selectStep = useCallback((idx: number) => {
    setActiveIndex(idx);
    setIsPlaying(false);
  }, []);

  const switchScenario = useCallback((id: string) => {
    setScenarioId(id);
    setActiveIndex(0);
    setIsPlaying(true);
  }, []);

  const replay = useCallback(() => {
    setActiveIndex(0);
    setIsPlaying(true);
  }, []);

  const visibleLogs = steps.slice(0, activeIndex + 1);

  return (
    <section id="flow" className="mx-auto max-w-6xl px-6 py-24">
      {/* Section heading */}
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div><div className="text-xs text-muted">
            <span className="text-accent">$</span> ls research-interest/
          </div>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">
             Automating agentic workflows with AFLOW.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fg/70">
            Interactive workflow modeled on{" "}
            
            Monte Carlo Tree Search over code-represented workflows, reusable
            operators, execution feedback, and tree-structured experience.
          </p>
        </div>

        {/* Scenario switcher */}
        <div
          className="flex flex-wrap items-center gap-1 rounded-md border border-border bg-panel p-1"
          role="tablist"
          aria-label="AFLOW workflow view"
        >
          {SCENARIOS.map((s) => {
            const selected = s.id === scenario.id;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => switchScenario(s.id)}
                className={`rounded-sm px-3 py-1.5 text-[11px] transition-colors ${
                  selected
                    ? "bg-accent font-medium text-[#0a0b0d]"
                    : "text-muted hover:text-fg"
                }`}
              >
                {s.tabLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main terminal shell */}
      <div className="overflow-hidden rounded-md border border-border bg-panel">
        {/* Top control chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-bg/80 px-4 py-2.5 text-[10px] tracking-wider text-muted">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                isPlaying && !prefersReducedMotion
                  ? "animate-pulse bg-accent"
                  : "bg-amber"
              }`}
            />
            <span className="truncate font-medium text-fg/85">
              {scenario.command}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 tabular-nums">
            <span className="hidden border border-border bg-panel px-2 py-1 text-muted sm:inline-block">
              {scenario.file}
            </span>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1 rounded-sm border border-border bg-panel px-2.5 py-1 text-fg/85 transition-colors hover:border-accent/50 hover:text-accent"
              aria-label={isPlaying ? "Pause animation" : "Play animation"}
            >
              {isPlaying ? <Pause size={10} /> : <Play size={10} />}
              <span>{isPlaying ? "PAUSE" : "PLAY"}</span>
            </button>
            <button
              type="button"
              onClick={replay}
              className="inline-flex items-center gap-1 rounded-sm border border-border bg-panel px-2 py-1 text-muted transition-colors hover:border-accent/50 hover:text-fg"
              aria-label="Replay workflow"
            >
              <RotateCcw size={10} />
              <span className="hidden sm:inline">REPLAY</span>
            </button>
          </div>
        </div>

        {/* Pipeline graph canvas */}
        <div className="relative overflow-x-auto border-b border-border bg-bg/40 px-5 py-8 md:px-7">
          <div className="mb-4 flex items-center justify-between text-[10px] text-muted">
            <span>{scenario.subtitle}</span>
            <span className="tabular-nums">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(steps.length).padStart(2, "0")}
            </span>
          </div>

          <div className="grid min-w-[760px] grid-cols-[1fr_32px_1fr_32px_1.22fr_32px_1fr_32px_1fr] items-stretch">
            {steps.map((step, i) => {
              const Icon =
                step.id === "programmer" || step.id === "test-op"
                  ? ShieldCheck
                  : (STEP_ICONS[i] ?? Sparkles);
              const isActive = i === activeIndex;
              const isDone = i < activeIndex;
              const isAmber = step.tone === "amber";
              const connectorActive = i <= activeIndex;
              const connectorSending = i === activeIndex;

              return (
                <div key={step.id} className="contents">
                  {i > 0 && (
                    <div className="flex items-center">
                      <svg
                        viewBox="0 0 32 20"
                        className="h-5 w-8 overflow-visible"
                        aria-hidden
                      >
                        <line
                          x1="0"
                          y1="10"
                          x2="30"
                          y2="10"
                          stroke="var(--color-border)"
                          strokeWidth="1.5"
                        />
                        {connectorActive && (
                          <motion.line
                            x1="0"
                            y1="10"
                            x2="30"
                            y2="10"
                            stroke={
                              isAmber
                                ? "var(--color-amber)"
                                : "var(--color-accent)"
                            }
                            strokeWidth="1.5"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.35 }}
                          />
                        )}
                        {connectorSending && !prefersReducedMotion && (
                          <motion.circle
                            r="3"
                            cy="10"
                            fill={
                              isAmber
                                ? "var(--color-amber)"
                                : "var(--color-accent)"
                            }
                            initial={{ cx: 0, opacity: 1 }}
                            animate={{ cx: 30, opacity: [1, 1, 0.2] }}
                            transition={{
                              duration: 0.8,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                          />
                        )}
                      </svg>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => selectStep(i)}
                    aria-pressed={isActive}
                    className={`group relative flex flex-col justify-between rounded-md border p-3.5 text-left transition-all focus:outline-none ${
                      isActive
                        ? isAmber
                          ? "border-amber bg-amber/[0.08] shadow-[0_0_24px_rgba(245,158,11,0.14)]"
                          : "border-accent bg-accent/[0.08] shadow-[0_0_24px_rgba(34,211,168,0.14)]"
                        : isDone
                          ? "border-accent/40 bg-panel"
                          : "border-border bg-panel/70 hover:border-accent/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-sm border ${
                          isActive
                            ? isAmber
                              ? "border-amber/60 bg-amber/15 text-amber"
                              : "border-accent/60 bg-accent/15 text-accent"
                            : isDone
                              ? "border-accent/40 bg-accent/10 text-accent"
                              : "border-border bg-bg text-muted group-hover:text-fg"
                        }`}
                      >
                        {isDone ? <Check size={12} /> : <Icon size={12} />}
                      </span>
                      <span
                        className={`rounded-sm border px-1.5 py-0.5 text-[9px] font-medium tabular-nums ${
                          isActive
                            ? isAmber
                              ? "border-amber/50 text-amber"
                              : "border-accent/50 text-accent"
                            : "border-border text-muted"
                        }`}
                      >
                        {step.badge}
                      </span>
                    </div>

                    <div className="mt-3">
                      <div
                        className={`text-[11px] font-semibold tracking-wider ${
                          isActive
                            ? isAmber
                              ? "text-amber"
                              : "text-accent"
                            : "text-fg"
                        }`}
                      >
                        {step.label}
                      </div>
                      <div className="mt-0.5 text-[10px] text-muted">
                        {step.subtitle}
                      </div>
                    </div>

                    {step.subItems && (
                      <div className="mt-2.5 space-y-1">
                        {step.subItems.map((sub, sIdx) => (
                          <motion.div
                            key={sub.name}
                            animate={
                              isActive && !prefersReducedMotion
                                ? {
                                    borderColor: [
                                      "var(--color-border)",
                                      "var(--color-accent)",
                                      "var(--color-border)",
                                    ],
                                  }
                                : undefined
                            }
                            transition={{
                              duration: 1.2,
                              delay: sIdx * 0.2,
                              repeat: isActive ? Infinity : 0,
                            }}
                            className="flex items-center justify-between gap-1 rounded-sm border border-border bg-bg/90 px-2 py-0.5 text-[9px]"
                          >
                            <span className="truncate text-fg/85">
                              {sub.name}
                            </span>
                            <span className="shrink-0 text-accent/80">
                              {sub.meta}
                            </span>
                          </motion.div>
                        ))}
                      </div>
                    )}

                    <div className="mt-2.5 flex items-center justify-between border-t border-border/60 pt-1.5 text-[9px] tabular-nums">
                      <span className="text-muted">
                        {isActive ? "running" : isDone ? "done" : "next"}
                      </span>
                      <span className="text-muted">{step.file}</span>
                    </div>

                    {isActive && !prefersReducedMotion && (
                      <motion.span
                        layoutId={`aflow-ring-${scenario.id}`}
                        aria-hidden
                        className={`pointer-events-none absolute -inset-px rounded-md border ${
                          isAmber ? "border-amber" : "border-accent"
                        }`}
                        transition={{
                          type: "spring",
                          stiffness: 350,
                          damping: 30,
                        }}
                      />
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {scenario.loopBack && (
            <div className="mt-3 min-w-[760px] px-[18%]">
              <svg
                viewBox="0 0 600 32"
                className="h-8 w-full overflow-visible"
                aria-hidden
              >
                <path
                  d="M 540 0 L 540 20 L 60 20 L 60 2"
                  fill="none"
                  stroke={
                    activeIndex === steps.length - 1
                      ? "var(--color-amber)"
                      : "var(--color-border)"
                  }
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
                <polygon points="56,6 60,0 64,6" fill="var(--color-amber)" />
                {activeIndex === steps.length - 1 && !prefersReducedMotion && (
                  <motion.circle
                    r="3.5"
                    cy="20"
                    fill="var(--color-amber)"
                    initial={{ cx: 540, opacity: 1 }}
                    animate={{ cx: 60, opacity: [1, 1, 0.3] }}
                    transition={{
                      duration: 1.4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                )}
                <text
                  x="300"
                  y="31"
                  textAnchor="middle"
                  className="fill-muted text-[9px] uppercase tracking-[0.2em]"
                >
                  repeat up to N=20 rounds (or early stop n=5) → feed experience back to Select
                </text>
              </svg>
            </div>
          )}

          {scenario.scoreTrace && (
            <div className="mt-5 rounded-md border border-border bg-panel/80 p-3.5">
              <div className="mb-2.5 flex items-center justify-between text-[9px] uppercase tracking-widest text-muted">
                <span>GSM8K optimal tree path (Fig. 6)</span>
                <span className="text-accent tabular-nums">
                  0.8591 → 0.9352 (+7.61 pts)
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                {scenario.scoreTrace.map((pt, idx) => {
                  const pct = Math.max(
                    18,
                    Math.round(((pt.score - 0.84) / 0.11) * 100),
                  );
                  const highlight = idx === activeIndex;
                  return (
                    <div
                      key={pt.round}
                      className={`rounded-sm border px-2.5 py-2 transition-colors ${
                        highlight
                          ? "border-accent/60 bg-accent/[0.06]"
                          : "border-border bg-bg/70"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[9px] tabular-nums">
                        <span className="font-semibold text-accent">
                          {pt.round}
                        </span>
                        <span className="text-fg/90">{pt.score.toFixed(4)}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden bg-border">
                        <motion.div
                          className="h-full bg-accent"
                          initial={{ width: 0 }}
                          whileInView={{ width: `${pct}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.5, delay: idx * 0.08 }}
                        />
                      </div>
                      <div className="mt-1 truncate text-[9px] text-muted">
                        {pt.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-5 h-[2px] w-full overflow-hidden bg-border">
            <motion.div
              className={`h-full ${
                activeStep.tone === "amber" ? "bg-amber" : "bg-accent"
              }`}
              animate={{
                width: `${((activeIndex + 1) / steps.length) * 100}%`,
              }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Bottom split: Step inspector + Live trace log */}
        <div className="grid lg:grid-cols-[1.25fr_1fr]">
          <div className="border-b border-border p-5 md:p-6 lg:border-b-0 lg:border-r">
            <div className="mb-4 flex items-center justify-between text-[10px] uppercase tracking-widest text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Code2 size={11} className="text-accent" />
                node specification
              </span>
              <span className="tabular-nums">{activeStep.file}</span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${scenario.id}-${activeStep.id}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`rounded-sm border px-2 py-0.5 text-[10px] font-medium uppercase tracking-widest ${
                      activeStep.tone === "amber"
                        ? "border-amber/40 bg-amber/10 text-amber"
                        : "border-accent/40 bg-accent/10 text-accent"
                    }`}
                  >
                    {String(activeIndex + 1).padStart(2, "0")} /{" "}
                    {activeStep.label}
                  </span>
                  <span className="text-[11px] text-muted">
                    {activeStep.subtitle}
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-fg/80 md:text-[13px]">
                  {activeStep.summary}
                </p>

                <div className="mt-5 overflow-hidden rounded-sm border border-border bg-bg/90">
                  <div className="flex items-center justify-between border-b border-border px-3 py-1.5 text-[9px] uppercase tracking-widest text-muted">
                    <span>{activeStep.file}</span>
                    <span>python</span>
                  </div>
                  <pre className="overflow-x-auto p-3 text-[11px] leading-relaxed text-accent/90">
                    {activeStep.code}
                  </pre>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex flex-col bg-bg/40 p-5 md:p-6">
            <div className="mb-4 flex items-center justify-between text-[10px] uppercase tracking-widest text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Terminal size={11} className="text-accent" />
                search trace
              </span>
              <span className="tabular-nums">
                {visibleLogs.length} / {steps.length} events
              </span>
            </div>

            <div className="flex-1 space-y-1.5 font-mono text-[11px]">
              {visibleLogs.map((entry, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <motion.button
                    key={`${scenario.id}-log-${entry.id}`}
                    type="button"
                    onClick={() => selectStep(idx)}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex w-full items-start gap-2 rounded-sm border px-2.5 py-2 text-left transition-colors ${
                      isCurrent
                        ? entry.tone === "amber"
                          ? "border-amber/40 bg-amber/[0.06]"
                          : "border-accent/40 bg-accent/[0.06]"
                        : "border-transparent hover:border-border hover:bg-panel/60"
                    }`}
                  >
                    <span className="shrink-0 text-[10px] text-muted tabular-nums">
                      [{String(idx + 1).padStart(2, "0")}]
                    </span>
                    <span
                      className={`shrink-0 text-[10px] font-semibold tracking-wider ${LOG_COLORS[entry.logLevel]}`}
                    >
                      {entry.logLevel}
                    </span>
                    <span className="min-w-0 flex-1 text-fg/80">
                      {entry.logMessage}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 border-t border-border/70 pt-3 text-[10px] text-muted">
              <span className="truncate">
                <span className="text-accent">&gt;</span> {scenario.outcome}
              </span>
              <span className="shrink-0 tabular-nums">
                {String(activeIndex + 1).padStart(2, "0")}/
                {String(steps.length).padStart(2, "0")}
              </span>
            </div>
          </div>
        </div>

        {/* Paper benchmark strip */}
        <dl className="grid grid-cols-2 border-t border-border bg-bg/70 text-xs tabular-nums md:grid-cols-4">
          {BENCHMARK_STATS.map((stat, i) => (
            <div
              key={stat.label}
              className={`px-4 py-3.5 md:px-5 ${
                i < 2 ? "border-b border-border md:border-b-0" : ""
              } ${i % 2 === 0 ? "border-r border-border" : ""} ${
                i === 1 ? "md:border-r md:border-border" : ""
              }`}
            >
              <dt className="text-[10px] leading-snug text-muted">
                {stat.label}
              </dt>
              <dd className="mt-1 text-lg font-semibold text-accent">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
