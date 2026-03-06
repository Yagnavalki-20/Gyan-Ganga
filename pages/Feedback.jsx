import React, { useState, useEffect } from "react";
import styles from "./Feedback.module.css";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { API_BASE } from "../utils/config";

export default function Feedback() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    college: "",
    guide: "",
    start_date: "",
    end_date: "",
    division: "",
    email: "",
    remarks: "",
    project_title: "",
    domain: "",
    custom_domain: "",
    guidance: "",
    system_time_availability: "",
    computer_network_speed: "",
    support_from_outreach_team: "",
    food: "",
    overall_arrangements: "",
    // Impact Analysis fields
    able_to_reach_people: 0,
    is_impact_measurable: 0,
    career_influence: 0,
    capacity_building: 0,
    overall_impact: 0,
    helped_in_masters: "",
    opt_for_another_project: "",
  });

  const [reportPdf, setReportPdf] = useState(null);
  const [projectPpt, setProjectPpt] = useState(null);
  const [feedbackPdf, setFeedbackPdf] = useState(null);
  const [readmeFile, setReadmeFile] = useState(null);
  const [codebaseFile, setCodebaseFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [domainOptions, setDomainOptions] = useState([]);
  const [showFileSizeError, setShowFileSizeError] = useState(false);
  const [fileSizeErrorMessage, setFileSizeErrorMessage] = useState("");
  const { isAuthenticated, auth } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_BASE}/api/domains/`)
      .then((r) => r.json())
      .then((data) => setDomainOptions(data.map((d) => d.name)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const storedFormData = localStorage.getItem("feedbackFormData");
    if (storedFormData) {
      setFormData(JSON.parse(storedFormData));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (
      [
        "guidance",
        "system_time_availability",
        "computer_network_speed",
        "support_from_outreach_team",
        "food",
        "overall_arrangements",
      ].includes(name)
    ) {
      setFeedbackPdf(null);
    }
  };

  const handleStarClick = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFeedbackPdfChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size > 5 * 1024 * 1024) {
      setFileSizeErrorMessage("Feedback PDF must be less than 5 MB.");
      setShowFileSizeError(true);
      e.target.value = "";
      setFeedbackPdf(null);
      return;
    }
    setFeedbackPdf(file);
    if (file) {
      setFormData((prev) => ({
        ...prev,
        guidance: "",
        system_time_availability: "",
        computer_network_speed: "",
        support_from_outreach_team: "",
        food: "",
        overall_arrangements: "",
        domain: "",
        custom_domain: "",
      }));
    }
  };

  const isAnyRadioSelected = [
    formData.guidance,
    formData.system_time_availability,
    formData.computer_network_speed,
    formData.support_from_outreach_team,
    formData.food,
    formData.overall_arrangements,
  ].some((val) => val);

  const handleReportPdfChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size > 2 * 1024 * 1024) {
      setFileSizeErrorMessage("Project Report PDF must be less than 2 MB.");
      setShowFileSizeError(true);
      e.target.value = "";
      setReportPdf(null);
      return;
    }
    setReportPdf(file);
  };

  const handleProjectPptChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size > 25 * 1024 * 1024) {
      setFileSizeErrorMessage("Project PPT must be less than 25 MB.");
      setShowFileSizeError(true);
      e.target.value = "";
      setProjectPpt(null);
      return;
    }
    setProjectPpt(file);
  };

  const handleReadmeFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size > 10 * 1024) {
      setFileSizeErrorMessage("README file must be less than 10 KB.");
      setShowFileSizeError(true);
      e.target.value = "";
      setReadmeFile(null);
      return;
    }
    setReadmeFile(file);
  };

  const handleCodebaseFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size > 100 * 1024 * 1024) {
      setFileSizeErrorMessage("Codebase file must be less than 100 MB.");
      setShowFileSizeError(true);
      e.target.value = "";
      setCodebaseFile(null);
      return;
    }
    setCodebaseFile(file);
  };

  // Step 1 → Step 2
  const handleNext = (e) => {
    e.preventDefault();
    if (!reportPdf) {
      alert("Please upload the project report PDF file (mandatory).");
      return;
    }
    if (!codebaseFile) {
      alert("Please upload the project codebase file (mandatory).");
      return;
    }
    if (isAuthenticated) {
      if (!feedbackPdf && !isAnyRadioSelected) {
        alert("Please either upload a Feedback PDF or fill the feedback options.");
        return;
      }
      if (feedbackPdf && isAnyRadioSelected) {
        alert("Please use only one: either upload a Feedback PDF or fill the feedback options, not both.");
        return;
      }
    }
    localStorage.setItem("feedbackFormData", JSON.stringify(formData));
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Step 2 → Summary
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.helped_in_masters) {
      alert("Please answer: Has this project/internship helped you in pursuing Masters?");
      return;
    }
    if (!formData.opt_for_another_project) {
      alert("Please answer: Will you opt for another project if provided by NRSC?");
      return;
    }
    localStorage.setItem("feedbackFormData", JSON.stringify(formData));
    navigate("/feedback-summary", {
      state: {
        formData: formData,
        reportPdf: reportPdf,
        projectPpt: projectPpt,
        feedbackPdf: feedbackPdf,
        readmeFile: readmeFile,
        codebaseFile: codebaseFile,
      },
    });
  };

  const feedbackOptions = [
    { label: "Guidance", name: "guidance" },
    { label: "System Time Availability", name: "system_time_availability" },
    { label: "Computer Network Speed", name: "computer_network_speed" },
    { label: "Support from Outreach Team", name: "support_from_outreach_team" },
    { label: "Food", name: "food" },
    { label: "Overall Arrangements", name: "overall_arrangements" },
  ];

  const radioValues = ["Excellent", "Very Good", "Good", "Satisfactory", "Poor"];

  const impactStarFields = [
    { label: "Able to reach people and create impact", name: "able_to_reach_people" },
    { label: "Is the impact measurable", name: "is_impact_measurable" },
    { label: "Career influence / future direction", name: "career_influence" },
    { label: "Capacity building", name: "capacity_building" },
    { label: "Overall impact of programme", name: "overall_impact" },
  ];

  const StarRating = ({ field, value }) => (
    <div className={styles["star-rating"]}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={`${styles["star"]} ${star <= value ? styles["star-filled"] : styles["star-empty"]}`}
          onClick={() => handleStarClick(field, star)}
        >
          ★
        </span>
      ))}
    </div>
  );

  return (
    <div className={styles["feedback-container"]}>
      {/* File Size Error Modal */}
      {showFileSizeError && (
        <div className={styles["modal-overlay"]} onClick={() => setShowFileSizeError(false)}>
          <div className={styles["modal-content"]} onClick={(e) => e.stopPropagation()}>
            <div className={styles["modal-icon"]}>
              <svg width="60" height="60" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="#ef4444" strokeWidth="2" fill="#fee2e2"/>
                <path d="M12 8v4M12 16h.01" stroke="#ef4444" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <h2 className={styles["modal-title"]}>File Size Limit Exceeded</h2>
            <p className={styles["modal-message"]}>{fileSizeErrorMessage}</p>
            <button 
              className={styles["modal-button"]} 
              onClick={() => setShowFileSizeError(false)}
            >
              OK
            </button>
          </div>
        </div>
      )}
      
      {/* Step Indicator */}
      <div className={styles["step-indicator"]}>
        <div className={`${styles["step-dot"]} ${step >= 1 ? styles["step-active"] : ""}`}>1</div>
        <div className={`${styles["step-line"]} ${step >= 2 ? styles["step-line-active"] : ""}`}></div>
        <div className={`${styles["step-dot"]} ${step >= 2 ? styles["step-active"] : ""}`}>2</div>
        <div className={`${styles["step-line"]}`}></div>
        <div className={`${styles["step-dot"]}`}>✓</div>
      </div>
      <div className={styles["step-labels"]}>
        <span className={step === 1 ? styles["step-label-active"] : ""}>Personal Details & Feedback</span>
        <span className={step === 2 ? styles["step-label-active"] : ""}>Impact Analysis</span>
        <span>Summary</span>
      </div>

      {/* ───── STEP 1 ───── */}
      {step === 1 && (
        <form onSubmit={handleNext} autoComplete="off">
          <h2>Step 1: Personal Details & Feedback</h2>
          <div className={styles["input-grid"]}>
            {/* Row 1 */}
            <div>
              <label htmlFor="name">Name:</label>
              <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div>
              <label htmlFor="college">College Name:</label>
              <input type="text" id="college" name="college" value={formData.college} onChange={handleChange} required />
            </div>
            <div>
              <label htmlFor="guide">Guide Name:</label>
              <input type="text" id="guide" name="guide" value={formData.guide} onChange={handleChange} required />
            </div>

            {/* Row 2 */}
            <div>
              <label htmlFor="project_title">Project Title:</label>
              <input type="text" id="project_title" name="project_title" value={formData.project_title} onChange={handleChange} required />
            </div>
            <div>
              <label htmlFor="division">Division:</label>
              <input type="text" id="division" name="division" value={formData.division} onChange={handleChange} required />
            </div>
            <div>
              <label htmlFor="email">Email:</label>
              <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required />
            </div>

            {/* Row 3 */}
            <div>
              <label htmlFor="domain">Project Domain:<span style={{ color: "red" }}>*</span></label>
              <select
                id="domain"
                name="domain"
                value={formData.domain}
                onChange={handleChange}
                required
              >
                <option value="">-- Select Domain --</option>
                {domainOptions.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
                <option value="Others">Others</option>
              </select>
            </div>
            <div style={formData.domain !== "Others" ? { visibility: "hidden", pointerEvents: "none" } : {}}>
              <label htmlFor="custom_domain">Specify Domain:<span style={{ color: "red" }}>*</span></label>
              <input
                type="text"
                id="custom_domain"
                name="custom_domain"
                value={formData.custom_domain}
                onChange={handleChange}
                placeholder="Enter your domain name..."
                required={formData.domain === "Others"}
              />
            </div>
            <div />

            {/* Row 4 — dates + remarks side by side */}
            <div className={styles["date-group"]}>
              <label htmlFor="start_date">Start Date:</label>
              <input type="date" id="start_date" name="start_date" value={formData.start_date} onChange={handleChange} required />
              <label htmlFor="end_date">End Date:</label>
              <input type="date" id="end_date" name="end_date" value={formData.end_date} onChange={handleChange} required min={formData.start_date || undefined} />
            </div>
            <div style={{ gridColumn: "2 / span 2" }}>
              <label htmlFor="remarks">Remarks:</label>
              <textarea id="remarks" name="remarks" value={formData.remarks} onChange={handleChange} style={{ height: "160px", resize: "none" }} maxLength={500} />
              <div style={{ textAlign: "right", fontSize: "0.9rem", color: "#888" }}>{formData.remarks.length}/500</div>
            </div>
          </div>

          <div className={styles["uploadsWrapper"]}>
            <div className={styles["mail-button"]}>
              <div className={styles["date-group"]} style={{ width: "100%" }}>
                <label htmlFor="report-pdf" style={{ fontSize: "1.2rem", fontWeight: "bold" }}>
                  Upload Project Report PDF<span style={{ color: "red" }}>*</span>:
                </label>
                <input type="file" id="report-pdf" accept="application/pdf" onChange={handleReportPdfChange} required />
                <div style={{ color: "#555", fontSize: "0.95em", marginTop: "0.5em", lineHeight: "1.5" }}>
                  📄 Upload your complete project report PDF<br />
                  📌 Max file size: 2 MB<br />
                  ✨ The system will automatically extract metadata and store it in the database
                </div>
              </div>
            </div>
            
            <div className={styles["mail-button"]}>
              <div className={styles["date-group"]} style={{ width: "100%" }}>
                <label htmlFor="readme-file" style={{ fontSize: "1.1rem", fontWeight: "600" }}>
                  Upload README File (Optional):
                </label>
                <input 
                  type="file" 
                  id="readme-file" 
                  accept=".txt,.md,.pdf,.doc,.docx" 
                  onChange={handleReadmeFileChange} 
                />
                <div style={{ color: "#555", fontSize: "0.95em", marginTop: "0.5em", lineHeight: "1.5" }}>
                  📝 Upload project README or documentation file<br />
                  📌 Max file size: 10 KB<br />
                  ✅ Accepted formats: .txt, .md, .pdf, .doc, .docx
                </div>
              </div>
            </div>

            <div className={styles["mail-button"]}>
              <div className={styles["date-group"]} style={{ width: "100%" }}>
                <label htmlFor="codebase-file" style={{ fontSize: "1.2rem", fontWeight: "bold" }}>
                  Upload Codebase/Project Files<span style={{ color: "red" }}>*</span>:
                </label>
                <input 
                  type="file" 
                  id="codebase-file" 
                  accept=".zip,.rar,.7z,.tar,.gz" 
                  onChange={handleCodebaseFileChange}
                  required 
                />
                <div style={{ color: "#555", fontSize: "0.95em", marginTop: "0.5em", lineHeight: "1.5" }}>
                  💻 Upload compressed project source code archive<br />
                  📌 Max file size: 100 MB<br />
                  ✅ Accepted formats: .zip, .rar, .7z, .tar, .gz
                </div>
              </div>
            </div>
          </div>

          {/* Feedback radio groups */}
          <div className={styles["feedback-options"]}>
            {feedbackOptions.map(({ label, name }) => (
              <div key={name} className={styles["feedback-option-group"]}>
                <label className={styles["feedback-label"]}>{label}:</label>
                <div className={styles["radio-buttons"]}>
                  {radioValues.map((opt) => {
                    const radioValue = opt.toLowerCase().replace(/ /g, "_");
                    return (
                      <label key={opt}>
                        <input
                          type="radio"
                          name={name}
                          value={radioValue}
                          onChange={handleChange}
                          checked={formData[name] === radioValue}
                          disabled={!!feedbackPdf}
                          onClick={() => {
                            if (formData[name] === radioValue) {
                              setFormData((prev) => ({ ...prev, [name]: "" }));
                            }
                          }}
                        />
                        {opt}
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className={styles["submit-button"]}>
            <button type="submit">
              Next →
            </button>
            <button
              type="button"
              className={styles["clear-button"]}
              onClick={() => {
                setFormData({
                  name: "", college: "", guide: "", start_date: "", end_date: "",
                  division: "", email: "", remarks: "", guidance: "", system_time_availability: "",
                  computer_network_speed: "", support_from_outreach_team: "", food: "",
                  overall_arrangements: "", project_title: "", domain: "", custom_domain: "",
                  able_to_reach_people: 0, is_impact_measurable: 0, career_influence: 0,
                  capacity_building: 0, overall_impact: 0, helped_in_masters: "", opt_for_another_project: "",
                });
                setReportPdf(null);
                setProjectPpt(null);
                setFeedbackPdf(null);
                setReadmeFile(null);
                setCodebaseFile(null);
                const rp = document.getElementById("report-pdf");
                if (rp) rp.value = "";
                const rm = document.getElementById("readme-file");
                if (rm) rm.value = "";
                const cb = document.getElementById("codebase-file");
                if (cb) cb.value = "";
              }}
            >
              Clear Responses
            </button>
          </div>
        </form>
      )}

      {/* ───── STEP 2: IMPACT ANALYSIS ───── */}
      {step === 2 && (
        <form onSubmit={handleSubmit} autoComplete="off">
          <h2>Step 2: Impact Analysis</h2>
          <p className={styles["impact-subtitle"]}>How Project / Internship at NRSC helped you:</p>

          <div className={styles["impact-fields"]}>
            {impactStarFields.map(({ label, name }) => (
              <div key={name} className={styles["impact-row"]}>
                <span className={styles["impact-label"]}>{label}</span>
                <StarRating field={name} value={formData[name]} />
              </div>
            ))}
          </div>

          <div className={styles["impact-yesno-fields"]}>
            <div className={styles["impact-yesno-row"]}>
              <span className={styles["impact-label"]}>Has this project/internship helped you in pursuing Masters?</span>
              <div className={styles["yesno-options"]}>
                <label>
                  <input type="radio" name="helped_in_masters" value="yes" checked={formData.helped_in_masters === "yes"} onChange={handleChange} />
                  Yes
                </label>
                <label>
                  <input type="radio" name="helped_in_masters" value="no" checked={formData.helped_in_masters === "no"} onChange={handleChange} />
                  No
                </label>
              </div>
            </div>
            <div className={styles["impact-yesno-row"]}>
              <span className={styles["impact-label"]}>Will you opt for another project if provided by NRSC?</span>
              <div className={styles["yesno-options"]}>
                <label>
                  <input type="radio" name="opt_for_another_project" value="yes" checked={formData.opt_for_another_project === "yes"} onChange={handleChange} />
                  Yes
                </label>
                <label>
                  <input type="radio" name="opt_for_another_project" value="no" checked={formData.opt_for_another_project === "no"} onChange={handleChange} />
                  No
                </label>
              </div>
            </div>
          </div>

          <div className={styles["submit-button"]}>
            <button type="button" className={styles["clear-button"]} onClick={() => { setStep(1); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
              ← Previous
            </button>
            <button type="submit">
              Review & Submit →
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
