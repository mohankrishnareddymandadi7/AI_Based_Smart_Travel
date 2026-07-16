import React from "react";
import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiX } from "react-icons/fi";
import { useAuth } from "../../hooks/useAuth";
import { NAV_LINKS, ADMIN_LINKS } from "../navbar/NavLinks";

const Sidebar = ({ isOpen, onClose }) => {
  const { isAdmin } = useAuth();

  const links = isAdmin ? [...NAV_LINKS, ...ADMIN_LINKS] : NAV_LINKS;

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-dark-800 border-r border-white/5 transition-all duration-300 flex-shrink-0 ${
          isOpen ? "w-64" : "w-16"
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
          <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center flex-shrink-0 glow-blue">
            <span className="text-lg">🚦</span>
          </div>
          {isOpen && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="font-display font-bold text-white text-sm leading-tight"
            >
              AI Smart<br />Traffic
            </motion.span>
          )}
        </div>

        {/* Nav Items */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {links.map((link) => (
            <SidebarItem key={link.path} link={link} collapsed={!isOpen} />
          ))}
        </nav>

        <div className="p-4 border-t border-white/5 text-center">
          {isOpen && <p className="text-xs text-slate-600">v1.0.0</p>}
        </div>
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 h-full w-64 bg-dark-800 border-r border-white/5 z-30 flex flex-col lg:hidden"
          >
            <div className="flex items-center justify-between px-4 py-5 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center glow-blue">
                  <span className="text-lg">🚦</span>
                </div>
                <span className="font-display font-bold text-white text-sm">AI Smart Traffic</span>
              </div>
              <button onClick={onClose} className="text-slate-400 hover:text-white">
                <FiX size={20} />
              </button>
            </div>
            <nav className="flex-1 py-4 overflow-y-auto">
              {links.map((link) => (
                <SidebarItem key={link.path} link={link} collapsed={false} onNav={onClose} />
              ))}
            </nav>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};

const SidebarItem = ({ link, collapsed, onNav }) => {
  const Icon = link.icon;
  return (
    <NavLink
      to={link.path}
      onClick={onNav}
      className={({ isActive }) =>
        `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
          isActive
            ? "bg-primary-600/20 text-primary-400 border border-primary-500/30"
            : "text-slate-400 hover:text-white hover:bg-white/5"
        }`
      }
    >
      <Icon size={18} className="flex-shrink-0" />
      {!collapsed && <span>{link.label}</span>}
    </NavLink>
  );
};

export default Sidebar;
