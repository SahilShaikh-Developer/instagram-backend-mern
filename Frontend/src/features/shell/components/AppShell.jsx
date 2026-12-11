import { Outlet } from "react-router";
import "../../../design-system/index.scss";
import "../style/shell.scss";
import MainNav from "./MainNav";

const AppShell = () => {
  return (
    <div data-ds="" data-theme="dark" className="app-shell ds-app-shell">
      <div className="ds-ambient-bg" aria-hidden="true" />
      <a className="ds-skip-link" href="#main">
        Skip to content
      </a>
      <MainNav />
      <main id="main" className="ds-shell-main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
};

export default AppShell;
