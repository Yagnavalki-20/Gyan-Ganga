import { useState, useRef, useCallback, useEffect } from "react";
import { FaSearch, FaTimes } from "react-icons/fa";
import styles from "./SearchFilterBar.module.css";
import { API_BASE } from "../utils/config";

const SEARCH_BY_OPTIONS = [
  { value: "all", label: "All Fields" },
  { value: "project_title", label: "Project Title" },
  { value: "students", label: "Student Name" },
  { value: "guide_name", label: "Guide Name" },
];

const PLACEHOLDERS = {
  all: "Search across all fields...",
  project_title: "Search by project title...",
  students: "Search by student name...",
  guide_name: "Search by guide name...",
};

export default function SearchFilterBar({ onFilterChange }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDomain, setSelectedDomain] = useState("");
  const [searchBy, setSearchBy] = useState("all");
  const [domainOptions, setDomainOptions] = useState([]);
  const debounceRef = useRef(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/domains/`)
      .then((r) => r.json())
      .then((data) => setDomainOptions(data))
      .catch(() => {});
  }, []);

  const triggerFilter = useCallback((domainId, term, by) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      onFilterChange(domainId, term, by);
    }, 300);
  }, [onFilterChange]);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    triggerFilter(selectedDomain, value, searchBy);
  };

  const handleDomainChange = (e) => {
    const value = e.target.value;
    setSelectedDomain(value);
    triggerFilter(value, searchTerm, searchBy);
  };

  const handleSearchByChange = (e) => {
    const value = e.target.value;
    setSearchBy(value);
    triggerFilter(selectedDomain, searchTerm, value);
  };

  const clearSearch = () => {
    setSearchTerm("");
    triggerFilter(selectedDomain, "", searchBy);
  };

  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        {/* Search By Filter */}
        <div className={styles.filterSection}>
          <label className={styles.filterLabel}>Search By</label>
          <select className={styles.filterSelect} value={searchBy} onChange={handleSearchByChange}>
            {SEARCH_BY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Search Input */}
        <div className={styles.searchSection}>
          <div className={styles.searchInputWrapper}>
            <FaSearch className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder={PLACEHOLDERS[searchBy]}
              value={searchTerm}
              onChange={handleSearchChange}
            />
            {searchTerm && (
              <button className={styles.clearButton} onClick={clearSearch} title="Clear search">
                <FaTimes />
              </button>
            )}
          </div>
        </div>

        {/* Domain Filter */}
        <div className={styles.filterSection}>
          <label className={styles.filterLabel}>Domain</label>
          <select className={styles.filterSelect} value={selectedDomain} onChange={handleDomainChange}>
            <option value="">All</option>
            {domainOptions.map((d) => (
              <option key={d.domain_id} value={d.name}>{d.name}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
