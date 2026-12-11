import { Link, NavLink } from "react-router";
import {
  Button,
  Avatar,
  Home,
  IconButton,
  LogOut,
  PlusSquare,
  Search,
  Settings,
  User,
} from "../../../design-system";
import { useShellLogout } from "./useShellLogout";

const MainNav = () => {
  const { user, logoutLoading, logoutError, handleLogoutClick } = useShellLogout();

  const navItems = [
    { to: "/", label: "Home", Icon: Home, end: true, mobileVisible: true },
    { to: "/search", label: "Search", Icon: Search, end: false, mobileVisible: true },
    { to: "/create-post", label: "Create", Icon: PlusSquare, end: false, mobileVisible: true },
    ...(user?.username
      ? [
          {
            to: `/profile/${encodeURIComponent(user.username)}`,
            label: "Profile",
            Icon: User,
            end: false,
            mobileVisible: true,
          },
        ]
      : []),
    {
      to: "/settings/profile",
      label: "Edit profile",
      Icon: Settings,
      end: false,
      mobileVisible: false,
    },
  ];

  const getNavLinkClass = ({ isActive }) =>
    isActive ? "ds-shell-nav-link is-active" : "ds-shell-nav-link";

  return (
    <>
      <header className="ds-glass ds-glass--medium ds-shell-topbar">
        <div className="ds-shell-topbar-row">
          <span className="ds-shell-wordmark">Insta</span>
          <IconButton
            variant="ghost"
            size="md"
            aria-label={logoutLoading ? "Logging out..." : "Logout"}
            title={logoutLoading ? "Logging out..." : "Logout"}
            disabled={logoutLoading}
            onClick={handleLogoutClick}
          >
            <LogOut size={20} />
          </IconButton>
        </div>
        {logoutError && (
          <p className="ds-shell-error" role="alert">
            {logoutError}
          </p>
        )}
      </header>

      <nav aria-label="Main" className="ds-glass ds-glass--medium ds-shell-nav">
        <div className="ds-shell-nav-brand">
          <span className="ds-shell-wordmark">Insta</span>
        </div>

        <ul className="ds-shell-nav-list">
          {navItems.map((item) => {
            const IconComponent = item.Icon;
            return (
              <li
                key={item.to}
                className={
                  item.mobileVisible
                    ? "ds-shell-nav-item"
                    : "ds-shell-nav-item ds-shell-nav-item--desktop-tablet"
                }
              >
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={getNavLinkClass}
                  aria-label={item.label}
                  title={item.label}
                >
                  <IconComponent size={20} />
                  <span className="ds-shell-nav-label">{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>

        <div className="ds-shell-nav-footer">
          {user?.username && (
            <Link
              to={`/profile/${encodeURIComponent(user.username)}`}
              className="ds-shell-user-link"
              title={user.username}
              aria-label={user.username}
            >
              <Avatar
                size="sm"
                src={user.profileImage}
                alt={`${user.username}'s avatar`}
                name={user.username}
              />
              <span className="ds-shell-user-name">{user.username}</span>
            </Link>
          )}

          <div className="ds-shell-logout-full">
            <Button
              variant="secondary"
              size="md"
              className="ds-shell-logout-btn"
              leftIcon={<LogOut size={18} />}
              disabled={logoutLoading}
              onClick={handleLogoutClick}
            >
              {logoutLoading ? "Logging out..." : "Logout"}
            </Button>
          </div>

          <div className="ds-shell-logout-rail">
            <IconButton
              variant="glass"
              size="md"
              aria-label={logoutLoading ? "Logging out..." : "Logout"}
              title={logoutLoading ? "Logging out..." : "Logout"}
              disabled={logoutLoading}
              onClick={handleLogoutClick}
            >
              <LogOut size={20} />
            </IconButton>
          </div>

          {logoutError && (
            <p className="ds-shell-error" role="alert">
              {logoutError}
            </p>
          )}
        </div>
      </nav>
    </>
  );
};

export default MainNav;
