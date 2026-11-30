import { NavLink } from 'react-router-dom'
import { useExpertName } from './api/expert'

export function AppShell({ children }: { children: React.ReactNode }) {
  const expertName = useExpertName()
  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
            <rect width="36" height="36" rx="8" fill="#ffffff" />
            <path d="M8 26V10h4.2l5.8 9.2L23.8 10H28v16h-3.6V16.2L19.6 24h-3.2l-4.8-7.8V26H8z" fill="#0b3a82" />
          </svg>
          <div>
            <span className="brand-title">ИНГОССТРАХ</span>
            <span className="brand-sub">{expertName || 'Рабочее место эксперта'}</span>
          </div>
        </div>
        <nav className="tabs">
          <NavLink to="/schedule" className={({ isActive }) => (isActive ? 'active' : '')}>
            Расписание
          </NavLink>
          <NavLink to="/inspections" className={({ isActive }) => (isActive ? 'active' : '')}>
            Мои осмотры
          </NavLink>
        </nav>
      </header>
      <main className="main">{children}</main>
    </div>
  )
}
