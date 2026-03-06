import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import styles from "./FeedbackSummary.module.css";
import axios from "axios";
import { API_BASE } from "../utils/config";

const FeedbackSummary = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const formData = location.state?.formData;
  const reportPdf = location.state?.reportPdf;
  const projectPpt = location.state?.projectPpt;
  const feedbackPdf = location.state?.feedbackPdf;
  const readmeFile = location.state?.readmeFile;
  const codebaseFile = location.state?.codebaseFile;

  const [submitting, setSubmitting] = React.useState(false);
  const [radioData, setRadioData] = React.useState(null);
  const [radioLoading, setRadioLoading] = React.useState(false);
  const [radioError, setRadioError] = React.useState(null);
  const [showSuccessDialog, setShowSuccessDialog] = React.useState(false);
  const [showDuplicateDialog, setShowDuplicateDialog] = React.useState(false);
  const [showErrorDialog, setShowErrorDialog] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState("");
  const [existingFeedback, setExistingFeedback] = React.useState(null);
  const [wasOverwritten, setWasOverwritten] = React.useState(false);

  React.useEffect(() => {
    const fetchRadioData = async () => {
      if (!feedbackPdf) return;
      setRadioLoading(true);
      setRadioError(null);
      try {
        const data = new FormData();
        data.append("feedback_pdf", feedbackPdf);
        const res = await axios.post(
          `${API_BASE}/api/feedbackprocess/`,
          data,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
        setRadioData(res.data);
      } catch (err) {
        setRadioError("Failed to process feedback PDF.");
      } finally {
        setRadioLoading(false);
      }
    };
    fetchRadioData();
  }, [feedbackPdf]);

  if (!formData) {
    return <div>No feedback data found.</div>;
  }

  const handleGoBack = () => {
    navigate(-1, {
      state: {
        formData: formData,
        reportPdf: reportPdf,
        projectPpt: projectPpt,
        feedbackPdf: feedbackPdf,
      },
    });
  };

  const handleSubmit = async (overwrite = false) => {
    setSubmitting(true);
    const data = new FormData();

    Object.entries(formData).forEach(([key, val]) => {
      if (
        (key === "guidance" ||
          key === "system_time_availability" ||
          key === "computer_network_speed" ||
          key === "support_from_outreach_team" ||
          key === "food" ||
          key === "overall_arrangements") &&
        val === ""
      ) {
        data.append(key, "NA");
      } else {
        data.append(key, val);
      }
    });

    // Add overwrite flag if requested
    if (overwrite) {
      data.append("overwrite", "true");
    }

    // Append files
    data.append("project_report_pdf", reportPdf);
    data.append("codebase_file", codebaseFile); // Required
    if (projectPpt) data.append("project_ppt", projectPpt);
    if (feedbackPdf) data.append("feedback_pdf", feedbackPdf);
    if (readmeFile) data.append("readme_file", readmeFile);

    try {
      const res = await axios.post(
        `${API_BASE}/api/feedback/submit/`,
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      localStorage.removeItem("feedbackFormData");
      setWasOverwritten(res.data.overwritten || false);
      setShowSuccessDialog(true);
      setShowDuplicateDialog(false); // Close duplicate dialog if open
    } catch (error) {
      // Check if it's a duplicate feedback error (409)
      if (error.response && error.response.status === 409 && error.response.data.duplicate) {
        setExistingFeedback(error.response.data.existing_feedback);
        setShowDuplicateDialog(true);
      } else {
        // Show custom error dialog instead of browser alert
        const errMsg = error.response?.data?.message || error.response?.data?.error || "Failed to submit feedback. Please try again.";
        setErrorMessage(errMsg);
        setShowErrorDialog(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleOverwrite = () => {
    setShowDuplicateDialog(false);
    handleSubmit(true); // Resubmit with overwrite=true
  };

  const handleCancelOverwrite = () => {
    setShowDuplicateDialog(false);
    setExistingFeedback(null);
  };

  function toTitleCase(str) {
    if (!str) return "";
    return str
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }

  function formatDate(dateStr) {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-");
    return `${day}-${month}-${year}`;
  }

  return (
    <div className={styles["feedback-summary-container"]}>
      <h2>Summary</h2>
      <div className={styles["summary-section"]}>
        <div className={styles["summary-details"]}>
          <h2>Details:</h2>
          <p>
            <strong>Name:</strong> {formData.name}
          </p>
          <p>
            <strong>College:</strong> {formData.college}
          </p>
          <p>
            <strong>Guide:</strong> {formData.guide}
          </p>
          <p>
            <strong>Project Title:</strong> {formData.project_title}
          </p>
          <p>
            <strong>Domain:</strong>{" "}
            {formData.domain === "Others"
              ? formData.custom_domain || "Others"
              : formData.domain || "—"}
          </p>
          <p>
            <strong>Start Date:</strong> {formatDate(formData.start_date)}
          </p>
          <p>
            <strong>End Date:</strong> {formatDate(formData.end_date)}
          </p>
          <p>
            <strong>Division:</strong> {formData.division}
          </p>
          <p>
            <strong>Email:</strong> {formData.email}
          </p>
          <p>
            <strong>Remarks:</strong>
            <div
              style={{
                width: "100%",
                wordBreak: "break-word",
                display: "inline-block",
              }}
            >
              {formData.remarks}
            </div>
          </p>
        </div>

        {feedbackPdf ? (
          <div className={styles["summary-details"]}>
            <h2>Feedback:</h2>
            {radioLoading && <p>Processing feedback PDF...</p>}
            {radioError && <p style={{ color: "red" }}>{radioError}</p>}
            {radioData && (
              <ul style={{ listStyleType: "none", padding: 0 }}>
                {Object.entries(radioData).map(([key, value]) => (
                  <li key={key}>
                    <strong>{toTitleCase(key)}:</strong> {toTitleCase(value)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <div className={styles["summary-details"]}>
            <h2>Feedback:</h2>
            <ul style={{ listStyleType: "none", padding: 0 }}>
              {Object.entries(formData).map(([key, value]) => {
                if (
                  key === "guidance" ||
                  key === "system_time_availability" ||
                  key === "computer_network_speed" ||
                  key === "support_from_outreach_team" ||
                  key === "food" ||
                  key === "overall_arrangements"
                ) {
                  return (
                    <li key={key}>
                      <strong>{toTitleCase(key)}:</strong>{" "}
                      {toTitleCase(value) || "NA"}
                    </li>
                  );
                }
                return null;
              })}
            </ul>
          </div>
        )}
      </div>

      {/* Impact Analysis Summary */}
      <div className={styles["summary-section"]} style={{ marginTop: "1.5rem" }}>
        <div className={styles["summary-details"]} style={{ width: "100%" }}>
          <h2>Impact Analysis:</h2>
          {[
            { label: "Able to reach people and create impact", key: "able_to_reach_people" },
            { label: "Is the impact measurable", key: "is_impact_measurable" },
            { label: "Career influence / future direction", key: "career_influence" },
            { label: "Capacity building", key: "capacity_building" },
            { label: "Overall impact of programme", key: "overall_impact" },
          ].map(({ label, key }) => (
            <p key={key} style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.4rem" }}>
              <strong>{label}:</strong>
              <span>
                {[1,2,3,4,5].map(s => (
                  <span key={s} style={{ fontSize: "1.3rem", color: s <= (formData[key] || 0) ? "#f5a623" : "#ccc" }}>★</span>
                ))}
              </span>
            </p>
          ))}
          <p><strong>Helped in pursuing Masters:</strong> {formData.helped_in_masters ? formData.helped_in_masters.charAt(0).toUpperCase() + formData.helped_in_masters.slice(1) : "—"}</p>
          <p><strong>Will opt for another NRSC project:</strong> {formData.opt_for_another_project ? formData.opt_for_another_project.charAt(0).toUpperCase() + formData.opt_for_another_project.slice(1) : "—"}</p>
        </div>
      </div>

      <div className={styles["summary-column"]}>
        <div className={styles["summary-buttons"]}>
          <button className={styles["go-back-btn"]} onClick={handleGoBack} disabled={submitting}>
            Go Back
          </button>
          <button onClick={() => handleSubmit(false)} disabled={submitting}>
            {submitting ? "Submitting..." : "Submit"}
          </button>
        </div>
        {submitting && (
          <p style={{ color: "gray" }}>
            Please don't exit the window while your response is being processed.
          </p>
        )}
      </div>

      {/* Success Dialog */}
      {showSuccessDialog && (
        <div className={styles["dialog-overlay"]}>
          <div className={styles["dialog-box"]}>
            <div className={styles["dialog-icon"]}>
              <svg 
                width="60" 
                height="60" 
                viewBox="0 0 24 24" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="12" cy="12" r="10" stroke="#4CAF50" strokeWidth="2" fill="none"/>
                <path d="M8 12L11 15L16 9" stroke="#4CAF50" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h2 className={styles["dialog-title"]}>
              {wasOverwritten ? "Feedback Overwritten Successfully!" : "Feedback Submitted Successfully!"}
            </h2>
            <p className={styles["dialog-message"]}>
              {wasOverwritten
                ? "Your previous feedback has been replaced with this new submission. A confirmation email has been sent to your registered email address."
                : "Thank you for your submission. Your project report has been received and a confirmation email has been sent to your registered email address."}
            </p>
            <button 
              className={styles["dialog-button"]} 
              onClick={() => {
                setShowSuccessDialog(false);
                navigate("/");
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* Duplicate Feedback Dialog */}
      {showDuplicateDialog && existingFeedback && (
        <div className={styles["dialog-overlay"]}>
          <div className={styles["dialog-box"]}>
            <div className={styles["dialog-icon"]} style={{ color: "#ff9800" }}>
              <svg 
                width="60" 
                height="60" 
                viewBox="0 0 24 24" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="12" cy="12" r="10" stroke="#ff9800" strokeWidth="2" fill="none"/>
                <path d="M12 8V12M12 16H12.01" stroke="#ff9800" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <h2 className={styles["dialog-title"]}>Duplicate Feedback Detected</h2>
            <p className={styles["dialog-message"]}>
              A feedback submission already exists for the email <strong>{existingFeedback.email}</strong>
            </p>
            <div style={{ margin: "1rem 0", padding: "1rem", background: "#f5f5f5", borderRadius: "8px", textAlign: "left" }}>
              <p><strong>Existing Submission:</strong></p>
              <p>Name: {existingFeedback.name}</p>
              <p>Project: {existingFeedback.project_title || "N/A"}</p>
              <p>Submitted: {existingFeedback.submitted_at 
                ? new Date(existingFeedback.submitted_at).toLocaleString('en-IN', {
                    year: 'numeric',
                    month: 'long', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })
                : "N/A"}</p>
            </div>
            <p className={styles["dialog-message"]} style={{ marginTop: "1rem" }}>
              Do you want to <strong>overwrite</strong> the existing feedback with this new submission? 
              This will delete the old feedback and project data.
            </p>
            <div style={{ display: "flex", gap: "1rem", justifyContent: "center", marginTop: "1.5rem" }}>
              <button 
                className={styles["dialog-button"]} 
                style={{ background: "#dc3545" }}
                onClick={handleCancelOverwrite}
                disabled={submitting}
              >
                Cancel
              </button>
              <button 
                className={styles["dialog-button"]} 
                style={{ background: "#ff9800" }}
                onClick={handleOverwrite}
                disabled={submitting}
              >
                {submitting ? "Overwriting..." : "Yes, Overwrite"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error Dialog */}
      {showErrorDialog && (
        <div className={styles["dialog-overlay"]}>
          <div className={styles["dialog-box"]}>
            <div className={styles["dialog-icon"]} style={{ color: "#dc3545" }}>
              <svg 
                width="60" 
                height="60" 
                viewBox="0 0 24 24" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="12" cy="12" r="10" stroke="#dc3545" strokeWidth="2" fill="none"/>
                <path d="M15 9L9 15M9 9L15 15" stroke="#dc3545" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <h2 className={styles["dialog-title"]}>Feedback Submission Failed</h2>
            <p className={styles["dialog-message"]}>
              {errorMessage}
            </p>
            <button 
              className={styles["dialog-button"]} 
              style={{ background: "#dc3545" }}
              onClick={() => {
                setShowErrorDialog(false);
                setErrorMessage("");
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedbackSummary;
