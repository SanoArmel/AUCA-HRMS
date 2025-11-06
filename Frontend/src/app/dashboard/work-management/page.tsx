"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import apiService from "@/lib/apiService";

// Material-UI Components
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Paper,
  Snackbar,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  Autocomplete,
  Pagination,
  PaginationItem,
  Chip,
  Tooltip,
  CircularProgress,
} from "@mui/material";

// Material-UI Icons
import {
  ArrowBack as ArrowBackIcon,
  ArrowForward as ArrowForwardIcon,
  Business as BusinessIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Search as SearchIcon,
  Sort as SortIcon,
  Visibility as ViewIcon,
} from "@mui/icons-material";

// Custom Components
import StepForm from "@/components/stepForm";
import WorkerReportButton from "@/components/workerReportButton";
import EditUserModal from "@/components/EditUserModal";
import nationalities from "../../../../nationalities.json";

// Types and Interfaces
interface Worker {
  id: number | string;
  fullNames: string;
  phoneNumber: string;
  nationality: string;
  workingPosition: string;
  academicRank: string;
  email?: string;
  gender?: string;
  dateOfBirth?: string;
  contractType?: string;
  active?: boolean;
  department?: {
    id: number;
    name: string;
    description?: string;
    active?: boolean;
    headOfDepartment?: {
      id: number;
      fullNames: string;
      email: string;
    };
  };
}

interface Department {
  id: number;
  name: string;
  description?: string;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
  headOfDepartment?: {
    id: number;
    fullNames: string;
    email?: string;
  };
}

interface SnackbarState {
  open: boolean;
  message: string;
  severity: "success" | "error" | "warning" | "info";
}

interface FilterState {
  searchTerm: string;
  nationalityFilter: string;
  contractTypeFilter: string;
  currentPage: number;
}

// Constants
const ITEMS_PER_PAGE = 10;
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9005";

