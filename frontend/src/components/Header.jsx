import React, { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { SETTINGS_API } from "../api";

function Header() {
  const location = useLocation();
  const path = location.pathname;

  const [menuOpen, setMenuOpen] = useState(false);
  const [settings, setSettings] = useState(null);

  // Reusable nav link class — single line, clean hover/active state
  const navClass = (isActive) =>
    `inline-flex items-center gap-1 py-1.5 text-[#333] hover:text-[#8b0000] font-serif whitespace-nowrap transition-colors
     hover:underline hover:underline-offset-8 hover:decoration-2
     ${isActive ? "text-[#8b0000] underline underline-offset-8 decoration-2 font-semibold" : ""}`;

  // Dropdown item class
  const dropdownClass = (isActive) =>
    `block px-3 py-2 text-sm text-[#333] hover:text-[#8b0000] hover:bg-gray-50 rounded font-serif whitespace-nowrap transition-colors
     ${isActive ? "text-[#8b0000] font-semibold bg-gray-50" : ""}`;

  useEffect(() => {
    fetch(SETTINGS_API.SITE)
      .then((res) => res.json())
      .then((data) => setSettings(data))
      .catch((err) => console.error("Error fetching settings:", err));
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [path]);

  return (
    <>
      {/* TOP BAR Email and Phone */}
      <div className="bg-[#8b0000] text-white text-[13px] sm:text-[14px] py-2 font-bold">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 flex justify-between items-center flex-wrap gap-2">
          <div className="flex gap-5 flex-wrap items-center">
            <span>
              <i className="fas fa-phone mr-1.5"></i>
              {settings?.phone || "(048) 9232004"}
            </span>
            <span>
              <i className="fas fa-envelope mr-1.5"></i>
              {settings?.email || "principal.smc.health@punjab.gov.pk"}
            </span>
          </div>
          <div className="flex gap-4">
            {settings?.socialLinks?.facebook && (
              <a
                href={settings.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-[#ddd]"
              >
                <i className="fab fa-facebook-f"></i>
              </a>
            )}
            {settings?.socialLinks?.instagram && (
              <a
                href={settings.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-[#ddd]"
              >
                <i className="fab fa-instagram"></i>
              </a>
            )}
            {settings?.socialLinks?.linkedin &&
              settings.socialLinks.linkedin !== "#" && (
                <a
                  href={settings.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white hover:text-[#ddd]"
                >
                  <i className="fab fa-linkedin"></i>
                </a>
              )}
          </div>
        </div>
      </div>

      {/* NAVBAR */}
      <nav className="sticky top-0 bg-[#fefefe] border-b border-gray-100 shadow-sm py-2 z-[1000]">
        <div className="max-w-[1360px] mx-auto px-4 lg:px-6 flex items-center justify-between gap-6 relative">
          {/* Logo */}
          <NavLink to="/" className="shrink-0 z-[1100]">
            <img
              src="/images/logo.png"
              alt="Logo"
              className="h-16 md:h-20 w-auto object-contain"
            />
          </NavLink>

          {/* Hamburger */}
          <button
            className="block xl:hidden text-2xl text-[#333] p-2 z-[1100]"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle Menu"
          >
            <i className={`fas ${menuOpen ? "fa-times" : "fa-bars"}`}></i>
          </button>

          {/* MENU */}
          <ul
            className={`flex-col xl:flex-row xl:items-center gap-3 xl:gap-5 text-[13px] 2xl:text-[14px] w-full xl:w-auto bg-white xl:bg-transparent absolute xl:static top-full left-0 px-6 py-4 xl:p-0 shadow-lg xl:shadow-none border-t xl:border-0 border-gray-100 z-[1000] ${
              menuOpen ? "flex" : "hidden xl:flex"
            }`}
          >
            {/* HOME */}
            <li>
              <NavLink to="/Home" className={({ isActive }) => navClass(isActive)}>
                HOME
              </NavLink>
            </li>

            {/* ABOUT US DROPDOWN */}
            <li className="xl:relative group">
              <NavLink
                to="/vision-mission"
                className={() =>
                  navClass(
                    path.startsWith("/vision-mission") ||
                      path.startsWith("/principal-message")
                  )
                }
              >
                ABOUT US <i className="fas fa-chevron-down text-[10px]" />
              </NavLink>

              <ul className="hidden xl:absolute xl:top-full xl:left-0 rounded-md xl:min-w-[180px] xl:p-1.5 bg-white border border-gray-100 flex-col group-hover:flex shadow-lg z-[1000]">
                <li>
                  <NavLink
                    to="/vision-mission"
                    className={({ isActive }) => dropdownClass(isActive)}
                  >
                    Vision &amp; Mission
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/principal-message"
                    className={({ isActive }) => dropdownClass(isActive)}
                  >
                    Principal&apos;s Message
                  </NavLink>
                </li>
              </ul>
            </li>

            {/* ADMISSIONS DROPDOWN */}
            <li className="xl:relative group">
              <NavLink
                to="/admission-criteria"
                className={() => navClass(path.startsWith("/admission"))}
              >
                ADMISSIONS <i className="fas fa-chevron-down text-[10px]" />
              </NavLink>

              <ul className="hidden xl:absolute xl:top-full xl:left-0 rounded-md xl:min-w-[180px] xl:p-1.5 bg-white border border-gray-100 flex-col group-hover:flex shadow-lg z-[1000]">
                <li>
                  <NavLink
                    to="/admission-criteria"
                    className={({ isActive }) => dropdownClass(isActive)}
                  >
                    Admission Criteria
                  </NavLink>
                </li>
              </ul>
            </li>

            {/* DEPARTMENTS DROPDOWN */}
            <li className="xl:relative group">
              <NavLink
                to="/departments"
                className={() =>
                  navClass(
                    path.startsWith("/faculty-") || path === "/departments"
                  )
                }
              >
                DEPARTMENTS <i className="fas fa-chevron-down text-[10px]" />
              </NavLink>

              <ul className="hidden xl:absolute xl:top-full xl:left-0 rounded-md xl:min-w-[230px] xl:p-1.5 bg-white border border-gray-100 flex-col group-hover:flex shadow-lg z-[1000]">
                <li>
                  <NavLink
                    to="/faculty-basic-sciences"
                    className={({ isActive }) => dropdownClass(isActive)}
                  >
                    Faculty of Basic Sciences
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/faculty-clinical-sciences"
                    className={({ isActive }) => dropdownClass(isActive)}
                  >
                    Faculty of Clinical Sciences
                  </NavLink>
                </li>
              </ul>
            </li>

            <li>
              <NavLink
                to="/news-events"
                className={({ isActive }) => navClass(isActive)}
              >
                NEWS &amp; EVENTS
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/notifications"
                className={({ isActive }) => navClass(isActive)}
              >
                NOTIFICATIONS
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/downloads"
                className={({ isActive }) => navClass(isActive)}
              >
                DOWNLOADS
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/convocation"
                className={({ isActive }) => navClass(isActive)}
              >
                CONVOCATION
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/careers"
                className={({ isActive }) => navClass(isActive)}
              >
                CAREERS
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/contact-us"
                className={({ isActive }) => navClass(isActive)}
              >
                CONTACT US
              </NavLink>
            </li>
          </ul>
        </div>
      </nav>
    </>
  );
}

export default Header;