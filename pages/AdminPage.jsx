import ProjectList from "../components/ProjectList";
import styles from "./AdminPage.module.css";
import React, { useEffect, useState, useContext, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { FaSort, FaSortUp, FaSortDown } from "react-icons/fa";
import CodebaseRequestsAdmin from "./CodebaseRequestsAdmin";

import { API_BASE } from "../utils/config";
const FEEDBACK_API_URL = `${API_BASE}/api/feedback/data/`;

const feedbackRatingMap = {
  excellent: 5,
  very_good: 4,
  good: 3,
  satisfactory: 2,
  poor: 1,
  na: 0,
};

function formatDate(dateStr) {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}-${month}-${year}`;
}

function mapRating(value) {
  if (!value) return "";
  return feedbackRatingMap[value.toLowerCase()] ?? value;
}

export default function AdminPage() {
  const navigate = useNavigate();
  const { isAuthenticated, auth, logout } = useContext(AuthContext);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  const [isPanelVisible, setIsPanelVisible] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchBy, setSearchBy] = useState("all");
  const [domainFilter, setDomainFilter] = useState("");
  const [domainOptions, setDomainOptions] = useState([]);
  const [filteredResults, setFilteredResults] = useState([]);
  const [activeTab, setActiveTab] = useState("projects");
  const [feedbacks, setFeedbacks] = useState([]);
  const [loadingFeedbacks, setLoadingFeedbacks] = useState(false);
  const [expandedRemarks, setExpandedRemarks] = useState({});
  const [feedbackSearch, setFeedbackSearch] = useState("");
  const [feedbackStartDate, setFeedbackStartDate] = useState("");
  const [feedbackEndDate, setFeedbackEndDate] = useState("");
  const [lastDays, setLastDays] = useState("");
  const [showStats, setShowStats] = useState(false);
  const [showImpactAnalysis, setShowImpactAnalysis] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const fileInputRef = useRef(null);
  const searchContainerRef = useRef(null);

  const loadProjects = (token) => {
    return fetch(`${API_BASE}/projects`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch projects.");
        return res.json();
      })
      .then((data) => {
        setProjects(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  };

  const handleRefreshProjects = async () => {
    if (!auth?.token) return;
    setRefreshing(true);
    await loadProjects(auth.token);
    setRefreshing(false);
  };

  useEffect(() => {
    if (!isAuthenticated || !auth?.token) {
      navigate("/login");
      return;
    }

    fetch(`${API_BASE}/api/domains/`)
      .then((r) => r.json())
      .then((data) => setDomainOptions(data))
      .catch(() => {});

    loadProjects(auth.token);
  }, [isAuthenticated, auth]);

  useEffect(() => {
    if (activeTab === "feedbacks" && feedbacks.length === 0) {
      setLoadingFeedbacks(true);
      fetch(FEEDBACK_API_URL)
        .then((res) => {
          if (!res.ok) {
            throw new Error(`Failed to fetch feedbacks: ${res.status}`);
          }
          return res.json();
        })
        .then((data) => {
          // Ensure data is an array
          if (Array.isArray(data)) {
            setFeedbacks(data);
          } else {
            console.error("Feedbacks data is not an array:", data);
            setFeedbacks([]);
          }
          setLoadingFeedbacks(false);
        })
        .catch((err) => {
          console.error("Error fetching feedbacks:", err);
          setFeedbacks([]); // Set to empty array on error
          setLoadingFeedbacks(false);
        });
    }
  }, [activeTab, feedbacks.length]);

  if (!isAuthenticated || !auth?.token) {
    return null
  }
  
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.pdf')) {
      alert('Please select a PDF file');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('pdf', file);

      console.log('Uploading PDF:', file.name);

      const res = await fetch(`${API_BASE}/api/upload-pdf/`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${auth.token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        alert(
          `✅ PDF Uploaded Successfully!\n\n` +
          `Project: ${data.project_title}\n` +
          `Students: ${data.metadata.students.join(', ')}\n` +
          `Guide: ${data.metadata.guide_name}\n` +
          `Domain: ${data.metadata.domain}`
        );

        // Reload projects list
        const projectsRes = await fetch(`${API_BASE}/projects`, {
          headers: {
            Authorization: `Bearer ${auth.token}`,
          },
        });
        if (projectsRes.ok) {
          const projectsData = await projectsRes.json();
          setProjects(projectsData);
        }
      } else if (res.status === 409) {
        alert(`⚠️ Duplicate: ${data.error}`);
      } else {
        alert(`❌ Error: ${data.error || res.statusText}`);
      }
    } catch (err) {
      console.error('Error uploading PDF:', err);
      alert(`❌ Network error: ${err.message}`);
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        // Toggle direction
        return {
          key,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      // Default to ascending
      return { key, direction: "asc" };
    });
  };

  const handleSearchChange = (e) => {
    const rawInput = e.target.value;
    setSearchTerm(rawInput);
    applyFilters(rawInput, domainFilter, searchBy);
  };

  const clearSearch = () => {
    setSearchTerm("");
    applyFilters("", domainFilter, searchBy);
  };

  const handleDomainChange = (e) => {
    const val = e.target.value;
    setDomainFilter(val);
    applyFilters(searchTerm, val, searchBy);
  };

  const handleSearchByChange = (e) => {
    const val = e.target.value;
    setSearchBy(val);
    applyFilters(searchTerm, domainFilter, val);
  };

  const toStr = (val) => {
    if (!val) return "";
    if (Array.isArray(val)) return val.join(" ");
    return String(val);
  };

  const applyFilters = (term, domain, by) => {
    let results = projects;

    // Domain filter: match by _id (primary key) or by name
    if (domain) {
      results = results.filter((p) =>
        p.domain_id === domain || p.domain === domain
      );
    }

    // Search filter using keywords.every() for accuracy
    const keywords = term.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (keywords.length > 0) {
      results = results.filter((p) => {
        const fieldValue = (!by || by === "all")
          ? [toStr(p.project_title), toStr(p.students), toStr(p.guide_name), toStr(p.domain)].join(" ").toLowerCase()
          : toStr(p[by]).toLowerCase();
        return keywords.every((word) => fieldValue.includes(word));
      });
    }

    setFilteredResults(results);
  };

  // Filter feedbacks by search, date range, and last X days
  const filteredFeedbacks = Array.isArray(feedbacks) ? feedbacks.filter((fb) => {
    // Last X days filter (takes priority if set)
    if (lastDays && !isNaN(lastDays) && parseInt(lastDays) > 0) {
      const daysAgo = parseInt(lastDays);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysAgo);
      const fbEndDate = new Date(fb.end_date);
      if (fbEndDate < cutoffDate) {
        return false;
      }
    }
    // Date range filter (only if lastDays is not set)
    else {
      const inDateRange =
        (!feedbackStartDate ||
          new Date(fb.start_date) >= new Date(feedbackStartDate)) &&
        (!feedbackEndDate || new Date(fb.end_date) <= new Date(feedbackEndDate));
      if (!inDateRange) return false;
    }
    // Search filter
    const search = feedbackSearch.trim().toLowerCase();
    const matchesSearch =
      !search ||
      [fb.name, fb.college, fb.guide, fb.email, fb.project_title]
        .join(" ")
        .toLowerCase()
        .includes(search);
    return matchesSearch;
  }) : [];

  const sortedFeedbacks = React.useMemo(() => {
    if (!sortConfig.key) return filteredFeedbacks;
    return [...filteredFeedbacks].sort((a, b) => {
      const dateA = new Date(a[sortConfig.key]);
      const dateB = new Date(b[sortConfig.key]);
      if (dateA < dateB) return sortConfig.direction === "asc" ? -1 : 1;
      if (dateA > dateB) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredFeedbacks, sortConfig]);

  // Helper to get stats for a field
  function getFieldStats(feedbacksArr, field) {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0, 0: 0 };

    let totalStars = 0;
    let totalFeedbacks = 0;
    feedbacksArr.forEach((fb) => {
      const val = mapRating(fb[field]);
      if ([0, 1, 2, 3, 4, 5].includes(val)) {
        counts[val]++;
        if (val > 0) { // Only count non-NA feedbacks
          totalStars += val;
          totalFeedbacks++;
        }
      }
    });
    
    // Formula: (Total stars received / Max possible stars) * 100
    // Max possible stars = number of feedbacks * 5
    const maxPossibleStars = totalFeedbacks * 5;
    const percentage = totalFeedbacks > 0 ? ((totalStars / maxPossibleStars) * 100).toFixed(1) : '0.0';
    
    return {
      counts,
      total: (counts[5] * 5 + counts[4] * 4.5 + counts[3] * 4 + counts[2] * 3 + counts[1] * 1).toFixed(1),
      percent: percentage,
      num: totalFeedbacks,
    };
  }

  // Helper to get average star rating for an impact field (1-5 integer)
  function getImpactStarStats(feedbacksArr, field) {
    let total = 0;
    let count = 0;
    feedbacksArr.forEach((fb) => {
      const val = parseInt(fb[field]);
      if (val && val > 0 && val <= 5) {
        total += val;
        count++;
      }
    });
    const avg = count > 0 ? (total / count).toFixed(1) : null;
    const pct = count > 0 ? ((total / (count * 5)) * 100).toFixed(0) : null;
    return { avg, pct, count };
  }

  function getYesNoStats(feedbacksArr, field) {
    let yes = 0, no = 0;
    feedbacksArr.forEach((fb) => {
      const val = (fb[field] || '').toLowerCase();
      if (val === 'yes') yes++;
      else if (val === 'no') no++;
    });
    const total = yes + no;
    return { yes, no, total, yesPct: total > 0 ? ((yes / total) * 100).toFixed(0) : null };
  }

  const impactFields = [
    { key: 'able_to_reach_people', label: 'Able to reach people and create impact' },
    { key: 'is_impact_measurable', label: 'Is the impact measurable' },
    { key: 'career_influence', label: 'Career influence / future direction' },
    { key: 'capacity_building', label: 'Capacity building' },
    { key: 'overall_impact', label: 'Overall impact of programme' },
  ];

  const yesNoFields = [
    { key: 'helped_in_masters', label: 'Helped in pursuing Masters', willingText: 'willing to go for higher studies' },
    { key: 'opt_for_another_project', label: 'Will opt for another NRSC project', willingText: 'willing to do internship in NRSC' },
  ];

  // List of radio fields to show stats for
  const radioFields = [
    { key: "guidance", label: "Guidance" },
    { key: "system_time_availability", label: "System Time" },
    { key: "computer_network_speed", label: "Network Speed" },
    { key: "support_from_outreach_team", label: "Outreach Support" },
    { key: "food", label: "Food" },
    { key: "overall_arrangements", label: "Arrangements" },
  ];

  return (
    <div className={styles.pageContainer}>
      {/* Tab Switcher */}
      <div className={styles.tabSwitcher}>
        <h1 className={styles.pageTitle}>Admin Dashboard</h1>

        <div className={styles.tabs}>
          <button
            className={`${styles.tabButton} ${activeTab === "projects" ? styles.activeTab : ""
              }`}
            onClick={() => setActiveTab("projects")}
          >
            Projects
          </button>
          <button
            className={`${styles.tabButton} ${activeTab === "feedbacks" ? styles.activeTab : ""
              }`}
            onClick={() => setActiveTab("feedbacks")}
          >
            Feedbacks
          </button>
          <button
            className={`${styles.tabButton} ${activeTab === "codebase-requests" ? styles.activeTab : ""
              }`}
            onClick={() => setActiveTab("codebase-requests")}
          >
            Codebase Requests
          </button>
        </div>
      </div>
      <div className={styles.contentContainer}>
        <div className={styles.heading}>
          <div className={styles.options}>
            {activeTab !== "codebase-requests" && activeTab === "projects" && (
              <>
                {/* Search By */}
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
                  <label style={{ fontSize: "0.9rem", color: "#555", whiteSpace: "nowrap" }}>Search By</label>
                  <select
                    className={styles.select}
                    value={searchBy}
                    onChange={handleSearchByChange}
                    style={{ minWidth: "130px" }}
                  >
                    <option value="all">All Fields</option>
                    <option value="project_title">Project Title</option>
                    <option value="students">Student Name</option>
                    <option value="guide_name">Guide Name</option>
                  </select>
                </div>

                {/* Search Input */}
                <div
                  className={styles.searchContainer}
                  ref={searchContainerRef}
                >
                  <input
                    type="text"
                    id="search"
                    className={styles.select}
                    placeholder={
                      searchBy === "project_title" ? "Search by project title..."
                      : searchBy === "students" ? "Search by student name..."
                      : searchBy === "guide_name" ? "Search by guide name..."
                      : "Search projects..."
                    }
                    value={searchTerm}
                    onChange={handleSearchChange}
                    autoComplete="off"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      className={styles.clearButton}
                      onClick={clearSearch}
                      aria-label="Clear search"
                    >
                      &times;
                    </button>
                  )}
                </div>

                {/* Domain Filter */}
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
                  <label style={{ fontSize: "0.9rem", color: "#555", whiteSpace: "nowrap" }}>Domain</label>
                  <select
                    className={styles.select}
                    value={domainFilter}
                    onChange={handleDomainChange}
                    style={{ minWidth: "160px" }}
                  >
                    <option value="">All</option>
                    {domainOptions.map((d) => (
                      <option key={d.domain_id} value={d.name}>{d.name}</option>
                    ))}
                  </select>
                </div>

                {/* Upload PDF Button */}
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept=".pdf"
                  style={{ display: 'none' }}
                />
                <button
                  onClick={handleUploadClick}
                  className={styles.processButton}
                  disabled={uploading}
                >
                  {uploading ? '⏳ Uploading...' : '📄 Upload PDF'}
                </button>

                {/* Refresh Projects Button */}
                <button
                  onClick={handleRefreshProjects}
                  className={styles.processButton}
                  disabled={refreshing}
                  title="Reload project list from server"
                >
                  {refreshing ? '⏳ Refreshing...' : '🔄 Refresh'}
                </button>
              </>
            )}
          </div>
          
        </div>

        {activeTab === "projects" && (
          <>
        <div className={styles.helperText}>
          Search by project title, student name, or guide name.
        </div>
          <ProjectList projects={(searchTerm || domainFilter) ? filteredResults : projects} />
          </>
        )}

        {activeTab === "feedbacks" && (
          <div className={styles.feedbacksWrapper}>
            <h2 className={styles.pageTitle}>Feedbacks</h2>
            
            {/* Feedback Filters */}
            <div className={styles.feedbackFilters}>
              <input
                type="text"
                placeholder="Search feedbacks..."
                className={styles.feedbackSearchInput}
                value={feedbackSearch}
                onChange={(e) => setFeedbackSearch(e.target.value)}
              />
              <label className={styles.lastDaysLabel}>
                Last{" "}
                <input
                  type="number"
                  placeholder="Days"
                  value={lastDays}
                  onChange={(e) => {
                    const val = e.target.value;
                    setLastDays(val);
                    if (val && !isNaN(val) && parseInt(val) > 0) {
                      const end = new Date();
                      const start = new Date();
                      start.setDate(start.getDate() - parseInt(val));
                      setFeedbackEndDate(end.toISOString().split("T")[0]);
                      setFeedbackStartDate(start.toISOString().split("T")[0]);
                    } else {
                      setFeedbackStartDate("");
                      setFeedbackEndDate("");
                    }
                  }}
                  className={styles.lastDaysInput}
                  min="1"
                />
                {" "}days
              </label>
              <label>
                Start Date:{" "}
                <input
                  type="date"
                  value={feedbackStartDate}
                  onChange={(e) => {
                    setFeedbackStartDate(e.target.value);
                    if (e.target.value) setLastDays("");
                  }}
                  className={styles.dateInput}
                />
              </label>
              <label>
                End Date:{" "}
                <input
                  type="date"
                  value={feedbackEndDate}
                  min={feedbackStartDate || ""}
                  onChange={(e) => {
                    setFeedbackEndDate(e.target.value);
                    if (e.target.value) setLastDays("");
                  }}
                  className={styles.dateInput}
                />
              </label>
              {(feedbackSearch || feedbackStartDate || feedbackEndDate || lastDays) && (
                <button
                  type="button"
                  className={styles.clearButton}
                  onClick={() => {
                    setFeedbackSearch("");
                    setFeedbackStartDate("");
                    setFeedbackEndDate("");
                    setLastDays("");
                  }}
                  aria-label="Clear filters"
                >
                  &times;
                </button>
              )}
            </div>
            <div className={styles.helperTextF}>
          Search by project title, student name, or guide name.
        </div>
            <div style={{
              marginBottom: "1rem",
              fontWeight: "bold",
              marginLeft: "0.5rem"
            }}>
              Number of Feedbacks: {filteredFeedbacks.length}
            </div>

            {/* Feedback Summary Table */}
            {filteredFeedbacks.length > 0 && (
              <div className={styles.summaryTableWrapper}>
                <h3 className={styles.summaryTitle}>Summary</h3>
                <p className={styles.summarySubtitle}>
                  {lastDays
                    ? `Overview of last ${lastDays} day${parseInt(lastDays) > 1 ? "s" : ""} — ${filteredFeedbacks.length} feedback${filteredFeedbacks.length !== 1 ? "s" : ""}`
                    : feedbackStartDate || feedbackEndDate
                    ? `Overview from ${feedbackStartDate || "start"} to ${feedbackEndDate || "today"} — ${filteredFeedbacks.length} feedback${filteredFeedbacks.length !== 1 ? "s" : ""}`
                    : `Overview of all submitted feedbacks — ${filteredFeedbacks.length} total`}
                </p>
                <table className={styles.summaryTable}>
                  <thead>
                    <tr>
                      <th>Feedback Parameter</th>
                      <th>Percentage (%)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {radioFields.map(({ key, label }) => {
                      const stats = getFieldStats(filteredFeedbacks, key);
                      return (
                        <tr key={key}>
                          <td>{label}</td>
                          <td>{stats.percent}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {/* Impact Analysis Toggle Button */}
                <div className={styles.showDetailsButtonWrapper} style={{ marginTop: '1.5rem' }}>
                  <button
                    className={styles.showDetailsButton}
                    style={{ background: 'linear-gradient(135deg, #27ae60 0%, #2ecc71 100%)' }}
                    onClick={() => setShowImpactAnalysis((prev) => !prev)}
                  >
                    {showImpactAnalysis ? "Hide Impact Analysis ▲" : "Show Impact Analysis ▼"}
                  </button>
                </div>

                {/* Impact Analysis Dropdown Content */}
                {showImpactAnalysis && (
                  <div className={styles.impactDropdownContent}>
                    {/* Star Ratings Table */}
                    <h3 className={styles.impactSummaryTitle}>Impact Analysis Summary</h3>
                    <table className={styles.summaryTable} style={{ marginTop: '0.5rem' }}>
                      <thead>
                        <tr>
                          <th>Impact Parameter</th>
                          <th>Avg Rating (out of 5)</th>
                          <th>Score (%)</th>
                          <th>Responses</th>
                        </tr>
                      </thead>
                      <tbody>
                        {impactFields.map(({ key, label }) => {
                          const s = getImpactStarStats(filteredFeedbacks, key);
                          return (
                            <tr key={key}>
                              <td>{label}</td>
                              <td>
                                {s.avg !== null ? (
                                  <span>
                                    {[1,2,3,4,5].map(st => (
                                      <span key={st} style={{ color: st <= Math.round(parseFloat(s.avg)) ? '#f5a623' : '#ccc', fontSize: '1.1rem' }}>★</span>
                                    ))}
                                    {' '}{s.avg}
                                  </span>
                                ) : <span style={{ color: '#aaa' }}>No data</span>}
                              </td>
                              <td style={{ color: '#0a3d62', fontWeight: 600 }}>{s.pct !== null ? `${s.pct}%` : '—'}</td>
                              <td style={{ color: '#666' }}>{s.count}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>

                    {/* Yes/No as friendly text */}
                    <h3 className={styles.impactSummaryTitle} style={{ marginTop: '1.5rem' }}>Yes / No Questions</h3>
                    <div className={styles.yesNoTextBlock}>
                      {yesNoFields.map(({ key, willingText }) => {
                        const s = getYesNoStats(filteredFeedbacks, key);
                        const total = s.yes + s.no;
                        return (
                          <p key={key} className={styles.yesNoTextRow}>
                            <span className={styles.yesNoFraction}>{s.yes}/{total > 0 ? total : filteredFeedbacks.length}</span>
                            {' '}students {willingText}
                          </p>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className={styles.showDetailsButtonWrapper} style={{ marginTop: showImpactAnalysis ? '1.5rem' : '1rem' }}>
                  <button
                    className={styles.showDetailsButton}
                    onClick={() => setShowStats((prev) => !prev)}
                  >
                    {showStats ? "Hide Detailed Breakdown ▲" : "Show Detailed Breakdown ▼"}
                  </button>
                </div>
              </div>
            )}

            {showStats && (
              <div className={styles.statsPanel}>
                <h3>
                  Stats for{" "}
                  {feedbackStartDate || feedbackEndDate
                    ? `${feedbackStartDate || "start"} to ${feedbackEndDate || "end"
                    }`
                    : "all feedbacks"}
                </h3>
                <div className={styles.statsTableWrapper}>
                  <table className={styles.statsTable}>
                    <thead>
                      <tr>
                        <th>Field</th>
                        <th>Excellent (5)</th>
                        <th>Very Good (4.5)</th>
                        <th>Good (4)</th>
                        <th>Satisfactory (3)</th>
                        <th>Poor (1)</th>
                        <th>NA (0)</th>
                        <th>Total Score</th>
                        <th>Percentage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {radioFields.map(({ key, label }) => {
                        const stats = getFieldStats(filteredFeedbacks, key);
                        return (
                          <tr key={key}>
                            <td>{label}</td>
                            <td>{stats.counts[5]}</td>
                            <td>{stats.counts[4]}</td>
                            <td>{stats.counts[3]}</td>
                            <td>{stats.counts[2]}</td>
                            <td>{stats.counts[1]}</td>
                            <td>{stats.counts[0]}</td>
                            <td>{stats.total}</td>
                            <td>{stats.percent}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {loadingFeedbacks ? (
              <div>Loading feedbacks...</div>
            ) : (
              <div className={styles.feedbackList}>
                {filteredFeedbacks.length === 0 ? (
                  <div>No feedbacks found.</div>
                ) : (
                  <table className={styles.feedbackTable}>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>College</th>
                        <th>Guide</th>
                        <th>Project Title</th>
                        <th style={{ cursor: "pointer" }} onClick={() => handleSort("start_date")}>
                          Start Date{" "}
                          {sortConfig.key === "start_date" ? (
                            sortConfig.direction === "asc" ? <FaSortUp /> : <FaSortDown />
                          ) : (
                            <FaSort />
                          )}
                        </th>
                        <th style={{ cursor: "pointer" }} onClick={() => handleSort("end_date")}>
                          End Date{" "}
                          {sortConfig.key === "end_date" ? (
                            sortConfig.direction === "asc" ? <FaSortUp /> : <FaSortDown />
                          ) : (
                            <FaSort />
                          )}
                        </th>
                        <th>Division</th>
                        <th>Email</th>
                        <th>Guidance</th>
                        <th>System Time</th>
                        <th>Network Speed</th>
                        <th>Outreach Support</th>
                        <th>Food</th>
                        <th>Arrangements</th>
                        <th>Remarks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedFeedbacks.map((fb, idx) => (
                        <tr key={idx}>
                          <td>{fb.name}</td>
                          <td>{fb.college}</td>
                          <td>{fb.guide}</td>
                          <td>{fb.project_title}</td>
                          <td>{formatDate(fb.start_date)}</td>
                          <td>{formatDate(fb.end_date)}</td>
                          <td>{fb.division}</td>
                          <td>{fb.email}</td>
                          <td>{fb.guidance}</td>
                          <td>{fb.system_time_availability}</td>
                          <td>{fb.computer_network_speed}</td>
                          <td>{fb.support_from_outreach_team}</td>
                          <td>{fb.food}</td>
                          <td>{fb.overall_arrangements}</td>
                          <td
                            style={{
                              width: "300px",
                              wordBreak: "break-word",
                              display: "inline-block",
                              height: "100%",
                            }}
                          >
                            {fb.remarks && fb.remarks.length > 50 ? (
                              <>
                                {expandedRemarks[idx]
                                  ? fb.remarks
                                  : fb.remarks.slice(0, 50) + "..."}
                                <button
                                  style={{
                                    marginLeft: "0.5rem",
                                    background: "none",
                                    border: "none",
                                    color: "#0a3d62",
                                    cursor: "pointer",
                                    textDecoration: "underline",
                                    fontSize: "0.95em",
                                    padding: 0,
                                  }}
                                  onClick={() =>
                                    setExpandedRemarks((prev) => ({
                                      ...prev,
                                      [idx]: !prev[idx],
                                    }))
                                  }
                                >
                                  {expandedRemarks[idx]
                                    ? "View less"
                                    : "View more"}
                                </button>
                              </>
                            ) : (
                              <p style={{ height: "100%" }}>{fb.remarks}</p>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>
        )}

        {/* Codebase Requests Tab */}
        {activeTab === "codebase-requests" && (
          <CodebaseRequestsAdmin />
        )}
      </div>
    </div>
  );

}
