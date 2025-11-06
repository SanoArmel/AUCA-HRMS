"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    CircularProgress,
    Alert,
    Stack,
    IconButton,
    Chip,
    Card,
    CardContent,
    Grid,
    Tooltip,
    Avatar,
    Divider,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    InputAdornment,
} from "@mui/material";
import {
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
    Visibility as VisibilityIcon,
    Download as DownloadIcon,
    Search as SearchIcon,
    FilterList as FilterListIcon,
    Business as BusinessIcon,
    TrendingUp as TrendingUpIcon,
    Notifications as NotificationsIcon,
} from "@mui/icons-material";
import apiService from "@/lib/apiService";
import { useToast } from "@/hooks/use-toast";

interface LeaveRequest {
    id: number;
    lecturerName: string;
    lecturerEmail: string;
    leaveType: string;
    startDate: string;
    endDate: string;
    description: string;
    status: string;
    workflowStage: string;
    createdAt: string;
    leaveDuration: number;
    departmentName?: string;
}

interface CurrentUser {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    department?: {
        id: number;
        name: string;
        description?: string;
    };
}

const LeaveRequestsPage = () => {
    const { toast } = useToast();
    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
    const [filteredRequests, setFilteredRequests] = useState<LeaveRequest[]>([]);
    const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [actionDialogOpen, setActionDialogOpen] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
    const [actionType, setActionType] = useState<"approve" | "reject">("approve");
    const [comments, setComments] = useState("");
    const [actionLoading, setActionLoading] = useState(false);
    const [viewDialogOpen, setViewDialogOpen] = useState(false);

    // Filter states
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [leaveTypeFilter, setLeaveTypeFilter] = useState<string>("all");

    const fetchCurrentUser = useCallback(async () => {
        try {
            const userData = await apiService.getCurrentUser();
            setCurrentUser(userData);
        } catch (err: any) {
            console.error("Error fetching current user:", err);
            toast({
                title: "Error",
                description: "Failed to load user information",
                variant: "destructive",
            });
        }
    }, [toast]);

    const fetchLeaveRequests = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await apiService.getSupervisorLeaveRequests();
            const requests = Array.isArray(data) ? data : [];
            setLeaveRequests(requests);
            setFilteredRequests(requests);
        } catch (err: any) {
            console.error("Error fetching supervisor leave requests:", err);
            setError("Failed to load leave requests. Please try again.");
            setLeaveRequests([]);
            setFilteredRequests([]);
            toast({
                title: "Error",
                description: "Failed to load leave requests",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchCurrentUser();
        fetchLeaveRequests();
    }, [fetchCurrentUser, fetchLeaveRequests]);

    // Filter requests based on search and filters
    useEffect(() => {
        let filtered = leaveRequests;

        // Apply search filter
        if (searchTerm) {
            filtered = filtered.filter(
                (request) =>
                    request.lecturerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    request.lecturerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    request.leaveType.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Apply status filter
        if (statusFilter !== "all") {
            filtered = filtered.filter((request) => request.status === statusFilter);
        }

        // Apply leave type filter
        if (leaveTypeFilter !== "all") {
            filtered = filtered.filter((request) => request.leaveType === leaveTypeFilter);
        }

        setFilteredRequests(filtered);
    }, [leaveRequests, searchTerm, statusFilter, leaveTypeFilter]);

    const handleAction = (request: LeaveRequest, action: "approve" | "reject") => {
        setSelectedRequest(request);
        setActionType(action);
        setComments("");
        setActionDialogOpen(true);
    };

    const handleViewRequest = (request: LeaveRequest) => {
        setSelectedRequest(request);
        setViewDialogOpen(true);
    };

    const confirmAction = async () => {
        if (!selectedRequest) return;

        setActionLoading(true);
        try {
            let updatedRequest;
            if (actionType === "approve") {
                updatedRequest = await apiService.approveBySupervisor(
                    selectedRequest.id,
                    comments.trim()
                );
                toast({
                    title: "Success",
                    description: `Leave request for ${selectedRequest.lecturerName} approved successfully!`,
                });
            } else {
                updatedRequest = await apiService.rejectBySupervisor(
                    selectedRequest.id,
                    comments.trim()
                );
                toast({
                    title: "Info",
                    description: `Leave request for ${selectedRequest.lecturerName} rejected.`,
                });
            }

            // Update the local state
            setLeaveRequests((prev) =>
                prev.map((req) =>
                    req.id === selectedRequest.id ? { ...req, ...updatedRequest } : req
                )
            );

            setActionDialogOpen(false);
            setComments("");
        } catch (err: any) {
            console.error("Error processing leave request:", err);
            const errorMessage = err?.response?.data?.message || "Failed to process leave request";
            toast({
                title: "Error",
                description: errorMessage,
                variant: "destructive",
            });
        } finally {
            setActionLoading(false);
        }
    };

    const handleDownloadPdf = async (requestId: number) => {
        try {
            await apiService.downloadLeaveLetterPdf(requestId);
            toast({
                title: "Success",
                description: "Leave letter downloaded successfully!",
            });
        } catch (err: any) {
            console.error("Error downloading PDF:", err);
            toast({
                title: "Error",
                description: "Failed to download leave letter",
                variant: "destructive",
            });
        }
    };

    const getStatusColor = (status: string) => {
        switch (status?.toUpperCase()) {
            case "APPROVED":
                return "success";
            case "REJECTED":
                return "error";
            case "PENDING":
                return "warning";
            default:
                return "default";
        }
    };

    const getWorkflowStageColor = (stage: string) => {
        switch (stage) {
            case "SUPERVISOR_REVIEW":
                return "primary";
            case "HR_REVIEW":
                return "info";
            case "APPROVED":
                return "success";
            case "REJECTED":
                return "error";
            default:
                return "default";
        }
    };

    const stats = {
        total: leaveRequests.length,
        pending: leaveRequests.filter((req) => req.workflowStage === "SUPERVISOR_REVIEW").length,
        approved: leaveRequests.filter((req) => req.status === "APPROVED").length,
        rejected: leaveRequests.filter((req) => req.status === "REJECTED").length,
    };

    if (loading) {
        return (
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: 3,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    minHeight: "400px",
                }}
            >
                <CircularProgress />
                <Typography sx={{ ml: 2 }}>Loading leave requests...</Typography>
            </Box>
        );
    }

    return (
        <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
            {error && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            <Typography
                variant="h4"
                sx={{
                    color: "#09498a",
                    fontFamily: "Outfit-Medium, Helvetica",
                    fontWeight: 500,
                    fontSize: "31px",
                    mb: 2,
                    textAlign: "center",
                }}
            >
                Department Leave Requests
            </Typography>

            {/* Department Information */}
            {currentUser?.department && (
                <Box sx={{ mb: 4, p: 3, bgcolor: "white", borderRadius: 2, boxShadow: 1 }}>
                    <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                        <BusinessIcon sx={{ fontSize: 32, color: "#09498a", mr: 2 }} />
                        <Typography variant="h6" sx={{ color: "#09498a", fontWeight: 600 }}>
                            {currentUser.department.name} Department
                        </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                        Managing leave requests for {currentUser.department.name} department
                    </Typography>
                </Box>
            )}

            {/* Statistics Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={3}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: "flex", alignItems: "center" }}>
                                <NotificationsIcon sx={{ fontSize: 40, color: "#09498a", mr: 2 }} />
                                <Box>
                                    <Typography variant="h4" sx={{ fontWeight: "bold", color: "#09498a" }}>
                                        {stats.total}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Total Requests
                                    </Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={3}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: "flex", alignItems: "center" }}>
                                <TrendingUpIcon sx={{ fontSize: 40, color: "#ff9800", mr: 2 }} />
                                <Box>
                                    <Typography variant="h4" sx={{ fontWeight: "bold", color: "#ff9800" }}>
                                        {stats.pending}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Pending Review
                                    </Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={3}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: "flex", alignItems: "center" }}>
                                <CheckCircleIcon sx={{ fontSize: 40, color: "#4caf50", mr: 2 }} />
                                <Box>
                                    <Typography variant="h4" sx={{ fontWeight: "bold", color: "#4caf50" }}>
                                        {stats.approved}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Approved
                                    </Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={3}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: "flex", alignItems: "center" }}>
                                <CancelIcon sx={{ fontSize: 40, color: "#f44336", mr: 2 }} />
                                <Box>
                                    <Typography variant="h4" sx={{ fontWeight: "bold", color: "#f44336" }}>
                                        {stats.rejected}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Rejected
                                    </Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Filters */}
            <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" sx={{ mb: 2, color: "#09498a" }}>
                    Filters
                </Typography>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            placeholder="Search by name, email, or leave type..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon />
                                    </InputAdornment>
                                ),
                            }}
                        />
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <FormControl fullWidth>
                            <InputLabel>Status</InputLabel>
                            <Select
                                value={statusFilter}
                                label="Status"
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <MenuItem value="all">All Statuses</MenuItem>
                                <MenuItem value="PENDING">Pending</MenuItem>
                                <MenuItem value="APPROVED">Approved</MenuItem>
                                <MenuItem value="REJECTED">Rejected</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <FormControl fullWidth>
                            <InputLabel>Leave Type</InputLabel>
                            <Select
                                value={leaveTypeFilter}
                                label="Leave Type"
                                onChange={(e) => setLeaveTypeFilter(e.target.value)}
                            >
                                <MenuItem value="all">All Types</MenuItem>
                                <MenuItem value="ANNUAL">Annual</MenuItem>
                                <MenuItem value="SICK_LEAVE">Sick Leave</MenuItem>
                                <MenuItem value="MATERNITY_LEAVE">Maternity Leave</MenuItem>
                                <MenuItem value="PATERNITY_LEAVE">Paternity Leave</MenuItem>
                                <MenuItem value="PERSONAL_LEAVE">Personal Leave</MenuItem>
                                <MenuItem value="EMERGENCY_LEAVE">Emergency Leave</MenuItem>
                                <MenuItem value="BEREAVEMENT_LEAVE">Bereavement Leave</MenuItem>
                                <MenuItem value="STUDY_LEAVE">Study Leave</MenuItem>
                                <MenuItem value="SABBATICAL_LEAVE">Sabbatical Leave</MenuItem>
                                <MenuItem value="UNPAID_LEAVE">Unpaid Leave</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={2}>
                        <Button
                            variant="outlined"
                            startIcon={<FilterListIcon />}
                            onClick={() => {
                                setSearchTerm("");
                                setStatusFilter("all");
                                setLeaveTypeFilter("all");
                            }}
                            fullWidth
                        >
                            Clear
                        </Button>
                    </Grid>
                </Grid>
            </Paper>

            <TableContainer component={Paper} sx={{ boxShadow: 2, borderRadius: 2 }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ bgcolor: "#515252c9" }}>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Employee
                            </TableCell>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Leave Type
                            </TableCell>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Duration
                            </TableCell>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Dates
                            </TableCell>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Status
                            </TableCell>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Stage
                            </TableCell>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Actions
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredRequests.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} sx={{ textAlign: "center", py: 4 }}>
                                    <Typography variant="body1" color="text.secondary">
                                        {searchTerm || statusFilter !== "all" || leaveTypeFilter !== "all"
                                            ? "No leave requests match your filters."
                                            : "No leave requests found."}
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredRequests.map((request) => (
                                <TableRow key={request.id} hover>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        <Box>
                                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                {request.lecturerName}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {request.lecturerEmail}
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        <Chip
                                            label={request.leaveType?.replace("_", " ")}
                                            size="small"
                                            color="primary"
                                            variant="outlined"
                                        />
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        <Typography variant="body2">
                                            {request.leaveDuration} day{request.leaveDuration !== 1 ? "s" : ""}
                                        </Typography>
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        <Typography variant="body2">
                                            {new Date(request.startDate).toLocaleDateString()} -{" "}
                                            {new Date(request.endDate).toLocaleDateString()}
                                        </Typography>
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        <Chip
                                            label={request.status || "PENDING"}
                                            color={getStatusColor(request.status)}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        <Chip
                                            label={request.workflowStage?.replace(/_/g, " ") || "PENDING"}
                                            color={getWorkflowStageColor(request.workflowStage)}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        <Stack direction="row" spacing={1} justifyContent="center">
                                            <Tooltip title="View Details">
                                                <IconButton
                                                    color="info"
                                                    size="small"
                                                    onClick={() => handleViewRequest(request)}
                                                >
                                                    <VisibilityIcon fontSize="small" />
                                                </IconButton>
                                            </Tooltip>
                                            {request.workflowStage === "SUPERVISOR_REVIEW" && (
                                                <>
                                                    <Tooltip title="Approve">
                                                        <IconButton
                                                            color="success"
                                                            size="small"
                                                            onClick={() => handleAction(request, "approve")}
                                                        >
                                                            <CheckCircleIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Reject">
                                                        <IconButton
                                                            color="error"
                                                            size="small"
                                                            onClick={() => handleAction(request, "reject")}
                                                        >
                                                            <CancelIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </>
                                            )}
                                            {request.status === "APPROVED" && (
                                                <Tooltip title="Download Leave Letter">
                                                    <IconButton
                                                        color="primary"
                                                        size="small"
                                                        onClick={() => handleDownloadPdf(request.id)}
                                                    >
                                                        <DownloadIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Action Dialog */}
            <Dialog open={actionDialogOpen} onClose={() => setActionDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ bgcolor: actionType === "approve" ? "#4caf50" : "#f44336", color: "white" }}>
                    {actionType === "approve" ? "Approve" : "Reject"} Leave Request
                </DialogTitle>
                <DialogContent sx={{ mt: 2 }}>
                    {selectedRequest && (
                        <Box sx={{ mb: 2 }}>
                            <Typography variant="h6" gutterBottom>
                                {selectedRequest.lecturerName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                {selectedRequest.leaveType?.replace("_", " ")} Leave
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                                <strong>Duration:</strong> {selectedRequest.leaveDuration} day{selectedRequest.leaveDuration !== 1 ? "s" : ""}
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                                <strong>Dates:</strong> {new Date(selectedRequest.startDate).toLocaleDateString()} - {new Date(selectedRequest.endDate).toLocaleDateString()}
                            </Typography>
                            {selectedRequest.description && (
                                <Typography variant="body2" gutterBottom>
                                    <strong>Reason:</strong> {selectedRequest.description}
                                </Typography>
                            )}
                        </Box>
                    )}
                    <TextField
                        autoFocus
                        margin="dense"
                        label={`Comments ${actionType === "approve" ? "(Optional)" : "(Required)"}`}
                        type="text"
                        fullWidth
                        multiline
                        rows={3}
                        variant="outlined"
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        placeholder={`Add your ${actionType === "approve" ? "approval" : "rejection"} comments...`}
                        error={actionType === "reject" && !comments.trim()}
                        helperText={actionType === "reject" && !comments.trim() ? "Comments are required for rejection" : ""}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setActionDialogOpen(false)} disabled={actionLoading}>
                        Cancel
                    </Button>
                    <Button
                        onClick={confirmAction}
                        variant="contained"
                        disabled={actionLoading || (actionType === "reject" && !comments.trim())}
                        sx={{ bgcolor: actionType === "approve" ? "#4caf50" : "#f44336" }}
                    >
                        {actionLoading ? <CircularProgress size={20} sx={{ mr: 1 }} /> : null}
                        {actionType === "approve" ? "Approve" : "Reject"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* View Request Dialog */}
            <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle sx={{ bgcolor: "#09498a", color: "white" }}>
                    Leave Request Details
                </DialogTitle>
                <DialogContent sx={{ mt: 2 }}>
                    {selectedRequest && (
                        <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                                <Typography variant="h6" gutterBottom>
                                    Employee Information
                                </Typography>
                                <Typography variant="body2" gutterBottom>
                                    <strong>Name:</strong> {selectedRequest.lecturerName}
                                </Typography>
                                <Typography variant="body2" gutterBottom>
                                    <strong>Email:</strong> {selectedRequest.lecturerEmail}
                                </Typography>
                                {selectedRequest.departmentName && (
                                    <Typography variant="body2" gutterBottom>
                                        <strong>Department:</strong> {selectedRequest.departmentName}
                                    </Typography>
                                )}
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Typography variant="h6" gutterBottom>
                                    Leave Details
                                </Typography>
                                <Typography variant="body2" gutterBottom>
                                    <strong>Type:</strong> {selectedRequest.leaveType?.replace("_", " ")}
                                </Typography>
                                <Typography variant="body2" gutterBottom>
                                    <strong>Duration:</strong> {selectedRequest.leaveDuration} day{selectedRequest.leaveDuration !== 1 ? "s" : ""}
                                </Typography>
                                <Typography variant="body2" gutterBottom>
                                    <strong>Start Date:</strong> {new Date(selectedRequest.startDate).toLocaleDateString()}
                                </Typography>
                                <Typography variant="body2" gutterBottom>
                                    <strong>End Date:</strong> {new Date(selectedRequest.endDate).toLocaleDateString()}
                                </Typography>
                                <Typography variant="body2" gutterBottom>
                                    <strong>Applied On:</strong> {new Date(selectedRequest.createdAt).toLocaleDateString()}
                                </Typography>
                            </Grid>
                            {selectedRequest.description && (
                                <Grid item xs={12}>
                                    <Typography variant="h6" gutterBottom>
                                        Reason for Leave
                                    </Typography>
                                    <Paper sx={{ p: 2, bgcolor: "#f5f5f5" }}>
                                        <Typography variant="body2">
                                            {selectedRequest.description}
                                        </Typography>
                                    </Paper>
                                </Grid>
                            )}
                            <Grid item xs={12}>
                                <Typography variant="h6" gutterBottom>
                                    Status Information
                                </Typography>
                                <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                                    <Chip
                                        label={selectedRequest.status || "PENDING"}
                                        color={getStatusColor(selectedRequest.status)}
                                        size="small"
                                    />
                                    <Chip
                                        label={selectedRequest.workflowStage?.replace(/_/g, " ") || "PENDING"}
                                        color={getWorkflowStageColor(selectedRequest.workflowStage)}
                                        size="small"
                                    />
                                </Box>
                            </Grid>
                        </Grid>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setViewDialogOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default LeaveRequestsPage;





