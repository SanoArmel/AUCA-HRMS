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
    TextField,
    InputAdornment,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from "@mui/material";
import {
    Search as SearchIcon,
    FilterList as FilterListIcon,
    Business as BusinessIcon,
    People as PeopleIcon,
    Person as PersonIcon,
    Email as EmailIcon,
    Phone as PhoneIcon,
    Work as WorkIcon,
    Visibility as VisibilityIcon,
    TrendingUp as TrendingUpIcon,
    Schedule as ScheduleIcon,
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
} from "@mui/icons-material";
import apiService from "@/lib/apiService";
import { useToast } from "@/hooks/use-toast";

interface DepartmentMember {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    role: string;
    jobTitle?: string;
    hireDate?: string;
    status: string;
    leaveBalance?: {
        totalAllowance: number;
        usedDays: number;
        remainingDays: number;
    };
    leaveStats?: {
        totalRequests: number;
        approvedRequests: number;
        pendingRequests: number;
        rejectedRequests: number;
    };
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

const MembersPage = () => {
    const { toast } = useToast();
    const [members, setMembers] = useState<DepartmentMember[]>([]);
    const [filteredMembers, setFilteredMembers] = useState<DepartmentMember[]>([]);
    const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedMember, setSelectedMember] = useState<DepartmentMember | null>(null);
    const [viewDialogOpen, setViewDialogOpen] = useState(false);

    // Filter states
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [roleFilter, setRoleFilter] = useState<string>("all");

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

    const fetchDepartmentMembers = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            // This would need a backend API endpoint to get department members
            // For now, we'll simulate the data
            const mockMembers: DepartmentMember[] = [
                {
                    id: 1,
                    firstName: "John",
                    lastName: "Doe",
                    email: "john.doe@example.com",
                    phone: "+1234567890",
                    role: "LECTURER",
                    jobTitle: "Senior Lecturer",
                    hireDate: "2023-01-15",
                    status: "ACTIVE",
                    leaveBalance: {
                        totalAllowance: 30,
                        usedDays: 12,
                        remainingDays: 18,
                    },
                    leaveStats: {
                        totalRequests: 8,
                        approvedRequests: 6,
                        pendingRequests: 1,
                        rejectedRequests: 1,
                    },
                },
                {
                    id: 2,
                    firstName: "Jane",
                    lastName: "Smith",
                    email: "jane.smith@example.com",
                    phone: "+1234567891",
                    role: "LECTURER",
                    jobTitle: "Assistant Professor",
                    hireDate: "2023-03-20",
                    status: "ACTIVE",
                    leaveBalance: {
                        totalAllowance: 30,
                        usedDays: 8,
                        remainingDays: 22,
                    },
                    leaveStats: {
                        totalRequests: 5,
                        approvedRequests: 4,
                        pendingRequests: 1,
                        rejectedRequests: 0,
                    },
                },
                {
                    id: 3,
                    firstName: "Mike",
                    lastName: "Johnson",
                    email: "mike.johnson@example.com",
                    phone: "+1234567892",
                    role: "LECTURER",
                    jobTitle: "Lecturer",
                    hireDate: "2023-06-10",
                    status: "ACTIVE",
                    leaveBalance: {
                        totalAllowance: 30,
                        usedDays: 15,
                        remainingDays: 15,
                    },
                    leaveStats: {
                        totalRequests: 10,
                        approvedRequests: 8,
                        pendingRequests: 0,
                        rejectedRequests: 2,
                    },
                },
            ];

