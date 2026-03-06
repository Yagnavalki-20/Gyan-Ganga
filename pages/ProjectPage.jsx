import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API_BASE } from '../utils/config';
import styles from './ProjectPage.module.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons';

const ProjectPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const response = await fetch(`${API_BASE}/projects/${projectId}/data/`);
        if (!response.ok) {
          throw new Error('Failed to fetch project');
        }
        const data = await response.json();
        setProject(data);
      } catch (error) {
        console.error("Error fetching project:", error);
        setProject(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [projectId]);

  if (loading) {
    return <div className={styles.projectContainer}>Loading project details...</div>;
  }

  if (!project) {
    return <div>Project not found</div>;
  }

  return (
    <div className={styles.projectContainer}>
      <h1 className={styles.projectTitle}>{project.project_title}</h1>
      <div className={styles.projectDetails}>
        <div className={styles.domainRow} style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <span className={styles.domain}>Domain:{" "}{project.domain}</span>
          {project._id && (
            <a
              href={`${API_BASE}/api/projects/${project._id}/download-pdf/`}
              target="_blank"
              rel="noopener noreferrer"
              title="View Project PDF"
              className={styles.viewReportButton}
              style={{ display: "inline-flex", alignItems: "center", gap: "0.5em", textDecoration: "none" }}
            >
              View Project Report
              <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
            </a>
          )}
          {/* {project.ppt_url && (
            <a
              href={`${API_BASE}${project.ppt_url}`}
              target="_blank"
              rel="noopener noreferrer"
              title="View Project PPT"
              className={styles.viewReportButton}
              style={{ display: "inline-flex", alignItems: "center", gap: "0.5em", textDecoration: "none" }}
            >
              View Project PPT
              <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
            </a>
          )} */}
        </div>
        <div className={styles.abstract}>
          <strong>Abstract: </strong> {project.abstract}
        </div> 
        <div className={styles.infoRow}>
          <strong>Students: </strong>
          {project.students && project.students.length > 0 ? (
            project.students.map((student, index) => (
              <span key={index}>
                {student} {project.colleges && project.colleges[index] ? `(${project.colleges[index]})` : ""}
                {index < project.students.length - 1 ? ", " : ""}
              </span>
            ))
          ) : (
            <span>No students</span>
          )}
        </div>
        <div className={styles.infoRow}>
          <strong>Guide: </strong> {project.guide_name}
        </div>
        <div className={styles.bottomActions}>
          <button className={styles.backButton} onClick={() => navigate(-1)}>
            <FontAwesomeIcon icon={faArrowLeft} />
            <span>Back to Projects</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectPage;
