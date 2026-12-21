
import React, { useState, useEffect } from 'react';
import Modal from 'react-modal';
import apiService from '../../services/apiService';
import styles from './styles/auditLogs.module.scss';
import GradientText from '../../component/Core/TextStyle';

Modal.setAppElement('#root');

const AuditLogs = ({ isOpen, onClose }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [urlFilter, setUrlFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalLogs: 0,
    limit: 15
  });

  useEffect(() => {
    if (isOpen) {
      fetchLogs();
    }
  }, [isOpen, pagination.currentPage]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await apiService.getAuditLogs({
        page: pagination.currentPage,
        limit: 15
      });

      setLogs(response.data || []);

      setPagination(response.pagination || {
        currentPage: 1,
        totalPages: 1,
        totalLogs: 0,
        limit: 15
      });

    } catch (err) {
      console.error('Fetch audit logs error:', err);
      setError(err.message || 'Failed to fetch audit logs');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= pagination.totalPages) {
      setPagination((prev) => ({
        ...prev,
        currentPage: page
      }));
    }
  };

  const handleClose = () => {
    setLogs([]);
    setSearchTerm('');
    setUrlFilter('');
    setFromDate('');
    setToDate('');
    setError('');

    setPagination({
      currentPage: 1,
      totalPages: 1,
      totalLogs: 0,
      limit: 15
    });

    onClose();
  };

  const formatTimestamp = (value) => {
    if (!value) return '';

    const date = new Date(value);

    if (isNaN(date.getTime())) return '';

    return date.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const filteredLogs = logs.filter((log) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      !search ||
      (log.name || '').toLowerCase().includes(search) ||
      (log.email || '').toLowerCase().includes(search) ||
      String(log.phone || '').toLowerCase().includes(search) ||
      (log.url || '').toLowerCase().includes(search) ||
      (log.method || '').toLowerCase().includes(search) ||
      (log.ipAddress || '').toLowerCase().includes(search);

    const matchesUrl =
      !urlFilter ||
      (log.url || '').toLowerCase().includes(urlFilter.toLowerCase());

    const logDate = log.createdAt
      ? new Date(log.createdAt)
      : null;

    const matchesFromDate =
      !fromDate ||
      (logDate && logDate >= new Date(fromDate));

    const matchesToDate =
      !toDate ||
      (logDate && logDate <= new Date(toDate));

    return (
      matchesSearch &&
      matchesUrl &&
      matchesFromDate &&
      matchesToDate
    );
  });

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={handleClose}
      className={styles.modal}
      overlayClassName={styles.overlay}
      contentLabel="Audit Logs"
    >
      <div className={styles.modalContent}>

        {/* Header */}
        <div className={styles.modalHeader}>
          <h2>
            <GradientText text="Audit Logs" />
          </h2>

          <button
            className={styles.closeButton}
            onClick={handleClose}
            type="button"
          >
            ×
          </button>
        </div>

        {/* Filters */}
        <div className={styles.filters}>
          <div className={styles.searchContainer}>
            <input
              type="text"
              placeholder="Search by name, email, phone, URL or method..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          <div className={styles.filterContainer}>
            <input
              type="text"
              placeholder="Filter by endpoint..."
              value={urlFilter}
              onChange={(e) => setUrlFilter(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          <div className={styles.filterContainer}>
            <label className={styles.dateLabel}>From</label>
            <input
              type="datetime-local"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className={styles.dateInput}
            />
          </div>

          <div className={styles.filterContainer}>
            <label className={styles.dateLabel}>To</label>
            <input
              type="datetime-local"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className={styles.dateInput}
            />
          </div>

          <button
            className={styles.refreshButton}
            onClick={fetchLogs}
            disabled={loading}
            type="button"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className={styles.errorMessage}>
            {error}
          </div>
        )}

        {/* Summary */}
        <div className={styles.summaryBar}>
          <span>
            {pagination.totalLogs} total records
          </span>
        </div>

        {/* Table */}
        <div className={styles.tableContainer}>
          {loading ? (
            <div className={styles.loadingContainer}>
              <p>Loading audit logs...</p>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className={styles.noLogs}>
              <p>No audit records found</p>
            </div>
          ) : (
            <table className={styles.logsTable}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Endpoint</th>
                  <th>Method</th>
                  <th>IP Address</th>
                  <th>Timestamp</th>
                </tr>
              </thead>

              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log._id}>
                    <td>{log.name || ''}</td>
                    <td>{log.email || ''}</td>
                    <td>{log.phone || ''}</td>
                    <td>
                      <code className={styles.urlBadge}>
                        {log.url || ''}
                      </code>
                    </td>
                    <td>{log.method || ''}</td>
                    <td>{log.ipAddress || ''}</td>
                    <td>{formatTimestamp(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {!loading && pagination.totalPages > 1 && (
          <div className={styles.pagination}>
            <button
              onClick={() =>
                handlePageChange(pagination.currentPage - 1)
              }
              disabled={pagination.currentPage === 1}
              className={styles.paginationButton}
              type="button"
            >
              Previous
            </button>

            <span className={styles.paginationInfo}>
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>

            <button
              onClick={() =>
                handlePageChange(pagination.currentPage + 1)
              }
              disabled={
                pagination.currentPage === pagination.totalPages
              }
              className={styles.paginationButton}
              type="button"
            >
              Next
            </button>
          </div>
        )}

        {/* Footer */}
        <div className={styles.modalFooter}>
          <button
            onClick={handleClose}
            className={styles.closeModalButton}
            type="button"
          >
            Close
          </button>
        </div>

      </div>
    </Modal>
  );
};

export default AuditLogs;
