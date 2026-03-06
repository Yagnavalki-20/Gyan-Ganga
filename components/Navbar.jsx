import { useNavigate } from "react-router-dom";
import Dropdown from "./Dropdown";
import styles from "./Navbar.module.css";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { useLocation } from "react-router-dom";

export default function Navbar() {
const options = [
  {
    value: "/feedback",
    label: "Submit Project/Internship Feedback",
    description: "Submit Project/Internship Feedback and Report at the end of your Tenure",
    paths: ["/feedback"],
  },
  {
    value: "/admin",
    label: "Admin",
    description: "Dashboard to view Projects and Feedbacks",
    paths: ["/admin", "/login"], 
  },
];



  const navigate = useNavigate();
  const { isAuthenticated, logout } = useContext(AuthContext);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const [selectedDropdown, setSelectedDropdown] = useState(options[0]);
  useEffect(() => {
    if (location.pathname === "/") {
      setSelectedDropdown(options[0]); // Set to Overview if on homepage
    } else if (location.pathname === "/login") {
      setSelectedDropdown(options[1]); // Set to Admin if on login page
    } else if (location.pathname === "/feedback") {
      setSelectedDropdown(options[2]); // Set to Feedback if on feedback page
    }
  }, [location.pathname]);

  const handleSelect = (option) => {
    setSelectedDropdown(option);
    // console.log("Selected:", option);
    // Redirect based on option value
    if (option.value === "admin") {
      navigate("/login");
    }
    else if (option.value === "feedback") {
      navigate("/feedback");
    }
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.navbarContent}>
        {/* Left Section - Logo and Title */}
        <div className={styles.leftSection}>
          <div
            className="cursor-pointer flex items-center flex-shrink-0"
            style={{ cursor: "pointer" }}
            onClick={() => {
              navigate("/");
              setSelectedDropdown(options[0]);
              setMobileMenuOpen(false);
            }}
          >
            <img 
              src="/nrsclogo.png" 
              alt="NRSC Logo" 
              className="h-12 transition-transform duration-200 hover:scale-105 max-md:h-10 max-sm:h-9 max-[360px]:h-8" 
            />
          </div>
          
          <h2 className={styles.subtitle}>
            <span className={styles.subtitleFull}>Knowledge Sharing and Feedback Analysis Portal</span>
            <span className={styles.subtitleShort}>NRSC Portal</span>
          </h2>
        </div>

        {/* Right Section - Menu Items */}
        <div className={styles.rightSection}>
          {/* Hamburger Menu Button */}
          <button
            className={styles.hamburger}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <span className={mobileMenuOpen ? styles.hamburgerOpen : ""}></span>
            <span className={mobileMenuOpen ? styles.hamburgerOpen : ""}></span>
            <span className={mobileMenuOpen ? styles.hamburgerOpen : ""}></span>
          </button>

          {/* Desktop Menu */}
          <div className={styles.desktopMenu}>
            <Dropdown
              options={options}
              label="Overview"
              onSelect={handleSelect}
              selected={selectedDropdown}
              setSelected={setSelectedDropdown}
            />
            {isAuthenticated && (
              <button
                className={styles.logoutBtn}
                onClick={() => logout()}
                title="Logout"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className={styles.mobileMenu}>
          <div className={styles.mobileMenuItems}>
            {options.map((option) => (
              <button
                key={option.value}
                className={`${styles.mobileMenuItem} ${
                  selectedDropdown.value === option.value ? styles.mobileMenuItemActive : ""
                }`}
                onClick={() => {
                  handleSelect(option);
                  setMobileMenuOpen(false);
                }}
              >
                <div className={styles.mobileMenuItemLabel}>{option.label}</div>
                <div className={styles.mobileMenuItemDesc}>{option.description}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
