function AppLayout({ groups, currentPath, currentLabel, children }) {
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <a className="app-sidebar-brand" href="#/practica-s12">
          <span className="app-brand-mark" aria-hidden="true">U</span>
          <span>
            <strong>Utilería</strong>
            <small>Sistema de gestión</small>
          </span>
        </a>

        <nav className="app-navigation" aria-label="Secciones principales">
          {groups.map((group) => (
            <div className="app-navigation-group" key={group.label}>
              <p className="app-navigation-heading">{group.label}</p>
              {group.items.map((item) => (
                <a
                  key={item.path}
                  href={`#${item.path}`}
                  className="app-navigation-link"
                  aria-current={currentPath === item.path ? 'page' : undefined}
                >
                  <span className="navigation-indicator" aria-hidden="true" />
                  {item.label}
                </a>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <span className="app-system-name">Sistema de Gestión Empresarial - Utilería</span>
          <span className="app-current-section">{currentLabel}</span>
        </header>
        {children}
      </div>
    </div>
  )
}

export default AppLayout
