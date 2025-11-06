"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";

import {
  Autocomplete,
  Box,
  Button,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  Chip,
  Snackbar,
  Tooltip,
  Pagination,
  PaginationItem,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Sort as SortIcon,
  Search as SearchIcon,
  Download as DownloadIcon,
} from "@mui/icons-material";

import apiService from "@/lib/apiService";
import LeaveReportButton from "@/components/leaveButtonReport";

// Types and Interfaces
interface LeaveRequest {
  id: number;
  lecturerName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  status: string;
  workflowStage?: string;
}

interface SnackbarState {
  open: boolean;
  message: string;
  severity: "success" | "error" | "warning" | "info";
}

interface FilterState {
  searchTerm: string;
  currentPage: number;
}

// Constants
const ITEMS_PER_PAGE = 10;

const LeaveApplicationPage = () => {
  // State Management
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [actionType, setActionType] = useState<string>("");
  const [comments, setComments] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: "",
    severity: "success",
  });

  // Filter and pagination state
  const [filters, setFilters] = useState<FilterState>({
    searchTerm: "",
    currentPage: 1,
  });

  const router = useRouter();

  // API Functions
  const fetchLeaveRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getLeaveRequestsForHR();
      console.log("Leave requests data:", data); // Debug log
      setLeaveRequests(data);
      showSnackbar(`Successfully loaded ${data.length} leave requests`, "success");
    } catch (err) {
      console.error("Error fetching leave requests:", err);
      setError("Failed to load leave requests. Please try again.");
      setLeaveRequests([]);
      showSnackbar("Failed to load leave requests. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  // Utility Functions
  const showSnackbar = useCallback((message: string, severity: SnackbarState["severity"]) => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const handleSnackbarClose = useCallback(() => {
    setSnackbar(prev => ({ ...prev, open: false }));
  }, []);

  const handleAction = useCallback((request: LeaveRequest, action: string) => {
    setSelectedRequest(request);
    setActionType(action);
    setComments("");
    setDialogOpen(true);
  }, []);

  const confirmAction = useCallback(async () => {
    if (!selectedRequest) return;

    try {
      setActionLoading(true);

      let updatedRequest;

      if (actionType === "approve") {
        updatedRequest = await apiService.finalApproveByHR(
          selectedRequest.id,
          comments.trim()
        );
      } else {
        updatedRequest = await apiService.finalRejectByHR(
          selectedRequest.id,
          comments.trim()
        );
      }

      // Update local state
      setLeaveRequests((prevRequests) =>
        prevRequests.map((req) =>
          req.id === updatedRequest.id ? updatedRequest : req
        )
      );

      setDialogOpen(false);
      showSnackbar(`Leave request ${actionType}d successfully`, "success");
    } catch (err) {
      console.error(`Error ${actionType}ing leave request:`, err);
      showSnackbar(`Failed to ${actionType} leave request. Please try again.`, "error");
    } finally {
      setActionLoading(false);
    }
  }, [selectedRequest, actionType, comments, showSnackbar]);

  const handleRoute = useCallback(() => {
    router.push("/dashboard/leave-status");
  }, [router]);

  const handleDownloadPdf = useCallback(async (requestId: number) => {
    try {
      await apiService.downloadLeaveLetterPdf(requestId);
      showSnackbar("Leave letter downloaded successfully!", "success");
    } catch (err: any) {
      console.error("Error downloading PDF:", err);
      showSnackbar("Failed to download leave letter", "error");
    }
  }, [showSnackbar]);

  // Filter and search logic
  const filteredRequests = useMemo(() => {
    if (!filters.searchTerm) {
      return leaveRequests;
    }

    const searchLower = filters.searchTerm.toLowerCase();
    return leaveRequests.filter(
      (request) =>
        request.lecturerName?.toLowerCase().includes(searchLower) ||
        request.leaveType?.toLowerCase().includes(searchLower) ||
        request.status?.toLowerCase().includes(searchLower) ||
        request.id?.toString().includes(filters.searchTerm)
    );
  }, [leaveRequests, filters.searchTerm]);

  // Pagination logic
  const totalPages = Math.ceil(filteredRequests.length / ITEMS_PER_PAGE);
  const currentRequests = useMemo(() => {
    const startIndex = (filters.currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return filteredRequests.slice(startIndex, endIndex);
  }, [filteredRequests, filters.currentPage]);

  // Reset to first page when filters change
  useEffect(() => {
    setFilters(prev => ({ ...prev, currentPage: 1 }));
  }, [filters.searchTerm]);

  // Initial data fetch
  useEffect(() => {
    fetchLeaveRequests();
  }, [fetchLeaveRequests]);

  // Event Handlers
  const handleSearchChange = useCallback((event: React.SyntheticEvent, value: string) => {
    setFilters(prev => ({ ...prev, searchTerm: value }));
  }, []);

  const handlePageChange = useCallback((event: React.ChangeEvent<unknown>, page: number) => {
    setFilters(prev => ({ ...prev, currentPage: page }));
  }, []);

  const handleSortByEarliest = useCallback(() => {
    const sorted = [...filteredRequests].sort(
      (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );
    setLeaveRequests(sorted);
    showSnackbar("Requests sorted by earliest date", "info");
  }, [filteredRequests, showSnackbar]);

  // Utility functions
  const getStatusColor = useCallback((status: string) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return "success";
      case "rejected":
        return "error";
      case "pending":
        return "warning";
      default:
        return "default";
    }
  }, []);

  const formatDate = useCallback((dateString: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  }, []);

  // Render Functions
  const renderTableHeader = () => (
    <TableHead>
      <TableRow sx={{ bgcolor: "#515252c9", borderRadius: "10px 10px 0 0" }}>
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>ID</TableCell>
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>Lecturer Name</TableCell>
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>Leave Type</TableCell>
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>Start Date</TableCell>
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>End Date</TableCell>
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>Status</TableCell>
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>Stage</TableCell>
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>Actions</TableCell>
      </TableRow>
    </TableHead>
  );

  const renderRequestRow = (request: LeaveRequest, index: number) => {
    console.log(`Request ${request.id}:`, {
      workflowStage: request.workflowStage,
      status: request.status,
      canApprove: request.status === "PENDING"
    });
    return (
      <TableRow key={request.id} hover>
        <TableCell>{request.id}</TableCell>
        <TableCell>
          <Typography variant="body2" fontWeight="medium">
            {request.lecturerName || "N/A"}
          </Typography>
        </TableCell>
        <TableCell>
          <Chip
            label={request.leaveType || "N/A"}
            size="small"
            variant="outlined"
            color="primary"
          />
        </TableCell>
        <TableCell>{formatDate(request.startDate)}</TableCell>
        <TableCell>{formatDate(request.endDate)}</TableCell>
        <TableCell>
          <Chip
            label={request.status || "PENDING"}
            color={getStatusColor(request.status)}
            size="small"
          />
        </TableCell>
        <TableCell>
          <Chip
            label={request.workflowStage?.replace(/_/g, ' ') || "PENDING"}
            color={request.workflowStage === "HR_REVIEW" ? "primary" : "default"}
            size="small"
          />
        </TableCell>
        <TableCell>
          <Box sx={{ display: "flex", gap: 0.5 }}>
            <Tooltip title="Approve Request">
              <IconButton
                size="small"
                color="success"
                onClick={() => handleAction(request, "approve")}
                disabled={request.status !== "PENDING"}
              >
                <CheckCircleIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Reject Request">
              <IconButton
                size="small"
                color="error"
                onClick={() => handleAction(request, "reject")}
                disabled={request.status !== "PENDING"}
              >
                <CancelIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            {request.status === "APPROVED" && (
              <Tooltip title="Download Leave Letter">
                <IconButton
                  size="small"
                  color="primary"
                  onClick={() => handleDownloadPdf(request.id)}
                >
                  <DownloadIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </TableCell>
      </TableRow>
    );
  };

  const renderEmptyState = () => (
    <TableRow>
      <TableCell colSpan={8} sx={{ textAlign: "center", py: 4 }}>
        <Typography variant="body2" color="text.secondary">
          {filters.searchTerm
            ? "No leave requests found matching your search criteria"
            : "No leave requests found"}
        </Typography>
      </TableCell>
    </TableRow>
  );

  const renderLoadingState = () => (
    <TableRow>
      <TableCell colSpan={8} sx={{ textAlign: "center", py: 4 }}>
        <CircularProgress size={24} />
        <Typography variant="body2" sx={{ mt: 1 }}>
          Loading leave requests...
        </Typography>
      </TableCell>
    </TableRow>
  );

  const renderErrorState = () => (
    <TableRow>
      <TableCell colSpan={8} sx={{ textAlign: "center", py: 4 }}>
        <Typography variant="body2" color="error">
          {error}
        </Typography>
        <Button
          variant="outlined"
          size="small"
          onClick={fetchLeaveRequests}
          sx={{ mt: 1 }}
        >
          Retry
        </Button>
      </TableCell>
    </TableRow>
  );

  return (
    <Box component="main" sx={{ flexGrow: 1, p: 0 }}>
      {/* Main content area */}
      <Box sx={{ px: 4, py: 2 }}>
        {/* Tab navigation */}
        <Paper
          elevation={0}
          sx={{
            display: "flex",
            borderRadius: "18px",
            overflow: "hidden",
            mb: 4,
          }}
        >
          <Button
            variant="contained"
            disableElevation
            sx={{
              bgcolor: "#303f8a",
              borderRadius: "10px 0 0 10px",
              py: 1.5,
              px: 4,
              flex: 1,
              textTransform: "uppercase",
              fontSize: "22px",
              fontFamily: "Outfit-Regular, Helvetica",
            }}
          >
            Leave Application Dashboard
          </Button>
        </Paper>

        {/* Header and Search Section */}
        <Box sx={{ display: "flex", alignItems: "center", mb: 3, flexWrap: "wrap", gap: 2 }}>
          {/* Search Bar */}
          <Box sx={{ flexGrow: 1, minWidth: 300 }}>
            <Autocomplete
              freeSolo
              options={[]}
              inputValue={filters.searchTerm}
              onInputChange={handleSearchChange}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Search by name, leave type, or status..."
                  variant="outlined"
                  size="small"
                  sx={{
                    bgcolor: "#d0d4d8",
                    borderRadius: "0.75rem",
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "0.75rem",
                    },
                  }}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: <SearchIcon fontSize="small" />,
                  }}
                />
              )}
            />
          </Box>

          {/* Sort Button */}
          <Button
            variant="contained"
            endIcon={<SortIcon />}
            onClick={handleSortByEarliest}
            sx={{
              bgcolor: "#e0b404",
              color: "#555657",
              borderRadius: "0.75rem",
              textTransform: "none",
              px: 3,
              "&:hover": {
                bgcolor: "#d4a800",
              },
            }}
          >
            Sort by earliest
          </Button>

          {/* Report Button */}
          <LeaveReportButton
            variant="dropdown"
            search={filters.searchTerm}
            orderDirection="asc"
          />
        </Box>

        {/* Leave Requests Table */}
        <TableContainer component={Paper} sx={{ boxShadow: "none", borderRadius: 2 }}>
          <Table>
            {renderTableHeader()}
            <TableBody>
              {loading ? renderLoadingState() :
                error ? renderErrorState() :
                  currentRequests.length === 0 ? renderEmptyState() :
                    currentRequests.map((request, index) => renderRequestRow(request, index))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        {totalPages > 1 && (
          <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
            <Pagination
              count={totalPages}
              page={filters.currentPage}
              onChange={handlePageChange}
              renderItem={(item) => (
                <PaginationItem
                  slots={{ previous: ArrowBackIcon, next: ArrowForwardIcon }}
                  {...item}
                  sx={{ color: "#005cbb" }}
                />
              )}
            />
          </Box>
        )}

        {/* Pagination Info */}
        <Box sx={{ display: "flex", justifyContent: "center", mt: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Showing{" "}
            {currentRequests.length > 0
              ? (filters.currentPage - 1) * ITEMS_PER_PAGE + 1
              : 0}{" "}
            to {Math.min(filters.currentPage * ITEMS_PER_PAGE, filteredRequests.length)}{" "}
            of {filteredRequests.length} leave requests
          </Typography>
        </Box>
      </Box>

      {/* Action Confirmation Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {actionType === "approve" ? "Approve" : "Reject"} Leave Request
        </DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Are you sure you want to {actionType} the leave request for{" "}
            {selectedRequest?.lecturerName}?
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="Comments (Optional)"
            type="text"
            fullWidth
            variant="outlined"
            multiline
            rows={3}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder={`Add comments for ${actionType}ing this request...`}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} disabled={actionLoading}>
            Cancel
          </Button>
          <Button
            onClick={confirmAction}
            variant="contained"
            color={actionType === "approve" ? "success" : "error"}
            disabled={actionLoading}
            startIcon={actionLoading ? <CircularProgress size={16} /> : null}
          >
            {actionLoading ? `${actionType === "approve" ? "Approving" : "Rejecting"}...` :
              `${actionType === "approve" ? "Approve" : "Reject"}`}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default LeaveApplicationPage;