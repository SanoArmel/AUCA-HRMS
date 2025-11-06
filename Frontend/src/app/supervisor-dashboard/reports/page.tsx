"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
    Box,
    Typography,
    Paper,
    Grid,
    Card,
    CardContent,
    Button,
    CircularProgress,
    Alert,
    Stack,
    Chip,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    InputAdornment,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Tooltip,
} from "@mui/material";
import {
    Business as BusinessIcon,
    TrendingUp as TrendingUpIcon,
    Assessment as AssessmentIcon,
    Download as DownloadIcon,
    CalendarMonth as CalendarIcon,
    People as PeopleIcon,
    Schedule as ScheduleIcon,
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
    Warning as WarningIcon,
    BarChart as BarChartIcon,
    PieChart as PieChartIcon,
    TableChart as TableChartIcon,
    FilterList as FilterListIcon,
    Search as SearchIcon,
} from "@mui/icons-material";
import apiService from "@/lib/apiService";
import { useToast } from "@/hooks/use-toast";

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

interface ReportData {
    totalMembers: number;
    activeMembers: number;
    totalLeaveRequests: number;
    approvedRequests: number;
    pendingRequests: number;
    rejectedRequests: number;
    averageLeaveDays: number;
    leaveTypeDistribution: {
        type: string;
        count: number;
        percentage: number;
    }[];
    monthlyTrends: {
        month: string;
        requests: number;
        approvals: number;
        rejections: number;
    }[];
    topRequesters: {
        name: string;
        requests: number;
        approved: number;
        rejected: number;
    }[];
}

