import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE } from "../utils/config";
import { useAuth } from "../context/AuthContext";
import styles from "./CodebaseRequestsAdmin.module.css";

const CodebaseRequestsAdmin = () => {
  const { auth } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending"); // pending, approved, rejected, all
  const [error, setError] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [reviewAction, setReviewAction] = useState(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const fetchRequests = async () => {
    setLoading(true);
    setError("");
    try {
      const token = auth?.token;
      if (!token) {
        setError("You must be logged in to view this page.");
        setLoading(false);
        return;
      }
      
      const url = filter === "all" 
        ? `${API_BASE}/api/codebase-access/requests/`
        : `${API_BASE}/api/codebase-access/requests/?status=${filter}`;
      
      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setRequests(response.data.requests || []);
    } catch (err) {
      console.error("Error fetching requests:", err);
      setError("Failed to load requests. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReviewClick = (request, action) => {
    setSelectedRequest(request);
    setReviewAction(action);
    setReviewNotes("");
  };

  const handleCloseReviewModal = () => {
    setSelectedRequest(null);
    setReviewAction(null);
    setReviewNotes("");
  };

  const handleSubmitReview = async () => {
    if (!selectedRequest || !reviewAction) return;

    setSubmitting(true);
    setError("");

    try {
      const token = auth?.token;
      if (!token) {
        setError("You must be logged in to perform this action.");
        setSubmitting(false);
        return;
      }
      
      const response = await axios.post(
        `${API_BASE}/api/codebase-access/requests/${selectedRequest._id}/review/`,
        {
          action: reviewAction,
          notes: reviewNotes,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Review submitted:", response.data);
      
      // Refresh the list
      fetchRequests();
      
      // Close review modal
      handleCloseReviewModal();
      
      // Show success modal with simple message
      const actionText = reviewAction === 'approve' ? 'approved' : 'rejected';
      setSuccessMessage(`Request ${actionText} successfully!`);
      setShowSuccessModal(true);
      setShowSuccessModal(true);
    } catch (err) {
      console.error("Error submitting review:", err);
      setError(err.response?.data?.error || "Failed to submit review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusStyles = {
      pending: styles.statusPending,
      approved: styles.statusApproved,
      rejected: styles.statusRejected,
    };

    return (
      <span className={`${styles.statusBadge} ${statusStyles[status]}`}>
        {status.toUpperCase()}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return "Invalid Date";
    }
    return date.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Codebase Access Requests</h1>
        <div className={styles.filterButtons}>
          <button
            className={filter === "pending" ? styles.activeFilter : ""}
            onClick={() => setFilter("pending")}
          >
            Pending ({requests.filter((r) => r.status === "pending").length})
          </button>
          <button
            className={filter === "approved" ? styles.activeFilter : ""}
            onClick={() => setFilter("approved")}
          >
            Approved
          </button>
          <button
            className={filter === "rejected" ? styles.activeFilter : ""}
            onClick={() => setFilter("rejected")}
          >
            Rejected
          </button>
          <button
            className={filter === "all" ? styles.activeFilter : ""}
            onClick={() => setFilter("all")}
          >
            All
          </button>
        </div>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {loading ? (
        <div className={styles.loading}>Loading requests...</div>
      ) : requests.length === 0 ? (
        <div className={styles.empty}>No {filter !== "all" && filter} requests found.</div>
      ) : (
        <div className={styles.requestsList}>
          {requests.map((request) => (
            <div key={request._id} className={styles.requestCard}>
              <div className={styles.cardHeader}>
                <div>
                  <h3>{request.name}</h3>
                  <p className={styles.employeeId}>Employee ID: {request.employee_id}</p>
                </div>
                {getStatusBadge(request.status)}
              </div>

              <div className={styles.cardBody}>
                <div className={styles.infoRow}>
                  <strong>Email:</strong> {request.email}
                </div>
                <div className={styles.infoRow}>
                  <strong>Project:</strong> {request.project_title}
                </div>
                <div className={styles.infoRow}>
                  <strong>Reason:</strong>
                  <p className={styles.reason}>{request.reason}</p>
                </div>
                <div className={styles.infoRow}>
                  <strong>Requested At:</strong> {formatDate(request.requested_at)}
                </div>
                {request.reviewed_at && (
                  <>
                    <div className={styles.infoRow}>
                      <strong>Reviewed At:</strong> {formatDate(request.reviewed_at)}
                    </div>
                    <div className={styles.infoRow}>
                      <strong>Reviewed By:</strong> {request.reviewed_by}
                    </div>
                  </>
                )}
                {request.admin_notes && (
                  <div className={styles.infoRow}>
                    <strong>Admin Notes:</strong>
                    <p className={styles.adminNotes}>{request.admin_notes}</p>
                  </div>
                )}
              </div>

              {request.status === "pending" && (
                <div className={styles.cardFooter}>
                  <button
                    className={styles.approveButton}
                    onClick={() => handleReviewClick(request, "approve")}
                  >
                    ✓ Approve
                  </button>
                  <button
                    className={styles.rejectButton}
                    onClick={() => handleReviewClick(request, "reject")}
                  >
                    ✗ Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {selectedRequest && reviewAction && (
        <div className={styles.modalOverlay} onClick={handleCloseReviewModal}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2>
              {reviewAction === "approve" ? "Approve" : "Reject"} Request
            </h2>
            
            <div className={styles.modalContent}>
              <p>
                <strong>Requester:</strong> {selectedRequest.name} ({selectedRequest.employee_id})
              </p>
              <p>
                <strong>Project:</strong> {selectedRequest.project_title}
              </p>
              <p>
                <strong>Email:</strong> {selectedRequest.email}
              </p>
              
              <div className={styles.formGroup}>
                <label htmlFor="notes">
                  {reviewAction === "approve" ? "Notes (Optional):" : "Rejection Reason:"}
                </label>
                <textarea
                  id="notes"
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder={
                    reviewAction === "approve"
                      ? "Add any notes for the requester..."
                      : "Explain why this request is being rejected..."
                  }
                  rows="4"
                />
              </div>

              <div className={styles.warningBox}>
                {reviewAction === "approve" ? (
                  <p>
                    ✓ The codebase file will be sent via email to <strong>{selectedRequest.email}</strong>
                  </p>
                ) : (
                  <p>
                    ✗ A rejection notification will be sent to <strong>{selectedRequest.email}</strong>
                  </p>
                )}
              </div>
            </div>

            <div className={styles.modalFooter}>
              <button
                className={styles.cancelButton}
                onClick={handleCloseReviewModal}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                className={
                  reviewAction === "approve"
                    ? styles.confirmApproveButton
                    : styles.confirmRejectButton
                }
                onClick={handleSubmitReview}
                disabled={submitting}
              >
                {submitting
                  ? "Processing..."
                  : reviewAction === "approve"
                  ? "Confirm Approval"
                  : "Confirm Rejection"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className={styles.modalOverlay} onClick={() => setShowSuccessModal(false)}>
          <div className={styles.successModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.successIcon}>
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="#10b981" strokeWidth="2" fill="#d1fae5"/>
                <path d="M8 12l2 2 4-4" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h2 className={styles.successTitle}>Success!</h2>
            <p className={styles.successMessage}>{successMessage}</p>
            <button 
              className={styles.successButton} 
              onClick={() => setShowSuccessModal(false)}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CodebaseRequestsAdmin;
