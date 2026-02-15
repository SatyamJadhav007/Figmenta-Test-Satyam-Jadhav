import { BookmarkIcon, LogOutIcon, SunIcon, MoonIcon } from "lucide-react";
import { Link } from "react-router";
import useAuthUser from "../hooks/useAuthUser";
import useLogout from "../hooks/useLogout";
import ThemeSelector from "./ThemeSelector";
import { useThemeStore } from "../store/useThemeStore";

const Navbar = () => {
  const { authUser } = useAuthUser();
  const { logoutMutation } = useLogout();
  const { toggleDarkMode, isDark } = useThemeStore();

  return (
    <nav className="bg-base-200 border-b border-base-300 sticky top-0 z-30 h-16 flex items-center">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between w-full">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <BookmarkIcon className="size-8 text-primary" />
            <span className="text-2xl font-bold font-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-wider">
              Bookmarks
            </span>
          </Link>

          {/* Right Side */}
          <div className="flex items-center gap-2 sm:gap-3">
            {authUser && (
              <span className="text-sm text-base-content/70 hidden sm:inline">
                Hi, <span className="font-semibold text-base-content">{authUser.fullName}</span>
              </span>
            )}

            {/* Dark Mode Toggle */}
            <button
              className="btn btn-ghost btn-circle"
              onClick={toggleDarkMode}
              title={isDark() ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDark() ? (
                <SunIcon className="h-5 w-5 text-base-content opacity-70" />
              ) : (
                <MoonIcon className="h-5 w-5 text-base-content opacity-70" />
              )}
            </button>

            <ThemeSelector />

            <button
              className="btn btn-ghost btn-circle"
              onClick={logoutMutation}
              title="Logout"
            >
              <LogOutIcon className="h-5 w-5 text-base-content opacity-70" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};
export default Navbar;
