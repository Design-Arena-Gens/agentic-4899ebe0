"use client";

import { FormEvent, useMemo, useState } from "react";

type TaskImpact = "High" | "Medium" | "Low";
type EnergyBand = "Deep Focus" | "Contextual" | "Maintenance";
type TaskStatus = "Planned" | "In Progress" | "Complete";

type Task = {
  id: string;
  title: string;
  area: string;
  impact: TaskImpact;
  duration: number;
  energy: EnergyBand;
  status: TaskStatus;
};

type HealthSnapshot = {
  sleep: number;
  stress: number;
  steps: number;
  hydration: number;
  mood: "Grounded" | "Motivated" | "Fatigued" | "Anxious" | "Balanced";
  energy: number;
};

const DEFAULT_TASKS: Task[] = [
  {
    id: "1",
    title: "Design tomorrow's focus block",
    area: "Strategy",
    impact: "High",
    duration: 45,
    energy: "Deep Focus",
    status: "Planned",
  },
  {
    id: "2",
    title: "30-minute mobility + breath work",
    area: "Recovery",
    impact: "Medium",
    duration: 30,
    energy: "Maintenance",
    status: "Planned",
  },
  {
    id: "3",
    title: "Inbox zero sweep",
    area: "Operations",
    impact: "Low",
    duration: 25,
    energy: "Contextual",
    status: "Complete",
  },
];

const ROUTINE_CHECKLIST = [
  { id: "ritual-1", label: "Morning sunlight + movement" },
  { id: "ritual-2", label: "Protein dense lunch" },
  { id: "ritual-3", label: "Micro break every 60 minutes" },
  { id: "ritual-4", label: "Digital sunset 60 minutes before bed" },
];

const FOCUS_OPTIONS = ["Deep Work", "Strategic Clarity", "Recovery", "Creative Flow"] as const;

const impactStyles: Record<TaskImpact, string> = {
  High: "bg-rose-500/15 text-rose-300 border border-rose-400/30",
  Medium: "bg-amber-500/15 text-amber-300 border border-amber-400/30",
  Low: "bg-emerald-500/15 text-emerald-300 border border-emerald-400/30",
};

