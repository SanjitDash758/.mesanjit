import { Briefcase, GraduationCap } from "lucide-react";

type Role = {
  title: string;
  company: string;
  period: string;
  summary?: string;
  groups?: { heading: string; bullets: string[] }[];
  bullets?: string[];
  type: "work" | "teaching";
};

const roles: Role[] = [
  {
    title: "Python Developer",
    company: "Babylon Resources Limited",
    period: "April 2024 – May 2025",
    type: "work",
    summary:
      "Contributed to production backend systems and AI-powered features across two live products.",
    groups: [
      {
        heading: "GPS 71 — Software Product",
        bullets: [
          "Developed backend features and integrations for a live production system.",
          "Investigated bugs and translated product requirements into reliable solutions.",
        ],
      },
      {
        heading: "Core Engineering",
        bullets: [
          "Developed and maintained REST APIs with a focus on reliability and clean backend design.",
          "Debugged backend issues and worked toward root-cause solutions.",
        ],
      },
    ],
  },
  {
    title: "Math & Chemistry Teacher",
    company: "Green View Model High School",
    period: "December 2019 – January 2024",
    type: "teaching",
    summary:
      "Taught Mathematics and Chemistry at the high-school level, developing students’ problem-solving, analytical reasoning, and conceptual understanding.",
    bullets: [
      "Explained complex mathematical and scientific concepts in a clear, structured way.",
      
      "Developed strong analytical thinking and communication skills through teaching and mentoring.",
    ],
  },
];

export default function WorkExperience() {
  return (
    <section id="experience" className="mx-auto max-w-6xl px-6 py-24">
      <div className="text-xs text-muted">
            <span className="text-accent">$</span> ls employment history/
          </div>
      
      <h2 className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">
        Track Record - From Classrooms to Backends
      </h2>

      <div className="mt-10 space-y-6">
        {roles.map((role) => {
          const Icon = role.type === "work" ? Briefcase : GraduationCap;
          return (
            <article
              key={`${role.title}-${role.company}`}
              className="rounded-xl border border-border bg-panel/50 p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-lg border border-border bg-bg p-2 text-accent">
                    <Icon size={14} />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold tracking-tight text-fg md:text-lg">
                      {role.title}
                    </h3>
                    <p className="mt-0.5 text-sm text-muted">{role.company}</p>
                  </div>
                </div>
                <span className="rounded-full border border-border px-2.5 py-0.5 font-mono text-[10px] text-muted">
                  {role.period}
                </span>
              </div>

              {role.summary && (
                <p className="mt-4 text-sm leading-relaxed text-fg/80">
                  {role.summary}
                </p>
              )}

              {role.groups && (
                <div className="mt-5 space-y-5">
                  {role.groups.map((group) => (
                    <div key={group.heading}>
                      <h4 className="text-xs font-semibold tracking-wide text-fg/90">
                        {group.heading}
                      </h4>
                      <ul className="mt-2 space-y-1.5">
                        {group.bullets.map((b) => (
                          <li
                            key={b}
                            className="flex gap-2 text-sm leading-relaxed text-fg/75"
                          >
                            <span
                              aria-hidden
                              className="mt-2 h-1 w-1 flex-none rounded-full bg-accent/70"
                            />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {role.bullets && (
                <ul className="mt-4 space-y-1.5">
                  {role.bullets.map((b) => (
                    <li
                      key={b}
                      className="flex gap-2 text-sm leading-relaxed text-fg/75"
                    >
                      <span
                        aria-hidden
                        className="mt-2 h-1 w-1 flex-none rounded-full bg-accent/70"
                      />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}