            setMembers(mockMembers);
            setFilteredMembers(mockMembers);
        } catch (err: any) {
            console.error("Error fetching department members:", err);
            setError("Failed to load department members. Please try again.");
            setMembers([]);
            setFilteredMembers([]);
            toast({
                title: "Error",
                description: "Failed to load department members",
                variant: "destructive",
            });
        } finally {
            setLoading(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchCurrentUser();
        fetchDepartmentMembers();
    }, [fetchCurrentUser, fetchDepartmentMembers]);

    // Filter members based on search and filters
    useEffect(() => {
        let filtered = members;

        // Apply search filter
        if (searchTerm) {
            filtered = filtered.filter(
                (member) =>
                    member.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    member.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    member.jobTitle?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Apply status filter
        if (statusFilter !== "all") {
            filtered = filtered.filter((member) => member.status === statusFilter);
        }

        // Apply role filter
        if (roleFilter !== "all") {
            filtered = filtered.filter((member) => member.role === roleFilter);
        }

        setFilteredMembers(filtered);
    }, [members, searchTerm, statusFilter, roleFilter]);

    const handleViewMember = (member: DepartmentMember) => {
        setSelectedMember(member);
        setViewDialogOpen(true);
    };

    const getStatusColor = (status: string) => {
        switch (status?.toUpperCase()) {
            case "ACTIVE":
                return "success";
            case "INACTIVE":
                return "error";
            case "ON_LEAVE":
                return "warning";
            default:
                return "default";
        }
    };

    const getRoleColor = (role: string) => {
        switch (role?.toUpperCase()) {
            case "SUPERVISOR":
                return "primary";
            case "LECTURER":
                return "secondary";
            case "ASSISTANT":
                return "info";
            default:
                return "default";
        }
    };

    const stats = {
        total: members.length,
        active: members.filter((member) => member.status === "ACTIVE").length,
        onLeave: members.filter((member) => member.status === "ON_LEAVE").length,
        inactive: members.filter((member) => member.status === "INACTIVE").length,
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
                <Typography sx={{ ml: 2 }}>Loading department members...</Typography>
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
                Department Members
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
                        Managing {members.length} team members in {currentUser.department.name} department
                    </Typography>
                </Box>
            )}

            {/* Statistics Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={3}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: "flex", alignItems: "center" }}>
                                <PeopleIcon sx={{ fontSize: 40, color: "#09498a", mr: 2 }} />
                                <Box>
                                    <Typography variant="h4" sx={{ fontWeight: "bold", color: "#09498a" }}>
                                        {stats.total}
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
                                <CheckCircleIcon sx={{ fontSize: 40, color: "#4caf50", mr: 2 }} />
                                <Box>
                                    <Typography variant="h4" sx={{ fontWeight: "bold", color: "#4caf50" }}>
                                        {stats.active}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Active Members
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
                                        {stats.onLeave}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        On Leave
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
                                        {stats.inactive}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Inactive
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
                            placeholder="Search by name, email, or job title..."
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
                                <MenuItem value="ACTIVE">Active</MenuItem>
                                <MenuItem value="INACTIVE">Inactive</MenuItem>
                                <MenuItem value="ON_LEAVE">On Leave</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <FormControl fullWidth>
                            <InputLabel>Role</InputLabel>
                            <Select
                                value={roleFilter}
                                label="Role"
                                onChange={(e) => setRoleFilter(e.target.value)}
                            >
                                <MenuItem value="all">All Roles</MenuItem>
                                <MenuItem value="SUPERVISOR">Supervisor</MenuItem>
                                <MenuItem value="LECTURER">Lecturer</MenuItem>
                                <MenuItem value="ASSISTANT">Assistant</MenuItem>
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
                                setRoleFilter("all");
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
                                Member
                            </TableCell>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Contact
                            </TableCell>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Role & Status
                            </TableCell>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Leave Balance
                            </TableCell>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Leave Statistics
                            </TableCell>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Actions
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredMembers.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} sx={{ textAlign: "center", py: 4 }}>
                                    <Typography variant="body1" color="text.secondary">
                                        {searchTerm || statusFilter !== "all" || roleFilter !== "all"
                                            ? "No members match your filters."
                                            : "No department members found."}
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredMembers.map((member) => (
                                <TableRow key={member.id} hover>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                                            <Avatar sx={{ mr: 2, bgcolor: "#09498a" }}>
                                                {member.firstName?.charAt(0)?.toUpperCase()}
                                            </Avatar>
                                            <Box>
                                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                    {member.firstName} {member.lastName}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {member.jobTitle}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        <Box>
                                            <Typography variant="body2" sx={{ display: "flex", alignItems: "center", justifyContent: "center", mb: 0.5 }}>
                                                <EmailIcon sx={{ fontSize: 16, mr: 0.5 }} />
                                                {member.email}
                                            </Typography>
                                            {member.phone && (
                                                <Typography variant="caption" color="text.secondary" sx={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                                                    <PhoneIcon sx={{ fontSize: 14, mr: 0.5 }} />
                                                    {member.phone}
                                                </Typography>
                                            )}
                                        </Box>
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        <Stack spacing={1} alignItems="center">
                                            <Chip
                                                label={member.role?.replace("_", " ")}
                                                color={getRoleColor(member.role)}
                                                size="small"
                                            />
                                            <Chip
                                                label={member.status?.replace("_", " ")}
                                                color={getStatusColor(member.status)}
                                                size="small"
                                                variant="outlined"
                                            />
                                        </Stack>
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        {member.leaveBalance ? (
                                            <Box>
                                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                    {member.leaveBalance.remainingDays} / {member.leaveBalance.totalAllowance}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    days remaining
                                                </Typography>
                                            </Box>
                                        ) : (
                                            <Typography variant="body2" color="text.secondary">
                                                N/A
                                            </Typography>
                                        )}
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        {member.leaveStats ? (
                                            <Box>
                                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                    {member.leaveStats.totalRequests} requests
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {member.leaveStats.approvedRequests} approved, {member.leaveStats.pendingRequests} pending
                                                </Typography>
                                            </Box>
                                        ) : (
                                            <Typography variant="body2" color="text.secondary">
                                                N/A
                                            </Typography>
                                        )}
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        <Tooltip title="View Details">
                                            <IconButton
                                                color="info"
                                                size="small"
                                                onClick={() => handleViewMember(member)}
                                            >
                                                <VisibilityIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* View Member Dialog */}
            <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle sx={{ bgcolor: "#09498a", color: "white" }}>
                    Member Details
                </DialogTitle>
                <DialogContent sx={{ mt: 2 }}>
                    {selectedMember && (
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={4}>
                                <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                                    <Avatar sx={{ width: 100, height: 100, mb: 2, bgcolor: "#09498a", fontSize: "2rem" }}>
                                        {selectedMember.firstName?.charAt(0)?.toUpperCase()}
                                    </Avatar>
                                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                        {selectedMember.firstName} {selectedMember.lastName}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {selectedMember.jobTitle}
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={8}>
                                <Typography variant="h6" gutterBottom>
                                    Contact Information
                                </Typography>
                                <Box sx={{ mb: 2 }}>
                                    <Typography variant="body2" gutterBottom>
                                        <strong>Email:</strong> {selectedMember.email}
                                    </Typography>
                                    {selectedMember.phone && (
                                        <Typography variant="body2" gutterBottom>
                                            <strong>Phone:</strong> {selectedMember.phone}
                                        </Typography>
                                    )}
                                    <Typography variant="body2" gutterBottom>
                                        <strong>Role:</strong> {selectedMember.role?.replace("_", " ")}
                                    </Typography>
                                    <Typography variant="body2" gutterBottom>
                                        <strong>Status:</strong> {selectedMember.status?.replace("_", " ")}
                                    </Typography>
                                    {selectedMember.hireDate && (
                                        <Typography variant="body2" gutterBottom>
                                            <strong>Hire Date:</strong> {new Date(selectedMember.hireDate).toLocaleDateString()}
                                        </Typography>
                                    )}
                                </Box>

                                {selectedMember.leaveBalance && (
                                    <>
                                        <Typography variant="h6" gutterBottom>
                                            Leave Balance
                                        </Typography>
                                        <Box sx={{ mb: 2 }}>
                                            <Typography variant="body2" gutterBottom>
                                                <strong>Total Allowance:</strong> {selectedMember.leaveBalance.totalAllowance} days
                                            </Typography>
                                            <Typography variant="body2" gutterBottom>
                                                <strong>Used Days:</strong> {selectedMember.leaveBalance.usedDays} days
                                            </Typography>
                                            <Typography variant="body2" gutterBottom>
                                                <strong>Remaining Days:</strong> {selectedMember.leaveBalance.remainingDays} days
                                            </Typography>
                                        </Box>
                                    </>
                                )}

                                {selectedMember.leaveStats && (
                                    <>
                                        <Typography variant="h6" gutterBottom>
                                            Leave Statistics
                                        </Typography>
                                        <Box>
                                            <Typography variant="body2" gutterBottom>
                                                <strong>Total Requests:</strong> {selectedMember.leaveStats.totalRequests}
                                            </Typography>
                                            <Typography variant="body2" gutterBottom>
                                                <strong>Approved:</strong> {selectedMember.leaveStats.approvedRequests}
                                            </Typography>
                                            <Typography variant="body2" gutterBottom>
                                                <strong>Pending:</strong> {selectedMember.leaveStats.pendingRequests}
                                            </Typography>
                                            <Typography variant="body2" gutterBottom>
                                                <strong>Rejected:</strong> {selectedMember.leaveStats.rejectedRequests}
                                            </Typography>
                                        </Box>
                                    </>
                                )}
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

export default MembersPage;





