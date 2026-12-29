import { NavLink } from "react-router-dom";
import { navItems } from "../../static/data";

/**
 * Primary navigation.
 *
 * `active` (a 1-based index) is still accepted for backwards compatibility
 * with existing callers, but the current route decides the active item so the
 * highlight stays correct on direct navigation and refresh. The original also
 * emitted list items without a `key`, which React warns about.
 */
const Navbar = ({ active, mobile = false }) => {
  if (mobile) {
    return (
      <nav aria-label="Main">
        <ul className="py-2">
          {navItems.map((item, index) => (
            <li key={item.url}>
              <NavLink
                to={item.url}
                end={item.url === "/"}
                className={({ isActive }) =>
                  `block px-4 py-3 text-[15px] font-medium transition ${
                    isActive || active === index + 1
                      ? "text-brand-700 bg-brand-50 border-l-[3px] border-brand-600"
                      : "text-ink-700 hover:bg-ink-50 border-l-[3px] border-transparent"
                  }`
                }
              >
                {item.title}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label="Main" className="hidden lg:block">
      <ul className="flex items-center">
        {navItems.map((item, index) => (
          <li key={item.url} className="relative">
            <NavLink
              to={item.url}
              end={item.url === "/"}
              className={({ isActive }) =>
                `relative block px-5 py-2 text-[15px] font-medium transition ${
                  isActive || active === index + 1
                    ? "text-white"
                    : "text-white/75 hover:text-white"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {item.title}
                  {(isActive || active === index + 1) && (
                    <span className="absolute -bottom-1 left-5 right-5 h-[3px] bg-white rounded-full" />
                  )}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default Navbar;
