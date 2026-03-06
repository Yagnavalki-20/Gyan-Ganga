import React, { useState } from "react";
import ReactDOM from "react-dom";
import axios from "axios";
import { API_BASE } from "../utils/config";
import styles from "./CodebaseRequestForm.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faIdCard, faEnvelope, faFileCode, faLock, faCheckCircle, faTimes } from "@fortawesome/free-solid-svg-icons";

const CodebaseRequestForm = ({ project, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: "",
    employee_id: "",
    email: "",
    reason: "",
    agreed_to_terms: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validation
    if (!formData.name.trim() || !formData.employee_id.trim() || !formData.email.trim() || !formData.reason.trim()) {
      setError("All fields are required");
      return;
    }

    if (!formData.agreed_to_terms) {
      setError("You must agree to the terms before submitting");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address");
      return;
    }

    setSubmitting(true);

    try {
      const response = await axios.post(`${API_BASE}/api/codebase-access/request/`, {
        ...formData,
        project_id: project._id,
      });

      console.log("Request submitted successfully:", response.data);
      setShowSuccess(true);

      // Auto close after 3 seconds
      setTimeout(() => {
        if (onSuccess) onSuccess();
        if (onClose) onClose();
      }, 3000);
    } catch (err) {
      console.error("Error submitting request:", err);
      setError(err.response?.data?.error || "Failed to submit request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (showSuccess) {
    return ReactDOM.createPortal(
      <div className={styles.overlay}>
        <div className={`${styles.modal} ${styles.successModal}`}>
          <div className={styles.successIcon}>
            <FontAwesomeIcon icon={faCheckCircle} />
          </div>
          <h2 className={styles.successTitle}>Request Submitted Successfully!</h2>
          <p className={styles.successText}>Your codebase access request has been submitted for review.</p>
          <div className={styles.emailNotice}>
            <FontAwesomeIcon icon={faEnvelope} className={styles.emailIcon} />
            <span>You will receive an email at <strong>{formData.email}</strong> once approved</span>
          </div>
          <button className={styles.closeButton} onClick={onClose}>
            <FontAwesomeIcon icon={faCheckCircle} /> Got it
          </button>
        </div>
      </div>,
      document.body
    );
  }

  return ReactDOM.createPortal(
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <FontAwesomeIcon icon={faFileCode} className={styles.headerIcon} />
            <div>
              <h2>Request Codebase Access</h2>
              <p className={styles.headerSubtitle}>Submit your request for admin approval</p>
            </div>
          </div>
          <button className={styles.closeIcon} onClick={onClose}>
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        <div className={styles.projectInfo}>
          <div className={styles.projectBadge}>PROJECT</div>
          <h3>{project?.title || "Project"}</h3>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          {error && (
            <div className={styles.error}>
              <FontAwesomeIcon icon={faTimes} /> {error}
            </div>
          )}

          <div className={styles.formGroup}>
            <label htmlFor="name">
              Full Name <span className={styles.required}>*</span>
            </label>
            <div className={styles.inputWrapper}>
              <FontAwesomeIcon icon={faUser} className={styles.inputIcon} />
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="employee_id">
              Employee ID <span className={styles.required}>*</span>
            </label>
            <div className={styles.inputWrapper}>
              <FontAwesomeIcon icon={faIdCard} className={styles.inputIcon} />
              <input
                type="text"
                id="employee_id"
                name="employee_id"
                value={formData.employee_id}
                onChange={handleChange}
                placeholder="Enter your employee ID"
                required
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="email">
              Email Address <span className={styles.required}>*</span>
            </label>
            <div className={styles.inputWrapper}>
              <FontAwesomeIcon icon={faEnvelope} className={styles.inputIcon} />
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your.email@example.com"
                required
              />
            </div>
            <small className={styles.inputHint}>
              <FontAwesomeIcon icon={faEnvelope} /> The codebase will be sent to this email upon approval
            </small>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="reason">
              Reason for Access <span className={styles.required}>*</span>
            </label>
            <textarea
              id="reason"
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              placeholder="Please explain why you need access to this codebase..."
              rows="4"
              required
            />
          </div>

          <div className={styles.termsSection}>
            <div className={styles.lockIcon}>
              <FontAwesomeIcon icon={faLock} />
            </div>
            <div className={styles.checkboxGroup}>
              <input
                type="checkbox"
                id="agreed_to_terms"
                name="agreed_to_terms"
                checked={formData.agreed_to_terms}
                onChange={handleChange}
                required
              />
              <label htmlFor="agreed_to_terms">
                I agree that I will not share this codebase with anyone and will use it for <strong>internal review purposes only</strong>.{" "}
                <span className={styles.required}>*</span>
              </label>
            </div>
          </div>

          <div className={styles.buttonGroup}>
            <button type="button" className={styles.cancelButton} onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className={styles.submitButton} disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};

export default CodebaseRequestForm;
