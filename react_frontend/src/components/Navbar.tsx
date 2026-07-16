import React from 'react';
import Logo from "../assets/logo.png"

interface Props {
  children?: React.ReactNode;
}

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
);

interface NavbarProps {
  search: string;
  onSearchChange: (v: string) => void;
  onSearchSubmit: () => void;
  activeCategory: string;
  onHomeClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({
  search, onSearchChange, onSearchSubmit, onHomeClick,
}) => {
  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') onSearchSubmit();
  };

  return (
    <header className="site-header">
      {/* Top Row for Company Icon / Masthead */}
      <div className="masthead">
        <div className="masthead-inner">
          <div className="logo-container" onClick={onHomeClick}>
            {/* Placeholder logo wrapper */}
            <img src={Logo} alt="Addis fortune logo" width={500} />
            {/* <div className="company-logo-placeholder">
              <span className="logo-badge">AF</span>
              <span className="logo-main-text">ADDIS FORTUNE</span>
              <span className="logo-sub-text">EST. 2000</span>
            </div> */}
          </div>
          <div className="masthead-right">
            <span className="date-badge">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
            <span className="edition-badge">ARCHIVE PORTAL</span>
          </div>
        </div>
      </div>

      {/* Navigation bar row */}
      <nav className="navbar">
        <div className="navbar-inner">
          <div className="navbar-nav">
            <span className="nav-link active" onClick={onHomeClick}>Home / All Posts</span>
          </div>
          <div className="search-wrapper">
            <span className="search-icon"><SearchIcon /></span>
            <input
              id="global-search"
              type="text"
              className="search-input"
              placeholder="Search news, topics, authors..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={handleKey}
            />
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
