import { useEffect, useState } from "react";
import Display from "../components/Display";
import SearchFilterBar from "../components/SearchFilterBar";
import styles from "./Homepage.module.css";
import { API_BASE } from "../utils/config";

export default function Homepage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [domainFilter, setDomainFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchBy, setSearchBy] = useState("all");



  useEffect(() => {
    fetch(`${API_BASE}/projects/?format=json`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch projects.");
        }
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
  }, []);

  const handleFilterChange = (domain, search, by) => {
    setDomainFilter(domain);
    setSearchTerm(search || "");
    setSearchBy(by || "all");
  };

  return (
    
      <div style={{ paddingTop: '80px' }}>
        {error ? (
          <div className={styles.errorBox}>
            <h2>🚫 Failed to Load Projects</h2>
            <p>{error}</p>
            <button
              onClick={() => window.location.reload()}
              className={styles.retryBtn}
            >
              Retry
            </button>
          </div>
        ) : loading ? (
          <p style={{
            textAlign: "center",
            fontSize: "1.2rem",
            color: "#666",
            height: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}>Loading projects...</p>
        ) : (
          <>
            <SearchFilterBar onFilterChange={handleFilterChange} />
            <Display projects={projects} domainFilter={domainFilter} searchTerm={searchTerm} searchBy={searchBy} />
          </>
        )}
      </div>
      
    
  );
}