const ReportsPage = () => {
    const { toast } = useToast();
    const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
    const [reportData, setReportData] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedPeriod, setSelectedPeriod] = useState<string>("current_year");
    const [selectedReportType, setSelectedReportType] = useState<string>("overview");
    const [downloadDialogOpen, setDownloadDialogOpen] = useState(false);
    const [downloading, setDownloading] = useState(false);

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

    const fetchReportData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            // Mock data for demonstration
            const mockReportData: ReportData = {
                totalMembers: 15,
                activeMembers: 13,
                totalLeaveRequests: 45,
                approvedRequests: 32,
                pendingRequests: 8,
                rejectedRequests: 5,
                averageLeaveDays: 7.2,
                leaveTypeDistribution: [
                    { type: "ANNUAL", count: 20, percentage: 44.4 },
                    { type: "SICK_LEAVE", count: 12, percentage: 26.7 },
                    { type: "PERSONAL_LEAVE", count: 8, percentage: 17.8 },
                    { type: "EMERGENCY_LEAVE", count: 3, percentage: 6.7 },
                    { type: "STUDY_LEAVE", count: 2, percentage: 4.4 },
                ],
                monthlyTrends: [
                    { month: "Jan", requests: 8, approvals: 6, rejections: 1 },
                    { month: "Feb", requests: 12, approvals: 10, rejections: 1 },
                    { month: "Mar", requests: 15, approvals: 12, rejections: 2 },
                    { month: "Apr", requests: 10, approvals: 4, rejections: 1 },
                ],
                topRequesters: [
                    { name: "John Doe", requests: 8, approved: 6, rejected: 1 },
                    { name: "Jane Smith", requests: 6, approved: 5, rejected: 0 },
                    { name: "Mike Johnson", requests: 5, approved: 4, rejected: 1 },
                    { name: "Sarah Wilson", requests: 4, approved: 3, rejected: 0 },
                ],
            };

            setReportData(mockReportData);
        } catch (err: any) {
            console.error("Error fetching report data:", err);
            setError("Failed to load report data. Please try again.");
            toast({
                title: "Error",
                description: "Failed to load report data",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchCurrentUser();
        fetchReportData();
    }, [fetchCurrentUser, fetchReportData]);

    const handleDownloadReport = async (format: string) => {
        setDownloading(true);
        try {
            // This would call the actual API to generate and download the report
            await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API call

            toast({
                title: "Success",
                description: `${format.toUpperCase()} report downloaded successfully!`,
            });
            setDownloadDialogOpen(false);
        } catch (err: any) {
            console.error("Error downloading report:", err);
            toast({
                title: "Error",
                description: "Failed to download report",
                variant: "destructive",
            });
        } finally {
            setDownloading(false);
        }
    };

    const getApprovalRate = () => {
        if (!reportData) return 0;
        return Math.round((reportData.approvedRequests / reportData.totalLeaveRequests) * 100);
    };

    const getRejectionRate = () => {
        if (!reportData) return 0;
        return Math.round((reportData.rejectedRequests / reportData.totalLeaveRequests) * 100);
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
                <Typography sx={{ ml: 2 }}>Loading reports...</Typography>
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
                Department Reports & Analytics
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
                        Comprehensive analytics and reports for {currentUser.department.name} department
                    </Typography>
                </Box>
            )}

            {/* Report Controls */}
            <Paper sx={{ p: 3, mb: 4 }}>
                <Typography variant="h6" sx={{ mb: 2, color: "#09498a" }}>
                    Report Configuration
                </Typography>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Time Period</InputLabel>
                            <Select
                                value={selectedPeriod}
                                label="Time Period"
                                onChange={(e) => setSelectedPeriod(e.target.value)}
                            >
                                <MenuItem value="current_month">Current Month</MenuItem>
                                <MenuItem value="current_quarter">Current Quarter</MenuItem>
                                <MenuItem value="current_year">Current Year</MenuItem>
                                <MenuItem value="last_year">Last Year</MenuItem>
                                <MenuItem value="custom">Custom Range</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <FormControl fullWidth>
                            <InputLabel>Report Type</InputLabel>
                            <Select
                                value={selectedReportType}
                                label="Report Type"
                                onChange={(e) => setSelectedReportType(e.target.value)}
                            >
                                <MenuItem value="overview">Overview</MenuItem>
                                <MenuItem value="leave_analytics">Leave Analytics</MenuItem>
                                <MenuItem value="member_performance">Member Performance</MenuItem>
                                <MenuItem value="trends">Trends Analysis</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Button
                            variant="contained"
                            startIcon={<DownloadIcon />}
                            onClick={() => setDownloadDialogOpen(true)}
                            sx={{ bgcolor: "#09498a", height: 56 }}
                            fullWidth
                        >
                            Generate Report
                        </Button>
                    </Grid>
                </Grid>
            </Paper>

            {reportData && (
                <>
                    {/* Key Metrics */}
                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        <Grid item xs={12} md={3}>
                            <Card>
                                <CardContent>
                                    <Box sx={{ display: "flex", alignItems: "center" }}>
                                        <PeopleIcon sx={{ fontSize: 40, color: "#09498a", mr: 2 }} />
                                        <Box>
                                            <Typography variant="h4" sx={{ fontWeight: "bold", color: "#09498a" }}>
                                                {reportData.totalMembers}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Total Members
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
                                        <TrendingUpIcon sx={{ fontSize: 40, color: "#4caf50", mr: 2 }} />
                                        <Box>
                                            <Typography variant="h4" sx={{ fontWeight: "bold", color: "#4caf50" }}>
                                                {getApprovalRate()}%
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Approval Rate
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
                                        <ScheduleIcon sx={{ fontSize: 40, color: "#ff9800", mr: 2 }} />
                                        <Box>
                                            <Typography variant="h4" sx={{ fontWeight: "bold", color: "#ff9800" }}>
                                                {reportData.averageLeaveDays}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Avg. Leave Days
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
                                        <AssessmentIcon sx={{ fontSize: 40, color: "#f44336", mr: 2 }} />
                                        <Box>
                                            <Typography variant="h4" sx={{ fontWeight: "bold", color: "#f44336" }}>
                                                {getRejectionRate()}%
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Rejection Rate
                                            </Typography>
                                        </Box>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>

                    {/* Leave Request Statistics */}
                    <Grid container spacing={3} sx={{ mb: 4 }}>
                        <Grid item xs={12} md={6}>
                            <Card>
                                <CardContent>
                                    <Typography variant="h6" sx={{ mb: 2, color: "#09498a" }}>
                                        Leave Request Status
                                    </Typography>
                                    <Stack spacing={2}>
                                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                            <Box sx={{ display: "flex", alignItems: "center" }}>
                                                <CheckCircleIcon sx={{ color: "#4caf50", mr: 1 }} />
                                                <Typography>Approved</Typography>
                                            </Box>
                                            <Chip label={reportData.approvedRequests} color="success" size="small" />
                                        </Box>
                                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                            <Box sx={{ display: "flex", alignItems: "center" }}>
                                                <WarningIcon sx={{ color: "#ff9800", mr: 1 }} />
                                                <Typography>Pending</Typography>
                                            </Box>
                                            <Chip label={reportData.pendingRequests} color="warning" size="small" />
                                        </Box>
                                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                            <Box sx={{ display: "flex", alignItems: "center" }}>
                                                <CancelIcon sx={{ color: "#f44336", mr: 1 }} />
                                                <Typography>Rejected</Typography>
                                            </Box>
                                            <Chip label={reportData.rejectedRequests} color="error" size="small" />
                                        </Box>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <Card>
                                <CardContent>
                                    <Typography variant="h6" sx={{ mb: 2, color: "#09498a" }}>
                                        Leave Type Distribution
                                    </Typography>
                                    <Stack spacing={1}>
                                        {reportData.leaveTypeDistribution.map((item, index) => (
                                            <Box key={index} sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                <Typography variant="body2">
                                                    {item.type.replace("_", " ")}
                                                </Typography>
                                                <Box sx={{ display: "flex", alignItems: "center" }}>
                                                    <Typography variant="body2" sx={{ mr: 1 }}>
                                                        {item.count}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        ({item.percentage}%)
                                                    </Typography>
                                                </Box>
                                            </Box>
                                        ))}
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>

                    {/* Monthly Trends */}
                    <Card sx={{ mb: 4 }}>
                        <CardContent>
                            <Typography variant="h6" sx={{ mb: 2, color: "#09498a" }}>
                                Monthly Trends
                            </Typography>
                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Month</TableCell>
                                            <TableCell align="center">Total Requests</TableCell>
                                            <TableCell align="center">Approved</TableCell>
                                            <TableCell align="center">Rejected</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {reportData.monthlyTrends.map((trend, index) => (
                                            <TableRow key={index}>
                                                <TableCell>{trend.month}</TableCell>
                                                <TableCell align="center">{trend.requests}</TableCell>
                                                <TableCell align="center">
                                                    <Chip label={trend.approvals} color="success" size="small" />
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Chip label={trend.rejections} color="error" size="small" />
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </CardContent>
                    </Card>

                    {/* Top Requesters */}
                    <Card>
                        <CardContent>
                            <Typography variant="h6" sx={{ mb: 2, color: "#09498a" }}>
                                Top Leave Requesters
                            </Typography>
                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Member Name</TableCell>
                                            <TableCell align="center">Total Requests</TableCell>
                                            <TableCell align="center">Approved</TableCell>
                                            <TableCell align="center">Rejected</TableCell>
                                            <TableCell align="center">Success Rate</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {reportData.topRequesters.map((requester, index) => {
                                            const successRate = Math.round((requester.approved / requester.requests) * 100);
                                            return (
                                                <TableRow key={index}>
                                                    <TableCell>{requester.name}</TableCell>
                                                    <TableCell align="center">{requester.requests}</TableCell>
                                                    <TableCell align="center">
                                                        <Chip label={requester.approved} color="success" size="small" />
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Chip label={requester.rejected} color="error" size="small" />
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Chip
                                                            label={`${successRate}%`}
                                                            color={successRate >= 80 ? "success" : successRate >= 60 ? "warning" : "error"}
                                                            size="small"
                                                        />
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </CardContent>
                    </Card>
                </>
            )}

            {/* Download Report Dialog */}
            <Dialog open={downloadDialogOpen} onClose={() => setDownloadDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ bgcolor: "#09498a", color: "white" }}>
                    Download Report
                </DialogTitle>
                <DialogContent sx={{ mt: 2 }}>
                    <Typography variant="body1" gutterBottom>
                        Select the format for your report:
                    </Typography>
                    <Stack spacing={2} sx={{ mt: 2 }}>
                        <Button
                            variant="outlined"
                            startIcon={<TableChartIcon />}
                            onClick={() => handleDownloadReport("excel")}
                            disabled={downloading}
                            fullWidth
                        >
                            {downloading ? "Generating..." : "Download Excel Report"}
                        </Button>
                        <Button
                            variant="outlined"
                            startIcon={<BarChartIcon />}
                            onClick={() => handleDownloadReport("pdf")}
                            disabled={downloading}
                            fullWidth
                        >
                            {downloading ? "Generating..." : "Download PDF Report"}
                        </Button>
                        <Button
                            variant="outlined"
                            startIcon={<PieChartIcon />}
                            onClick={() => handleDownloadReport("csv")}
                            disabled={downloading}
                            fullWidth
                        >
                            {downloading ? "Generating..." : "Download CSV Report"}
                        </Button>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDownloadDialogOpen(false)} disabled={downloading}>
                        Cancel
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ReportsPage;





