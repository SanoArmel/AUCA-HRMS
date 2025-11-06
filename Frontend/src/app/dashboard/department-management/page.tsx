"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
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
    Snackbar,
    Autocomplete,
    Chip,
    Card,
    CardContent,
    Grid,
} from "@mui/material";
import {
    Delete as DeleteIcon,
    Edit as EditIcon,
    Add as AddIcon,
    Person as PersonIcon,
    Business as BusinessIcon,
    People as PeopleIcon,
} from "@mui/icons-material";
import apiService from "@/lib/apiService";

interface Department {
    id: number;
    name: string;
    description: string;
    headOfDepartment?: {
        id: number;
        fullNames: string;
        email: string;
    };
    active: boolean;
    createdAt: string;
    updatedAt: string;
    employees?: any[];
}

interface Supervisor {
    id: number;
    fullNames: string;
    email: string;
    role: string;
}

interface SnackbarState {
    open: boolean;
    message: string;
    severity: "success" | "error" | "warning" | "info";
}

const DepartmentManagementPage = () => {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentDepartment, setCurrentDepartment] = useState<Department | null>(null);
    const [departmentName, setDepartmentName] = useState("");
    const [departmentDescription, setDepartmentDescription] = useState("");
    const [selectedSupervisor, setSelectedSupervisor] = useState<Supervisor | null>(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [departmentToDelete, setDepartmentToDelete] = useState<Department | null>(null);
    const [snackbar, setSnackbar] = useState<SnackbarState>({
        open: false,
        message: "",
        severity: "success",
    });

    const showSnackbar = useCallback((message: string, severity: SnackbarState["severity"]) => {
        setSnackbar({ open: true, message, severity });
    }, []);

    const handleSnackbarClose = useCallback(() => {
        setSnackbar((prev) => ({ ...prev, open: false }));
    }, []);

    const fetchDepartments = useCallback(async () => {
        try {
            setLoading(true);
            const response = await apiService.getAllDepartments();
            console.log("Department management - fetched departments:", response); // Debug log

            // Handle ApiResponse format: { success: true, data: [...], message: "..." }
            if (response && response.success && response.data) {
                setDepartments(Array.isArray(response.data) ? response.data : []);
            } else {
                // Fallback for direct array response
                setDepartments(Array.isArray(response) ? response : []);
            }
            setError(null);
        } catch (err: any) {
            console.error("Error fetching departments:", err);
            setError("Failed to load departments. Please try again.");
            setDepartments([]);
            showSnackbar("Failed to load departments", "error");
        } finally {
            setLoading(false);
        }
    }, [showSnackbar]);

    const fetchSupervisors = useCallback(async () => {
        try {
            const data = await apiService.getPotentialSupervisors();
            setSupervisors(Array.isArray(data) ? data : []);
        } catch (err: any) {
            console.error("Error fetching potential supervisors:", err);
            showSnackbar("Failed to load potential supervisors.", "error");
        }
    }, [showSnackbar]);

    useEffect(() => {
        fetchDepartments();
        fetchSupervisors();
    }, [fetchDepartments, fetchSupervisors]);

    const handleAddDepartment = () => {
        setEditMode(false);
        setCurrentDepartment(null);
        setDepartmentName("");
        setDepartmentDescription("");
        setSelectedSupervisor(null);
        setDialogOpen(true);
    };

    const handleEditDepartment = (department: Department) => {
        setEditMode(true);
        setCurrentDepartment(department);
        setDepartmentName(department.name);
        setDepartmentDescription(department.description || "");
        // Find the supervisor in our supervisors list to match the type
        const supervisor = supervisors.find(s => s.id === department.headOfDepartment?.id);
        setSelectedSupervisor(supervisor || null);
        setDialogOpen(true);
    };

    const handleDeleteDepartment = (department: Department) => {
        setDepartmentToDelete(department);
        setDeleteDialogOpen(true);
    };

    const confirmDeleteDepartment = async () => {
        if (!departmentToDelete) return;
        setActionLoading(true);
        try {
            await apiService.deleteDepartment(departmentToDelete.id);
            setDepartments((prev) => prev.filter((dep) => dep.id !== departmentToDelete.id));
            showSnackbar("Department deleted successfully!", "success");
            setDeleteDialogOpen(false);
            setDepartmentToDelete(null);
        } catch (err: any) {
            console.error("Error deleting department:", err);
            showSnackbar(err?.response?.data?.message || "Failed to delete department.", "error");
        } finally {
            setActionLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!departmentName.trim()) {
            showSnackbar("Department name cannot be empty.", "warning");
            return;
        }

        setActionLoading(true);
        try {
            console.log("Submitting department:", {
                name: departmentName.trim(),
                description: departmentDescription.trim(),
                supervisorId: selectedSupervisor?.id || null,
                editMode,
                currentDepartment
            });

            if (editMode && currentDepartment) {
                const updatedDepartment = await apiService.updateDepartment(
                    currentDepartment.id,
                    departmentName.trim(),
                    departmentDescription.trim(),
                    selectedSupervisor?.id || null
                );
                setDepartments(prev => prev.map(dep =>
                    dep.id === currentDepartment.id ? updatedDepartment : dep
                ));
                showSnackbar("Department updated successfully!", "success");
            } else {
                const newDepartment = await apiService.createDepartment(
                    departmentName.trim(),
                    departmentDescription.trim(),
                    selectedSupervisor?.id || null
                );
                setDepartments(prev => [...prev, newDepartment]);
                showSnackbar("Department created successfully!", "success");
            }
            setDialogOpen(false);
            resetForm();
        } catch (err: any) {
            console.error("Error saving department:", err);
            showSnackbar(err?.response?.data?.message || "Failed to save department.", "error");
        } finally {
            setActionLoading(false);
        }
    };

    const resetForm = () => {
        setDepartmentName("");
        setDepartmentDescription("");
        setSelectedSupervisor(null);
        setCurrentDepartment(null);
        setEditMode(false);
    };

    const sortedDepartments = useMemo(() => {
        return [...departments].sort((a, b) => a.name.localeCompare(b.name));
    }, [departments]);

    const departmentStats = useMemo(() => {
        return {
            total: departments.length,
            withSupervisors: departments.filter(d => d.headOfDepartment).length,
            active: departments.filter(d => d.active).length,
        };
    }, [departments]);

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
                <Typography sx={{ ml: 2 }}>Loading departments...</Typography>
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
                    mb: 4,
                    textAlign: "center",
                }}
            >
                Department Management
            </Typography>

            {/* Statistics Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: "flex", alignItems: "center" }}>
                                <BusinessIcon sx={{ fontSize: 40, color: "#09498a", mr: 2 }} />
                                <Box>
                                    <Typography variant="h4" sx={{ fontWeight: "bold", color: "#09498a" }}>
                                        {departmentStats.total}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Total Departments
                                    </Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: "flex", alignItems: "center" }}>
                                <PersonIcon sx={{ fontSize: 40, color: "#4caf50", mr: 2 }} />
                                <Box>
                                    <Typography variant="h4" sx={{ fontWeight: "bold", color: "#4caf50" }}>
                                        {departmentStats.withSupervisors}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        With Department Heads
                                    </Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Box sx={{ display: "flex", alignItems: "center" }}>
                                <PeopleIcon sx={{ fontSize: 40, color: "#ff9800", mr: 2 }} />
                                <Box>
                                    <Typography variant="h4" sx={{ fontWeight: "bold", color: "#ff9800" }}>
                                        {departmentStats.active}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Active Departments
                                    </Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAddDepartment}
                sx={{
                    bgcolor: "#09498a",
                    mb: 3,
                    borderRadius: "12px",
                    textTransform: "none",
                    fontSize: "18px",
                    "&:hover": {
                        bgcolor: "#07356b",
                    },
                }}
            >
                Add New Department
            </Button>

            <TableContainer component={Paper} sx={{ boxShadow: 2, borderRadius: 2 }}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ bgcolor: "#515252c9" }}>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                ID
                            </TableCell>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Department Name
                            </TableCell>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Description
                            </TableCell>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Head of Department
                            </TableCell>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Status
                            </TableCell>
                            <TableCell sx={{ color: "white", fontFamily: "Outfit-Medium", fontSize: "18px", textAlign: "center" }}>
                                Actions
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {sortedDepartments.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} sx={{ textAlign: "center", py: 4 }}>
                                    <Typography variant="body1" color="text.secondary">
                                        No departments found. Click "Add New Department" to create one.
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            sortedDepartments.map((department) => (
                                <TableRow key={department.id} hover>
                                    <TableCell sx={{ fontFamily: "Outfit-Light", fontSize: "16px", textAlign: "center" }}>
                                        {department.id}
                                    </TableCell>
                                    <TableCell sx={{ fontFamily: "Outfit-Light", fontSize: "16px", textAlign: "center", fontWeight: 500 }}>
                                        {department.name}
                                    </TableCell>
                                    <TableCell sx={{ fontFamily: "Outfit-Light", fontSize: "16px", textAlign: "center", maxWidth: 200 }}>
                                        {department.description || "N/A"}
                                    </TableCell>
                                    <TableCell sx={{ fontFamily: "Outfit-Light", fontSize: "16px", textAlign: "center" }}>
                                        {department.headOfDepartment ? (
                                            <Box>
                                                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                    {department.headOfDepartment.fullNames}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {department.headOfDepartment.email}
                                                </Typography>
                                            </Box>
                                        ) : (
                                            <Chip label="No Department Head" size="small" color="warning" />
                                        )}
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        <Chip
                                            label={department.active ? "Active" : "Inactive"}
                                            color={department.active ? "success" : "error"}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell sx={{ textAlign: "center" }}>
                                        <Stack direction="row" spacing={1} justifyContent="center">
                                            <IconButton color="primary" size="small" onClick={() => handleEditDepartment(department)}>
                                                <EditIcon fontSize="small" />
                                            </IconButton>
                                            <IconButton color="error" size="small" onClick={() => handleDeleteDepartment(department)}>
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Add/Edit Department Dialog */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle sx={{ bgcolor: "#09498a", color: "white" }}>
                    {editMode ? "Edit Department" : "Add New Department"}
                </DialogTitle>
                <DialogContent sx={{ mt: 2 }}>
                    <TextField
                        autoFocus
                        margin="dense"
                        label="Department Name *"
                        type="text"
                        fullWidth
                        variant="outlined"
                        value={departmentName}
                        onChange={(e) => setDepartmentName(e.target.value)}
                        sx={{ mb: 2 }}
                        error={!departmentName.trim()}
                        helperText={!departmentName.trim() ? "Department name is required" : ""}
                    />
                    <TextField
                        margin="dense"
                        label="Description (Optional)"
                        type="text"
                        fullWidth
                        multiline
                        rows={3}
                        variant="outlined"
                        value={departmentDescription}
                        onChange={(e) => setDepartmentDescription(e.target.value)}
                        sx={{ mb: 2 }}
                        placeholder="Enter department description..."
                    />
                    <Autocomplete
                        options={supervisors}
                        getOptionLabel={(option) => `${option.fullNames} (${option.email})`}
                        value={selectedSupervisor}
                        onChange={(event, newValue) => setSelectedSupervisor(newValue)}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                margin="dense"
                                label="Head of Department (Supervisor/HR)"
                                variant="outlined"
                                fullWidth
                                placeholder="Select a supervisor or HR user..."
                                InputProps={{
                                    ...params.InputProps,
                                    startAdornment: selectedSupervisor ? (
                                        <PersonIcon sx={{ color: "text.secondary", mr: 1 }} />
                                    ) : null,
                                }}
                            />
                        )}
                        isOptionEqualToValue={(option, value) => option.id === value.id}
                        renderOption={(props, option) => (
                            <li {...props}>
                                <Box>
                                    <Typography variant="body1">{option.fullNames}</Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {option.email} • {option.role}
                                    </Typography>
                                </Box>
                            </li>
                        )}
                    />
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setDialogOpen(false)} disabled={actionLoading}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        variant="contained"
                        disabled={actionLoading || !departmentName.trim()}
                        sx={{ bgcolor: "#09498a" }}
                    >
                        {actionLoading ? (
                            <CircularProgress size={20} sx={{ mr: 1 }} />
                        ) : null}
                        {editMode ? "Save Changes" : "Add Department"}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ color: "#d32f2f" }}>Delete Department</DialogTitle>
                <DialogContent>
                    <Alert severity="warning" sx={{ mb: 2 }}>
                        <Typography variant="body1">
                            Are you sure you want to delete the department "<strong>{departmentToDelete?.name}</strong>"?
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 1 }}>
                            This action cannot be undone and will affect any employees currently assigned to this department.
                        </Typography>
                    </Alert>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialogOpen(false)} disabled={actionLoading}>
                        Cancel
                    </Button>
                    <Button
                        onClick={confirmDeleteDepartment}
                        variant="contained"
                        color="error"
                        disabled={actionLoading}
                    >
                        {actionLoading ? <CircularProgress size={20} sx={{ mr: 1 }} /> : null}
                        Delete Department
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={handleSnackbarClose}
                anchorOrigin={{ vertical: "top", horizontal: "right" }}
            >
                <Alert onClose={handleSnackbarClose} severity={snackbar.severity} sx={{ width: "100%" }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default DepartmentManagementPage;