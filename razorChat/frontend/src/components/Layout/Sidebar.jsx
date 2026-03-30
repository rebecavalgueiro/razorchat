import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Smartphone, Building2, Zap, Send, History,
  KanbanSquare, BarChart2, Bell,
} from 'lucide-react'

const NAV_GROUPS = [
  {
    label: 'Geral',
    items: [
      { to: '/',            icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/connections', icon: Smartphone,      label: 'Conexões' },
      { to: '/business',    icon: Building2,       label: 'Negócio' },
    ],
  },
  {
    label: 'Automação',
    items: [
      { to: '/rules',   icon: Zap,     label: 'Regras' },
      { to: '/blast',   icon: Send,    label: 'Disparos' },
      { to: '/history', icon: History, label: 'Histórico' },
    ],
  },
  {
    label: 'CRM',
    items: [
      { to: '/crm',       icon: KanbanSquare, label: 'Kanban' },
      { to: '/metrics',   icon: BarChart2,    label: 'Métricas' },
      { to: '/followups', icon: Bell,         label: 'Follow-ups' },
    ],
  },
]

function RazorIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 18L18 4" stroke="#C8A97E" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M4 12L10 6" stroke="#C8A97E" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.5" />
      <path d="M12 18L18 12" stroke="#C8A97E" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.5" />
    </svg>
  )
}

export default function Sidebar() {
  return (
    <aside className="w-60 min-h-screen bg-surface border-r border-border flex flex-col shrink-0">
      {/* Logo */}
      <div className="px-5 py-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center border border-primary/20 bg-primary/5">
            <RazorIcon />
          </div>
          <div>
            <p className="font-display text-xl leading-none tracking-wider">
              <span className="text-white">RAZOR</span><span className="text-primary">CHAT</span>
            </p>
            <p className="text-muted text-xs mt-0.5">Automação + CRM</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
        {NAV_GROUPS.map(({ label, items }) => (
          <div key={label}>
            <p className="page-label px-3 mb-1">{label}</p>
            <div className="space-y-0.5">
              {items.map(({ to, icon: Icon, label: lbl }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group relative
                    ${isActive
                      ? 'bg-primary/8 text-primary border border-primary/15'
                      : 'text-muted hover:text-white hover:bg-surface-2'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary rounded-r-full" />
                      )}
                      <Icon size={16} className={isActive ? 'text-primary' : 'text-muted group-hover:text-white'} />
                      {lbl}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-border">
        <p className="text-xs text-muted font-mono">v2.0.0</p>
      </div>
    </aside>
  )
}