const energyStyles: Record<EnergyBand, string> = {
  "Deep Focus": "text-sky-300",
  Contextual: "text-emerald-300",
  Maintenance: "text-indigo-200",
};

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(DEFAULT_TASKS);
  const [health, setHealth] = useState<HealthSnapshot>({
    sleep: 7.4,
    stress: 4,
    steps: 7200,
    hydration: 68,
    mood: "Balanced",
    energy: 72,
  });
  const [checkmarks, setCheckmarks] = useState<Record<string, boolean>>({
    "ritual-1": false,
    "ritual-2": true,
    "ritual-3": false,
    "ritual-4": false,
  });
  const [focusSelection, setFocusSelection] = useState<string[]>(["Deep Work", "Recovery"]);
  const [primaryIntent, setPrimaryIntent] = useState(
    "Ship meaningful work blocks while protecting recovery.",
  );
  const [aiPlan, setAiPlan] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskImpact, setNewTaskImpact] = useState<TaskImpact>("Medium");
  const [newTaskDuration, setNewTaskDuration] = useState(40);
  const [newTaskEnergy, setNewTaskEnergy] = useState<EnergyBand>("Deep Focus");
  const [newTaskArea, setNewTaskArea] = useState("Product");

  const completionRate = useMemo(() => {
    const done = tasks.filter((task) => task.status === "Complete").length;
    return tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100);
  }, [tasks]);

  const focusLoad = useMemo(() => {
    const deepMinutes = tasks
      .filter((task) => task.energy === "Deep Focus" && task.status !== "Complete")
      .reduce((acc, task) => acc + task.duration, 0);
    return Math.min(100, Math.round((deepMinutes / 240) * 100));
  }, [tasks]);

  const recoveryScore = useMemo(() => {
    const hydrationScore = Math.min(100, Math.round((health.hydration / 100) * 120));
    const sleepScore = Math.min(100, Math.round((health.sleep / 8) * 100));
    const stressScore = 100 - health.stress * 10;
    return Math.round((hydrationScore + sleepScore + stressScore) / 3);
  }, [health]);

  const readinessScore = useMemo(() => {
    const metrics =
      (health.energy * 0.4 + recoveryScore * 0.3 + (100 - health.stress * 10) * 0.3) / 100;
    return Math.round(metrics * 100);
  }, [health, recoveryScore]);

  const activeRituals = useMemo(
    () => ROUTINE_CHECKLIST.filter((item) => checkmarks[item.id]).length,
    [checkmarks],
  );

  const toggleTaskStatus = (id: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        if (task.status === "Planned") return { ...task, status: "In Progress" };
        if (task.status === "In Progress") return { ...task, status: "Complete" };
        return { ...task, status: "Planned" };
      }),
    );
  };

  const addTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newTaskTitle.trim()) return;
    const task: Task = {
      id: `task-${Date.now()}`,
      title: newTaskTitle.trim(),
      area: newTaskArea.trim() || "Focus",
      impact: newTaskImpact,
      duration: newTaskDuration,
      energy: newTaskEnergy,
      status: "Planned",
    };
    setTasks((prev) => [task, ...prev]);
    setNewTaskTitle("");
    setNewTaskDuration(40);
    setNewTaskImpact("Medium");
    setNewTaskEnergy("Deep Focus");
    setNewTaskArea("Product");
  };

  const toggleFocus = (focus: string) => {
    setFocusSelection((prev) =>
      prev.includes(focus) ? prev.filter((item) => item !== focus) : [...prev, focus],
    );
  };

  const toggleCheckmark = (id: string) => {
    setCheckmarks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const aiContext = useMemo(() => {
    const taskLines = tasks
      .slice(0, 5)
      .map(
        (task) =>
          `• ${task.title} (${task.impact} impact, ${task.duration} min, ${task.energy}) → ${task.status}`,
      )
      .join("\n");

    const ritualSummary = ROUTINE_CHECKLIST.map(
      (item) => `${checkmarks[item.id] ? "✅" : "⬜️"} ${item.label}`,
    ).join("\n");

    return `
Primary intent: ${primaryIntent}
Focus areas: ${focusSelection.join(", ") || "None selected"}
Mood: ${health.mood} | Energy: ${health.energy}% | Stress: ${health.stress}/10
Sleep: ${health.sleep}h | Steps: ${health.steps} | Hydration: ${health.hydration} oz

Top tasks:
${taskLines || "• No active tasks"}

Ritual adherence:
${ritualSummary}
`;
  }, [tasks, focusSelection, primaryIntent, health, checkmarks]);

  const requestPlan = async () => {
    setIsGenerating(true);
    setAiError(null);
    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          context: aiContext,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to reach the AI planner. Try again shortly.");
      }

      const data = (await response.json()) as { result?: string; error?: string };
      if (data.error) {
        throw new Error(data.error);
      }

      setAiPlan(data.result ?? "No guidance returned. Adjust your inputs and try again.");
    } catch (error) {
      setAiError(
        error instanceof Error
          ? error.message
          : "The AI coach is unavailable right now. Please try again later.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full justify-center px-4 pb-16 pt-10 sm:px-8 md:px-12 lg:px-16">
      <div className="absolute inset-0 -z-10 opacity-60 blur-3xl">
        <div className="mx-auto h-full max-w-6xl bg-gradient-to-br from-sky-500/10 via-emerald-500/5 to-indigo-500/10" />
      </div>

      <main className="w-full max-w-6xl space-y-10 text-slate-100">
        <section className="gradient-border relative overflow-hidden rounded-3xl bg-slate-900/40 p-8 shadow-2xl">
          <div className="absolute right-10 top-10 hidden h-32 w-32 rounded-full bg-sky-500/20 blur-3xl lg:block" />
          <div className="absolute -left-10 bottom-0 hidden h-36 w-36 rounded-full bg-emerald-500/20 blur-3xl lg:block" />

          <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="max-w-2xl space-y-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-700/60 bg-slate-900/70 px-4 py-2 text-xs uppercase tracking-[0.3em] text-slate-300/80">
                Agentic Balance
              </span>
              <h1 className="text-4xl font-semibold leading-tight text-slate-50 md:text-5xl">
                Run your day like a high-performing studio for both mind and body.
              </h1>
              <p className="text-lg text-slate-300/90 md:max-w-xl">
                Bring together deep work, recovery rituals, and adaptive guidance from an integrated
                AI coach. Set the intent for your day, measure the energy you have available, and
                get a focused plan that protects both progress and wellbeing.
              </p>
            </div>
            <div className="glass relative w-full max-w-sm rounded-2xl p-6 shadow-lg">
              <div className="text-sm uppercase tracking-[0.2em] text-slate-400">Readiness</div>
              <div className="mt-6 flex items-end justify-between">
                <div>
                  <p className="text-5xl font-semibold text-slate-50">{readinessScore}</p>
                  <p className="text-sm text-slate-400">Overall balance score</p>
                </div>
                <div className="rounded-full border border-sky-400/30 bg-sky-500/10 px-4 py-2 text-sm text-sky-200">
                  {focusSelection[0] ?? "Pick a focus"}
                </div>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3 text-sm text-slate-400">
                <div>
                  <p className="text-xs uppercase text-slate-500">Focus Load</p>
                  <p className="text-lg text-sky-200">{focusLoad}%</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-slate-500">Task Completion</p>
                  <p className="text-lg text-emerald-200">{completionRate}%</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-slate-500">Rituals</p>
                  <p className="text-lg text-rose-200">
                    {activeRituals}/{ROUTINE_CHECKLIST.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="glass relative overflow-hidden rounded-3xl p-8 shadow-2xl">
            <div className="absolute -right-20 top-20 hidden h-48 w-48 rounded-full bg-sky-500/20 blur-3xl xl:block" />
            <header className="relative z-10 mb-8 flex flex-col gap-2">
              <h2 className="text-2xl font-semibold text-slate-50">Productivity Control Center</h2>
              <p className="text-sm text-slate-400">
                Design your work blocks, balance energy demands, and keep the most strategic moves
                visible.
              </p>
            </header>

            <form
              onSubmit={addTask}
              className="relative z-10 mb-8 grid gap-4 rounded-2xl border border-slate-700/60 bg-slate-900/60 p-5 md:grid-cols-5 md:items-end"
            >
              <div className="md:col-span-2">
                <label className="text-xs uppercase tracking-[0.2em] text-slate-500">
                  Task Title
                </label>
                <input
                  value={newTaskTitle}
                  onChange={(event) => setNewTaskTitle(event.target.value)}
                  placeholder="Capture the next high-leverage move"
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Impact</label>
                <select
                  value={newTaskImpact}
                  onChange={(event) => setNewTaskImpact(event.target.value as TaskImpact)}
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Duration</label>
                <input
                  value={newTaskDuration}
                  onChange={(event) => setNewTaskDuration(Number(event.target.value))}
                  type="number"
                  min={10}
                  max={180}
                  step={5}
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Energy</label>
                <select
                  value={newTaskEnergy}
                  onChange={(event) => setNewTaskEnergy(event.target.value as EnergyBand)}
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                >
                  <option value="Deep Focus">Deep Focus</option>
                  <option value="Contextual">Contextual</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
              <div className="md:col-span-2 lg:col-span-1">
                <label className="text-xs uppercase tracking-[0.2em] text-slate-500">Domain</label>
                <input
                  value={newTaskArea}
                  onChange={(event) => setNewTaskArea(event.target.value)}
                  placeholder="Product, Ops..."
                  className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                />
              </div>
              <button
                type="submit"
                className="md:col-span-3 inline-flex h-11 items-center justify-center rounded-xl bg-sky-500/90 px-4 text-sm font-medium text-slate-50 transition hover:bg-sky-400/90 focus:outline-none focus:ring-2 focus:ring-sky-400/40 md:h-10 md:justify-self-end lg:col-span-1"
              >
                Add to Strategy
              </button>
            </form>

            <div className="relative z-10 grid gap-4 md:grid-cols-2">
              {tasks.map((task) => (
                <button
                  key={task.id}
                  onClick={() => toggleTaskStatus(task.id)}
                  className="group flex flex-col gap-3 rounded-2xl border border-slate-700/60 bg-slate-900/50 p-5 text-left transition hover:border-sky-400/40 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${impactStyles[task.impact]}`}
                    >
                      {task.impact} Impact
                    </span>
                    <span className={`text-sm ${energyStyles[task.energy]}`}>{task.energy}</span>
                  </div>
                  <h3 className="text-lg font-medium text-slate-100">{task.title}</h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span className="rounded-full border border-slate-700/60 px-3 py-1 uppercase tracking-widest text-[10px] text-slate-400">
                      {task.area}
                    </span>
                    <span>{task.duration} min</span>
                    <span
                      className={`rounded-full px-3 py-1 font-medium ${
                        task.status === "Complete"
                          ? "bg-emerald-500/20 text-emerald-200"
                          : task.status === "In Progress"
                          ? "bg-sky-500/20 text-sky-200"
                          : "bg-slate-800/80 text-slate-300"
                      }`}
                    >
                      {task.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Tap to cycle status and keep your focus board aligned.
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-8">
            <div className="glass rounded-3xl p-6 shadow-lg">
              <header className="mb-6 space-y-1">
                <h3 className="text-xl font-semibold text-slate-50">Daily Intent</h3>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                  Aim for today
                </p>
              </header>
              <textarea
                value={primaryIntent}
                onChange={(event) => setPrimaryIntent(event.target.value)}
                className="min-h-[120px] w-full rounded-2xl border border-slate-700/60 bg-slate-900/60 p-4 text-sm text-slate-100 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
              />
              <div className="mt-5 flex flex-wrap gap-3">
                {FOCUS_OPTIONS.map((focus) => {
                  const active = focusSelection.includes(focus);
                  return (
                    <button
                      key={focus}
                      onClick={() => toggleFocus(focus)}
                      className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.2em] transition ${
                        active
                          ? "border-sky-400/60 bg-sky-500/10 text-sky-100"
                          : "border-slate-700/60 bg-slate-900/60 text-slate-400 hover:border-slate-500/60"
                      }`}
                    >
                      {focus}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="glass rounded-3xl p-6 shadow-lg">
              <header className="mb-6 space-y-1">
                <h3 className="text-xl font-semibold text-slate-50">Ritual Rhythm</h3>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
                  Consistency score
                </p>
              </header>
              <div className="space-y-3">
                {ROUTINE_CHECKLIST.map((item) => (
                  <label
                    key={item.id}
                    className={`flex cursor-pointer items-center justify-between rounded-2xl border border-slate-700/60 bg-slate-900/50 px-4 py-3 transition hover:border-sky-400/30 ${
                      checkmarks[item.id] ? "border-emerald-400/40 bg-emerald-500/10" : ""
                    }`}
                  >
                    <span className="text-sm text-slate-200">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={!!checkmarks[item.id]}
                      onChange={() => toggleCheckmark(item.id)}
                      className="h-5 w-5 rounded border border-slate-600 bg-slate-900 text-emerald-400 focus:ring-emerald-400"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          <div className="glass rounded-3xl p-8 shadow-2xl">
            <header className="mb-6">
              <h2 className="text-2xl font-semibold text-slate-50">Health Intelligence</h2>
              <p className="text-sm text-slate-400">
                Capture biometric signals and let the system translate them into actionable nudges.
              </p>
            </header>

            <div className="grid gap-6 md:grid-cols-2">
              <StatMeter
                label="Sleep (hrs)"
                value={health.sleep}
                min={4}
                max={9}
                step={0.1}
                onChange={(value) => setHealth((prev) => ({ ...prev, sleep: value }))}
                accent="#818cf8"
              />
              <StatMeter
                label="Stress"
                value={health.stress}
                min={0}
                max={10}
                onChange={(value) => setHealth((prev) => ({ ...prev, stress: value }))}
                accent="#f472b6"
              />
              <StatMeter
                label="Steps"
                value={health.steps}
                min={0}
                max={15000}
                step={500}
                onChange={(value) => setHealth((prev) => ({ ...prev, steps: value }))}
                accent="#34d399"
              />
              <StatMeter
                label="Hydration (oz)"
                value={health.hydration}
                min={0}
                max={128}
                step={4}
                onChange={(value) => setHealth((prev) => ({ ...prev, hydration: value }))}
                accent="#38bdf8"
              />
              <StatMeter
                label="Energy (%)"
                value={health.energy}
                min={0}
                max={100}
                onChange={(value) => setHealth((prev) => ({ ...prev, energy: value }))}
                accent="#facc15"
              />
              <div className="rounded-2xl border border-slate-700/60 bg-slate-900/60 p-5">
                <label className="text-xs uppercase tracking-[0.3em] text-slate-500">Mood</label>
                <select
                  value={health.mood}
                  onChange={(event) =>
                    setHealth((prev) => ({
                      ...prev,
                      mood: event.target.value as HealthSnapshot["mood"],
                    }))
                  }
                  className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
                >
                  <option value="Grounded">Grounded</option>
                  <option value="Motivated">Motivated</option>
                  <option value="Fatigued">Fatigued</option>
                  <option value="Anxious">Anxious</option>
                  <option value="Balanced">Balanced</option>
                </select>
              </div>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <MetricTile label="Recovery Index" value={recoveryScore} tone="emerald" />
              <MetricTile label="Focus Capacity" value={focusLoad} tone="sky" />
              <MetricTile label="Completion Rate" value={completionRate} tone="violet" />
            </div>
          </div>

          <div className="glass flex h-full flex-col overflow-hidden rounded-3xl shadow-2xl">
            <div className="border-b border-slate-700/60 p-8">
              <header className="space-y-2">
                <h2 className="text-2xl font-semibold text-slate-50">Integrated AI Coach</h2>
                <p className="text-sm text-slate-400">
                  The agent analyses your workload and bio data to craft a cadence that protects deep
                  work and nervous system balance.
                </p>
              </header>
              <button
                onClick={requestPlan}
                disabled={isGenerating}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 px-5 py-3 text-sm font-medium text-slate-950 transition hover:from-sky-400 hover:to-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isGenerating ? "Synthesizing insights..." : "Generate Adaptive Plan"}
              </button>
              {aiError ? (
                <p className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-100">
                  {aiError}
                </p>
              ) : (
                <p className="mt-3 text-xs text-slate-500">
                  You can click through tasks and rituals to refine the context for the agent.
                </p>
              )}
            </div>
            <div className="flex-1 overflow-auto p-8">
              <pre className="whitespace-pre-wrap text-sm leading-relaxed text-slate-100">
                {aiPlan ??
                  "Press the button above and receive a time-blocked plan plus micro-recovery plays tailored to your current metrics."}
              </pre>
            </div>
            <div className="border-t border-slate-700/60 bg-slate-900/70 p-6 text-xs text-slate-400">
              Context shared with AI:
              <pre className="mt-2 max-h-48 overflow-auto rounded-xl border border-slate-800/80 bg-slate-950/80 p-4 text-[11px] leading-relaxed text-slate-400">
                {aiContext.trim()}
              </pre>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

type StatMeterProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  accent: string;
  onChange: (value: number) => void;
};

function StatMeter({ label, value, min, max, step = 1, onChange, accent }: StatMeterProps) {
  const relative = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  const formattedValue = Number.isInteger(value) ? value : value.toFixed(1);
  return (
    <div className="rounded-2xl border border-slate-700/60 bg-slate-900/60 p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-semibold text-slate-100">{formattedValue}</p>
        </div>
        <div className="relative h-16 w-16">
          <svg className="h-full w-full -rotate-90 transform text-slate-800" viewBox="0 0 36 36">
            <path
              className="text-slate-800"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
              strokeDasharray="100, 100"
              d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={`${relative}, 100`}
              stroke={accent}
              d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <div
            className="absolute inset-0 rounded-full opacity-50 blur-sm"
            style={{
              background: `radial-gradient(circle at 30% 30%, ${accent}33, transparent 65%)`,
            }}
          />
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-800"
      />
    </div>
  );
}

type MetricTileProps = {
  label: string;
  value: number;
  tone: "emerald" | "sky" | "violet";
};

function MetricTile({ label, value, tone }: MetricTileProps) {
  const toneStyles: Record<MetricTileProps["tone"], string> = {
    emerald: "from-emerald-400/40 to-teal-400/40 text-emerald-200",
    sky: "from-sky-400/40 to-blue-400/40 text-sky-200",
    violet: "from-violet-400/40 to-fuchsia-400/40 text-violet-200",
  };

  return (
    <div className="rounded-2xl border border-slate-700/60 bg-slate-900/60 p-4">
      <p className="text-xs uppercase tracking-[0.3em] text-slate-500">{label}</p>
      <div className="mt-3 flex items-end justify-between">
        <span className="text-3xl font-semibold text-slate-100">{value}</span>
        <span
          className={`rounded-full bg-gradient-to-r px-4 py-1 text-xs font-medium ${toneStyles[tone]}`}
        >
          {value >= 70 ? "Optimal" : value >= 50 ? "Stable" : "Needs support"}
        </span>
      </div>
    </div>
  );
}
