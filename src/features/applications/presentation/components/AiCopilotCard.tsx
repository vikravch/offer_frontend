import {
  BotIcon,
  BrainIcon,
  DocumentIcon,
  LockIcon,
  MailIcon,
} from '../../../../components/atoms/Icons'

const UPCOMING_TOOLS = [
  { id: 'cv', label: 'Adapt CV to Job Description', Icon: DocumentIcon },
  { id: 'cover-letter', label: 'Generate Cover Letter', Icon: MailIcon },
  { id: 'interview-prep', label: 'Interview Preparation Hub', Icon: BrainIcon },
] as const

export function AiCopilotCard() {
  return (
    <aside
      aria-labelledby="ai-copilot-heading"
      className="relative flex flex-col justify-between overflow-hidden rounded-card border border-border/30 bg-surface-high p-6 shadow-[0_4px_16px_rgba(61,68,64,0.04)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-6 -bottom-6 h-32 w-32 rounded-full bg-primary-soft/40 blur-xl"
      />

      <div className="relative z-10">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BotIcon className="h-5 w-5 shrink-0 text-primary" />
            <h2
              id="ai-copilot-heading"
              className="text-sm font-bold text-primary"
            >
              AI Career Copilot
            </h2>
          </div>
          <span className="rounded-pill border border-border/30 bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
            Coming Soon
          </span>
        </div>

        <p className="mb-4 text-xs leading-relaxed text-muted-foreground">
          Leverage contextual AI tools designed to optimize your job hunt workflow
          instantly.
        </p>

        <ul className="space-y-2">
          {UPCOMING_TOOLS.map(({ id, label, Icon }) => (
            <li
              key={id}
              className="flex items-center justify-between gap-2 rounded-control border border-surface-container bg-background/85 px-3 py-2.5"
            >
              <span className="flex items-center gap-2 text-xs font-medium text-foreground">
                <Icon className="h-4 w-4 shrink-0 text-primary" />
                <span>{label}</span>
              </span>
              <LockIcon className="h-3.5 w-3.5 shrink-0 text-outline" />
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
