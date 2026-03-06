import { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./ProjectList.module.css";
import { API_BASE } from "../utils/config";
import AbstractPreview from "./AbstractPreview";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons';
import CodebaseRequestForm from "./CodebaseRequestForm";

const ITEMS_PER_PAGE = 10;

const ProjectList = ({ projects }) => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const totalPages = Math.ceil(projects.length / ITEMS_PER_PAGE);

  const paginatedProjects = projects.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const goToNextPage = () => {
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  const goToPrevPage = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  const handleRequestCodebaseAccess = (project) => {
    setSelectedProject(project);
    setShowRequestForm(true);
  };

  const handleCloseForm = () => {
    setShowRequestForm(false);
    setSelectedProject(null);
  };

  return (
    <div className={styles.container}>
      <h2 style={{marginLeft:'2rem', fontSize:'2rem'}}>Projects</h2>
      <ul className={styles.list}>
        {paginatedProjects.map(
          (
            {
              _id,
              students = [],
              colleges = [],
              project_title,
              domain,
              abstract,
              guide_name,
              file_name,
              ppt_url,
              readme_url,
              codebase_url
            },
            idx
          ) => (
            <li key={idx} className={styles.listItem}>
              <h3
                className={styles.projectName}
                onClick={() => _id && navigate(`/project/${_id}`)}
                style={{ cursor: _id ? "pointer" : "default" }}
              >
                {project_title}
              </h3>

              <div style={{padding: "1rem 2rem"}}>
                <div className={styles.domainRow} style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
                  <span className={styles.domain}>{domain}</span>
                  {_id && (
                    <a
                      href={`${API_BASE}/api/projects/${_id}/download-pdf/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="View Project PDF"
                      className={styles.add}
                      style={{ display: "inline-flex", alignItems: "center", gap: "0.5em", textDecoration: "none" }}
                    >
                      📄 Project Report
                      <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                    </a>
                  )}
                  {ppt_url && (
                    <a
                      href={`${API_BASE}${ppt_url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="View Project PPT"
                      className={styles.add}
                      style={{ display: "inline-flex", alignItems: "center", gap: "0.5em", textDecoration: "none" }}
                    >
                      📊 PPT
                      <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                    </a>
                  )}
                  {readme_url && (
                    <a
                      href={`${API_BASE}${readme_url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="View README"
                      className={styles.add}
                      style={{ display: "inline-flex", alignItems: "center", gap: "0.5em", textDecoration: "none" }}
                    >
                      📝 README
                      <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                    </a>
                  )}
                  {codebase_url && (
                    <button
                      onClick={() => handleRequestCodebaseAccess({
                        _id,
                        project_title,
                        domain,
                        codebase_url
                      })}
                      title="Request Access to Codebase"
                      className={styles.add}
                      style={{ 
                        display: "inline-flex", 
                        alignItems: "center", 
                        gap: "0.5em", 
                        textDecoration: "none",
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        padding: "0.5rem 1rem"
                      }}
                    >
                      💻 Request Codebase Access
                      <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                    </button>
                  )}
                </div>
                <AbstractPreview abstract={abstract} />
                <div className={styles.infoRow}>
                  <span className={styles.topic}>
                    By: &nbsp;
                    {students.length > 0
                      ? students.map((student, i) => (
                          <span key={i}>
                            {student}
                            {colleges[i] ? ` (${colleges[i]})` : ""}
                            {i < students.length - 1 ? ", " : ""}
                          </span>
                        ))
                      : "Data not found, refer the Project Report."}
                  </span>
                  <div className={styles.rightSide}></div>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.guide}>
                    Guide: {guide_name!="N/A" ? guide_name : "Data not found, refer the Project Report."}
                  </span>
                </div>
              </div>
            </li>
          )
        )}
      </ul>

      <div className={styles.pagination}>
        <button onClick={goToPrevPage} disabled={currentPage === 1}>
          Previous
        </button>
        <span>
          Page {currentPage} of {totalPages}
        </span>
        <button onClick={goToNextPage} disabled={currentPage === totalPages}>
          Next
        </button>
      </div>

      {showRequestForm && selectedProject && (
        <CodebaseRequestForm
          project={selectedProject}
          onClose={handleCloseForm}
          onSuccess={handleCloseForm}
        />
      )}
    </div>
  );
};

export default ProjectList;