export default function WorkersManagementPage() {
  // State Management
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<Worker | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<Worker | null>(null);
  const [departmentDialogOpen, setDepartmentDialogOpen] = useState(false);
  const [workerToAssign, setWorkerToAssign] = useState<Worker | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [assigningDepartment, setAssigningDepartment] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: "",
    severity: "success",
  });

  // Filter and pagination state
  const [filters, setFilters] = useState<FilterState>({
    searchTerm: "",
    nationalityFilter: "",
    contractTypeFilter: "",
    currentPage: 1,
  });

  const router = useRouter();

  // API Functions
  const fetchWorkers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiService.getAllUsers();

      if (response?.success && Array.isArray(response.data)) {
        setWorkers(response.data);
        setSnackbar({
          open: true,
          message: `Successfully loaded ${response.data.length} workers`,
          severity: "success",
        });
      } else {
        throw new Error("Invalid response structure");
      }
    } catch (err) {
      console.error("Error fetching workers:", err);
      setError("Failed to load workers. Please try again.");
      setWorkers([]);
      setSnackbar({
        open: true,
        message: "Failed to load workers. Please try again.",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // Utility Functions
  const showSnackbar = useCallback((message: string, severity: SnackbarState["severity"]) => {
    setSnackbar({ open: true, message, severity });
  }, []);

  const fetchDepartments = useCallback(async () => {
    try {
      const response = await apiService.getAllDepartments();
      console.log("Fetched departments response:", response); // Debug log

      // Handle ApiResponse format: { success: true, data: [...], message: "..." }
      if (response && response.success && response.data) {
        setDepartments(Array.isArray(response.data) ? response.data : []);
      } else {
        // Fallback for direct array response
        setDepartments(Array.isArray(response) ? response : []);
      }
    } catch (err) {
      console.error("Error fetching departments:", err);
      showSnackbar("Failed to load departments", "error");
    }
  }, [showSnackbar]);

  // Callback for when a new user is created
  const handleUserCreated = useCallback(() => {
    console.log("New user created, refetching workers...");
    fetchWorkers();
    setSnackbar({
      open: true,
      message: "New user created successfully! Data refreshed.",
      severity: "success",
    });
  }, [fetchWorkers]);

  // Callback for when a user is updated
  const handleUserUpdated = useCallback(() => {
    console.log("User updated, refetching workers...");
    fetchWorkers();
    setSnackbar({
      open: true,
      message: "User updated successfully! Data refreshed.",
      severity: "success",
    });
  }, [fetchWorkers]);

  const handleEditModalClose = useCallback(() => {
    setEditModalOpen(false);
    setUserToEdit(null);
  }, []);

  const deleteWorker = useCallback(async (workerId: string | number) => {
    try {
      setIsDeleting(true);
      await axios.delete(`${API_BASE_URL}/api/users/${workerId}`);

      setWorkers(prev => prev.filter(worker => worker.id !== workerId));
      showSnackbar("Worker deleted successfully", "success");
    } catch (err) {
      console.error("Error deleting worker:", err);
      showSnackbar("Failed to delete worker. Please try again.", "error");
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
      setUserToDelete(null);
    }
  }, []);

  const handleAssignDepartment = useCallback((worker: Worker) => {
    setWorkerToAssign(worker);
    // Convert worker.department to match Department interface
    const department = worker.department ? {
      id: worker.department.id,
      name: worker.department.name,
      description: worker.department.description,
      active: worker.department.active,
      headOfDepartment: worker.department.headOfDepartment ? {
        id: worker.department.headOfDepartment.id,
        fullNames: worker.department.headOfDepartment.fullNames,
        email: worker.department.headOfDepartment.email
      } : undefined
    } : null;
    setSelectedDepartment(department);
    setDepartmentDialogOpen(true);
  }, []);

  const confirmDepartmentAssignment = useCallback(async () => {
    if (!workerToAssign) return;

    setAssigningDepartment(true);
    try {
      // Update worker with new department
      const updatedWorker = await apiService.updateUser(workerToAssign.id, {
        departmentId: selectedDepartment?.id || null
      });

      // Refresh the workers data to get the updated department information
      await fetchWorkers();

      showSnackbar(
        selectedDepartment
          ? `${workerToAssign.fullNames} assigned to ${selectedDepartment.name}`
          : `${workerToAssign.fullNames} removed from department`,
        "success"
      );
      setDepartmentDialogOpen(false);
    } catch (err: any) {
      console.error("Error assigning department:", err);
      showSnackbar("Failed to assign department", "error");
    } finally {
      setAssigningDepartment(false);
    }
  }, [workerToAssign, selectedDepartment, showSnackbar, fetchWorkers]);

  const handleSnackbarClose = useCallback(() => {
    setSnackbar(prev => ({ ...prev, open: false }));
  }, []);

  const handleDeleteClick = useCallback((worker: Worker) => {
    setUserToDelete(worker);
    setDeleteDialogOpen(true);
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (userToDelete) {
      deleteWorker(userToDelete.id);
    }
  }, [userToDelete, deleteWorker]);

  const handleDeleteCancel = useCallback(() => {
    setDeleteDialogOpen(false);
    setUserToDelete(null);
  }, []);

  const handleEditWorker = useCallback((worker: Worker) => {
    setUserToEdit(worker);
    setEditModalOpen(true);
  }, []);

  const handleViewWorker = useCallback((workerId: string | number) => {
    router.push(`/dashboard/profile/${workerId}`);
  }, [router]);

  // Filter and search logic
  const filteredWorkers = useMemo(() => {
    let filtered = workers;

    // Apply search filter
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(
        (worker) =>
          worker.fullNames?.toLowerCase()?.includes(searchLower) ||
          worker.phoneNumber?.includes(filters.searchTerm) ||
          worker.workingPosition?.toLowerCase()?.includes(searchLower) ||
          worker.academicRank?.toLowerCase()?.includes(searchLower) ||
          worker.email?.toLowerCase()?.includes(searchLower)
      );
    }

    // Apply nationality filter
    if (filters.nationalityFilter) {
      filtered = filtered.filter((worker) =>
        worker.nationality?.toLowerCase()?.includes(filters.nationalityFilter.toLowerCase())
      );
    }

    // Apply contract type filter
    if (filters.contractTypeFilter) {
      filtered = filtered.filter((worker) =>
        worker.contractType?.toLowerCase()?.includes(filters.contractTypeFilter.toLowerCase())
      );
    }

    return filtered;
  }, [workers, filters.searchTerm, filters.nationalityFilter, filters.contractTypeFilter]);

  // Pagination logic
  const totalPages = Math.ceil(filteredWorkers.length / ITEMS_PER_PAGE);
  const currentWorkers = useMemo(() => {
    const startIndex = (filters.currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return filteredWorkers.slice(startIndex, endIndex);
  }, [filteredWorkers, filters.currentPage]);

  // Reset to first page when filters change
  useEffect(() => {
    setFilters(prev => ({ ...prev, currentPage: 1 }));
  }, [filters.searchTerm, filters.nationalityFilter, filters.contractTypeFilter]);

  // Initial data fetch
  useEffect(() => {
    fetchWorkers();
    fetchDepartments();
  }, [fetchWorkers, fetchDepartments]);

  // Event Handlers
  const handleSearchChange = useCallback((event: React.SyntheticEvent, value: string) => {
    setFilters(prev => ({ ...prev, searchTerm: value }));
  }, []);

  const handleNationalityFilterChange = useCallback((event: React.SyntheticEvent, value: string | null) => {
    setFilters(prev => ({ ...prev, nationalityFilter: value || "" }));
  }, []);

  const handlePageChange = useCallback((event: React.ChangeEvent<unknown>, page: number) => {
    setFilters(prev => ({ ...prev, currentPage: page }));
  }, []);

  const handleContractTypeFilter = useCallback(() => {
    setFilters(prev => ({
      ...prev,
      contractTypeFilter: prev.contractTypeFilter === "PERMANENT" ? "" : "PERMANENT"
    }));
  }, []);

  // Render Functions
  const renderTableHeader = () => (
    <TableHead>
      <TableRow sx={{ bgcolor: "#515252c9", borderRadius: "10px 10px 0 0" }}>
        {/* <TableCell sx={{ color: "white", fontWeight: "medium" }}>#</TableCell> */}
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>ID</TableCell>
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>Full Names</TableCell>
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>Phone</TableCell>
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>Nationality</TableCell>
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>Position</TableCell>
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>Department</TableCell>
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>Degree</TableCell>
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>Status</TableCell>
        <TableCell sx={{ color: "white", fontWeight: "medium" }}>Actions</TableCell>
      </TableRow>
    </TableHead>
  );

  const renderWorkerRow = (worker: Worker, index: number) => (
    <TableRow key={worker.id} hover>
      {/* <TableCell>{(filters.currentPage - 1) * ITEMS_PER_PAGE + index + 1}</TableCell> */}
      <TableCell>{worker.id}</TableCell>
      <TableCell>
        <Typography variant="body2" fontWeight="medium">
          {worker.fullNames || "Unknown"}
        </Typography>
      </TableCell>
      <TableCell>{worker.phoneNumber || "N/A"}</TableCell>
      <TableCell>
        <Chip
          label={worker.nationality || "Unknown"}
          size="small"
          variant="outlined"
          color={worker.nationality?.toLowerCase() === "rwandan" ? "primary" : "default"}
        />
      </TableCell>
      <TableCell>{worker.workingPosition || "N/A"}</TableCell>
      <TableCell>
        {worker.department ? (
          <Box>
            <Chip
              label={worker.department.name}
              size="small"
              color="primary"
              variant="outlined"
            />
            {worker.department.headOfDepartment && (
              <Typography variant="caption" display="block" color="text.secondary">
                Head: {worker.department.headOfDepartment.fullNames}
              </Typography>
            )}
          </Box>
        ) : (
          <Chip label="No Department" size="small" color="warning" />
        )}
      </TableCell>
      <TableCell>
        <Chip
          label={worker.academicRank || "N/A"}
          size="small"
          color="secondary"
        />
      </TableCell>
      <TableCell>
        <Chip
          label={worker.active ? "Active" : "Inactive"}
          size="small"
          color={worker.active ? "success" : "error"}
        />
      </TableCell>
      <TableCell>
        <Box sx={{ display: "flex", gap: 0.5 }}>
          <Tooltip title="View Details">
            <IconButton
              size="small"
              color="primary"
              onClick={() => handleViewWorker(worker.id)}
            >
              <ViewIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Edit Worker">
            <IconButton
              size="small"
              color="primary"
              onClick={() => handleEditWorker(worker)}
            >
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Assign Department">
            <IconButton
              size="small"
              color="info"
              onClick={() => handleAssignDepartment(worker)}
            >
              <BusinessIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete Worker">
            <IconButton
              size="small"
              color="error"
              onClick={() => handleDeleteClick(worker)}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </TableCell>
    </TableRow>
  );

  const renderEmptyState = () => (
    <TableRow>
      <TableCell colSpan={10} sx={{ textAlign: "center", py: 4 }}>
        <Typography variant="body2" color="text.secondary">
          {filters.searchTerm || filters.nationalityFilter || filters.contractTypeFilter
            ? "No workers found matching your search criteria"
            : "No workers found"}
        </Typography>
      </TableCell>
    </TableRow>
  );

  const renderLoadingState = () => (
    <TableRow>
      <TableCell colSpan={10} sx={{ textAlign: "center", py: 4 }}>
        <CircularProgress size={24} />
        <Typography variant="body2" sx={{ mt: 1 }}>
          Loading workers...
        </Typography>
      </TableCell>
    </TableRow>
  );

  const renderErrorState = () => (
    <TableRow>
      <TableCell colSpan={10} sx={{ textAlign: "center", py: 4 }}>
        <Typography variant="body2" color="error">
          {error}
        </Typography>
        <Button
          variant="outlined"
          size="small"
          onClick={fetchWorkers}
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
        <StepForm onUserCreated={handleUserCreated} />

        {/* Workers list section */}
        <Box sx={{ mt: 3 }}>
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
                    placeholder="Search by name, phone, position, degree..."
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

            {/* Filters */}
            <Autocomplete
              options={nationalities}
              value={filters.nationalityFilter || null}
              onChange={handleNationalityFilterChange}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Filter by nationality"
                  variant="outlined"
                  size="small"
                  sx={{
                    bgcolor: "#f5f5f5",
                    borderRadius: "0.75rem",
                    width: 200,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "0.75rem",
                    },
                  }}
                />
              )}
              clearOnEscape
              autoHighlight
              getOptionLabel={(option) => option}
              renderOption={(props, option) => (
                <li {...props} key={option}>
                  {option}
                </li>
              )}
              noOptionsText="No nationality found"
              sx={{
                "& .MuiAutocomplete-popupIndicator": {
                  color: "#666",
                },
              }}
            />

            <Button
              variant="contained"
              endIcon={<SortIcon />}
              onClick={handleContractTypeFilter}
              sx={{
                bgcolor: filters.contractTypeFilter ? "#e0b404" : "#f5f5f5",
                color: filters.contractTypeFilter ? "#555657" : "#666",
                borderRadius: "0.75rem",
                textTransform: "none",
                px: 3,
                "&:hover": {
                  bgcolor: filters.contractTypeFilter ? "#d4a800" : "#e0e0e0",
                },
              }}
            >
              {filters.contractTypeFilter ? "Full-time" : "All Types"}
            </Button>

            {/* Report Button */}
            <WorkerReportButton
              variant="dropdown"
              search={filters.searchTerm}
              orderDirection="asc"
            />
          </Box>

          {/* Workers Table */}
          <TableContainer component={Paper} sx={{ boxShadow: "none", borderRadius: 2 }}>
            <Table>
              {renderTableHeader()}
              <TableBody>
                {loading ? renderLoadingState() :
                  error ? renderErrorState() :
                    currentWorkers.length === 0 ? renderEmptyState() :
                      currentWorkers.map((worker, index) => renderWorkerRow(worker, index))}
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
              {currentWorkers.length > 0
                ? (filters.currentPage - 1) * ITEMS_PER_PAGE + 1
                : 0}{" "}
              to {Math.min(filters.currentPage * ITEMS_PER_PAGE, filteredWorkers.length)}{" "}
              of {filteredWorkers.length} workers
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleDeleteCancel}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle id="delete-dialog-title">
          Confirm Delete Worker
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">
            Are you sure you want to delete <strong>{userToDelete?.fullNames}</strong>?
            This action cannot be undone and will permanently remove the worker from the system.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            disabled={isDeleting}
            startIcon={isDeleting ? <CircularProgress size={16} /> : null}
          >
            {isDeleting ? "Deleting..." : "Delete Worker"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit User Modal */}
      {userToEdit && (
        <EditUserModal
          open={editModalOpen}
          onClose={handleEditModalClose}
          userId={userToEdit.id}
          onUserUpdated={handleUserUpdated}
        />
      )}

      {/* Department Assignment Dialog */}
      <Dialog
        open={departmentDialogOpen}
        onClose={() => setDepartmentDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Assign Department - {workerToAssign?.fullNames}
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Select a department to assign to this employee. This will determine their supervisor for leave approvals.
          </DialogContentText>
          <Autocomplete
            options={departments}
            getOptionLabel={(option) => option.name}
            value={selectedDepartment}
            onChange={(event, newValue) => setSelectedDepartment(newValue)}
            renderInput={(params) => (
              <TextField
                {...params}
                margin="dense"
                label="Department"
                variant="outlined"
                fullWidth
                placeholder="Select a department..."
              />
            )}
            renderOption={(props, option) => (
              <li {...props}>
                <Box>
                  <Typography variant="body1">{option.name}</Typography>
                  {option.headOfDepartment && (
                    <Typography variant="caption" color="text.secondary">
                      Head: {option.headOfDepartment.fullNames}
                    </Typography>
                  )}
                </Box>
              </li>
            )}
            isOptionEqualToValue={(option, value) => option.id === value.id}
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDepartmentDialogOpen(false)}
            disabled={assigningDepartment}
          >
            Cancel
          </Button>
          <Button
            onClick={confirmDepartmentAssignment}
            variant="contained"
            disabled={assigningDepartment}
            startIcon={assigningDepartment ? <CircularProgress size={16} /> : null}
          >
            {assigningDepartment ? "Assigning..." : "Assign Department"}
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
}
