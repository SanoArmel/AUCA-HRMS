import React, { useState, useEffect } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Grid,
    MenuItem,
    CircularProgress,
    Alert,
    Autocomplete,
    Box,
    Typography,
} from "@mui/material";
import { Close as CloseIcon, Edit as EditIcon } from "@mui/icons-material";
import apiService from "@/lib/apiService";
import nationalities from "../../nationalities.json";

// Backend Enums - These should match your backend enum definitions
const ENUMS = {
    GENDER: {
        MALE: "MALE",
        FEMALE: "FEMALE",
        OTHER: "OTHER",
    },
    RELIGION: {
        CHRISTIAN: "CHRISTIAN",
        MUSLIM: "MUSLIM",
        HINDU: "HINDU",
        BUDDHIST: "BUDDHIST",
        JEWISH: "JEWISH",
        OTHER: "OTHER",
        NONE: "NONE",
    },
    ACADEMIC_RANK: {
        BACHELOR: "BACHELOR",
        MASTER: "MASTER",
        PHD: "PHD",
        OTHER: "OTHER",
    },
    MARITAL_STATUS: {
        SINGLE: "SINGLE",
        MARRIED: "MARRIED",
        DIVORCED: "DIVORCED",
        WIDOWED: "WIDOWED",
    },
    CONTRACT_TYPE: {
        PERMANENT: "PERMANENT",
        TEMPORARY: "TEMPORARY",
        CONTRACT: "CONTRACT",
        PART_TIME: "PART_TIME",
    },
    TPR_LEVEL: {
        LEVEL1: "LEVEL_1",
        LEVEL2: "LEVEL_2",
        LEVEL3: "LEVEL_3",
    },
    USER_ROLE: {
        HR: "HR",
        LECTURER: "LECTURER",
        SUPERVISOR: "SUPERVISOR",
    },
};

// Helper function to get enum options for dropdowns
const getEnumOptions = (enumObj: Record<string, string>) => {
    return Object.entries(enumObj).map(([key, value]) => ({
        value,
        label: key.charAt(0) + key.slice(1).toLowerCase().replace(/_/g, " "),
    }));
};

interface EditUserModalProps {
    open: boolean;
    onClose: () => void;
    userId: string | number;
    onUserUpdated: () => void;
}

interface UserFormData {
    fullNames: string;
    gender: string;
    dateOfBirth: string;
    phoneNumber: string;
    email: string;
    nationalId: string;
    nationality: string;
    religion: string;
    academicRank: string;
    maritalStatus: string;
    contractType: string;
    workingPosition: string;
    bankAccount: string;
    accountNumber: string;
    salary: string;
    tprLevel: string;
    rssbNumber: string;
    totalAllowances: string;
    role: string;
}

// Common styling for text fields
const textFieldStyles = {
    "& .MuiOutlinedInput-root": {
        borderRadius: 2,
        backgroundColor: "#fafafa",
        "&:hover": {
            backgroundColor: "#f5f5f5",
        },
        "&.Mui-focused": {
            backgroundColor: "white",
        }
    },
    "& .MuiInputLabel-root": {
        fontWeight: 500,
    }
};

const EditUserModal: React.FC<EditUserModalProps> = ({
    open,
    onClose,
    userId,
    onUserUpdated,
}) => {
    const [loading, setLoading] = useState(false);
    const [loadingUser, setLoadingUser] = useState(false);
    const [error, setError] = useState<string>("");
    const [formData, setFormData] = useState<UserFormData>({
        fullNames: "",
        gender: "",
        dateOfBirth: "",
        phoneNumber: "",
        email: "",
        nationalId: "",
        nationality: "",
        religion: "",
        academicRank: "",
        maritalStatus: "",
        contractType: "",
        workingPosition: "",
        bankAccount: "",
        accountNumber: "",
        salary: "",
        tprLevel: "",
        rssbNumber: "",
        totalAllowances: "",
        role: "",
    });

    // Load user data when modal opens
    useEffect(() => {
        if (open && userId) {
            loadUserData();
        }
    }, [open, userId]);

    const loadUserData = async () => {
        try {
            setLoadingUser(true);
            setError("");
            const response = await apiService.getUserById(userId);

            if (response.success && response.data) {
                const user = response.data;

                // Format date properly for date input
                let formattedDate = "";
                if (user.dateOfBirth) {
                    const date = new Date(user.dateOfBirth);
                    if (!isNaN(date.getTime())) {
                        formattedDate = date.toISOString().split('T')[0];
                    }
                }

                setFormData({
                    fullNames: user.fullNames || "",
                    gender: user.gender || "",
                    dateOfBirth: formattedDate,
                    phoneNumber: user.phoneNumber || "",
                    email: user.email || "",
                    nationalId: user.nationalId || "",
                    nationality: user.nationality || "",
                    religion: user.religion || "",
                    academicRank: user.academicRank || "",
                    maritalStatus: user.maritalStatus || "",
                    contractType: user.contractType || "",
                    workingPosition: user.workingPosition || "",
                    bankAccount: user.bankAccount || "",
                    accountNumber: user.accountNumber || "",
                    salary: user.salary ? user.salary.toString() : "",
                    tprLevel: user.tprLevel || "",
                    rssbNumber: user.rssbNumber || "",
                    totalAllowances: user.totalAllowances ? user.totalAllowances.toString() : "",
                    role: user.role || "",
                });
            } else {
                setError(response.message || "Failed to load user data");
            }
        } catch (err) {
            console.error("Error loading user:", err);
            setError("Failed to load user data. Please try again.");
        } finally {
            setLoadingUser(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
        // Clear error when user starts typing
        if (error) setError("");
    };

    const handleNationalityChange = (event: React.SyntheticEvent, newValue: string | null) => {
        setFormData((prev) => ({
            ...prev,
            nationality: newValue || "",
        }));
        if (error) setError("");
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);
            setError("");

            // Prepare update data - only send non-empty fields
            const updateData: any = {};

            if (formData.fullNames.trim()) updateData.fullNames = formData.fullNames.trim();
            if (formData.gender) updateData.gender = formData.gender;
            if (formData.dateOfBirth) updateData.dateOfBirth = formData.dateOfBirth;
            if (formData.phoneNumber.trim()) updateData.phoneNumber = formData.phoneNumber.trim();
            if (formData.email.trim()) updateData.email = formData.email.trim();
            if (formData.nationalId.trim()) updateData.nationalId = formData.nationalId.trim();
            if (formData.nationality.trim()) updateData.nationality = formData.nationality.trim();
            if (formData.religion) updateData.religion = formData.religion;
            if (formData.academicRank) updateData.academicRank = formData.academicRank;
            if (formData.maritalStatus) updateData.maritalStatus = formData.maritalStatus;
            if (formData.contractType) updateData.contractType = formData.contractType;
            if (formData.workingPosition.trim()) updateData.workingPosition = formData.workingPosition.trim();
            if (formData.bankAccount.trim()) updateData.bankAccount = formData.bankAccount.trim();
            if (formData.accountNumber.trim()) updateData.accountNumber = formData.accountNumber.trim();
            if (formData.salary && parseFloat(formData.salary) > 0) updateData.salary = parseFloat(formData.salary);
            if (formData.tprLevel) updateData.tprLevel = formData.tprLevel;
            if (formData.rssbNumber.trim()) updateData.rssbNumber = formData.rssbNumber.trim();
            if (formData.totalAllowances && parseFloat(formData.totalAllowances) >= 0) updateData.totalAllowances = parseFloat(formData.totalAllowances);
            if (formData.role) updateData.role = formData.role;

            const response = await apiService.updateUser(userId, updateData);

            if (response.success) {
                onUserUpdated(); // Refresh the user list
                onClose(); // Close the modal
            } else {
                setError(response.message || "Failed to update user");
            }
        } catch (err) {
            console.error("Error updating user:", err);
            setError("Network error. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (!loading && !loadingUser) {
            onClose();
            // Reset form after a short delay to prevent flicker
            setTimeout(() => {
                setFormData({
                    fullNames: "",
                    gender: "",
                    dateOfBirth: "",
                    phoneNumber: "",
                    email: "",
                    nationalId: "",
                    nationality: "",
                    religion: "",
                    academicRank: "",
                    maritalStatus: "",
                    contractType: "",
                    workingPosition: "",
                    bankAccount: "",
                    accountNumber: "",
                    salary: "",
                    tprLevel: "",
                    rssbNumber: "",
                    totalAllowances: "",
                    role: "",
                });
                setError("");
            }, 300);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="lg"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    maxHeight: "95vh",
                    minHeight: "80vh",
                    boxShadow: "0 24px 38px 3px rgba(0,0,0,0.14), 0 9px 46px 8px rgba(0,0,0,0.12), 0 11px 15px -7px rgba(0,0,0,0.20)",
                },
            }}
        >
            <DialogTitle
                sx={{
                    m: 0,
                    p: 3,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: "linear-gradient(135deg, #09498a 0%, #0d5ba6 100%)",
                    color: "white",
                    borderRadius: "12px 12px 0 0"
                }}
            >
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Box
                        sx={{
                            width: 40,
                            height: 40,
                            borderRadius: "50%",
                            backgroundColor: "rgba(255,255,255,0.2)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <EditIcon sx={{ color: "white", fontSize: 20 }} />
                    </Box>
                    <Typography variant="h5" component="div" sx={{ fontWeight: "600", letterSpacing: "-0.02em" }}>
                        Edit Employee
                    </Typography>
                </Box>
                <Button
                    onClick={handleClose}
                    disabled={loading || loadingUser}
                    sx={{
                        minWidth: "auto",
                        p: 1.5,
                        color: "white",
                        "&:hover": {
                            backgroundColor: "rgba(255,255,255,0.1)"
                        }
                    }}
                >
                    <CloseIcon />
                </Button>
            </DialogTitle>

            <DialogContent dividers sx={{ p: 0, backgroundColor: "#f8fafc" }}>
                {error && (
                    <Alert severity="error" sx={{ m: 3, mb: 2 }}>
                        {error}
                    </Alert>
                )}

                {loadingUser ? (
                    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", py: 6 }}>
                        <CircularProgress size={40} sx={{ color: "#09498a" }} />
                        <Typography sx={{ ml: 2, fontSize: 16, fontWeight: 500 }}>Loading user data...</Typography>
                    </Box>
                ) : (
                    <Box sx={{ p: 4 }}>
                        <Grid container spacing={4}>
                            {/* Personal Information Section */}
                            <Grid item xs={12}>
                                <Box sx={{
                                    backgroundColor: "white",
                                    borderRadius: 2,
                                    p: 3,
                                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                                    border: "1px solid #e2e8f0"
                                }}>
                                    <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                                        <Box sx={{
                                            width: 32,
                                            height: 32,
                                            borderRadius: "50%",
                                            backgroundColor: "#e3f2fd",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            mr: 2
                                        }}>
                                            👤
                                        </Box>
                                        <Typography variant="h6" sx={{ color: "#09498a", fontWeight: "600" }}>
                                            Personal Information
                                        </Typography>
                                    </Box>
                                    <Grid container spacing={3}>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Full Names"
                                                name="fullNames"
                                                value={formData.fullNames}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                required
                                                sx={textFieldStyles}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                select
                                                label="Gender"
                                                name="gender"
                                                value={formData.gender}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                sx={textFieldStyles}
                                            >
                                                <MenuItem value="">Select Gender</MenuItem>
                                                {getEnumOptions(ENUMS.GENDER).map((option) => (
                                                    <MenuItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </MenuItem>
                                                ))}
                                            </TextField>
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Phone Number"
                                                name="phoneNumber"
                                                value={formData.phoneNumber}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                sx={textFieldStyles}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Email Address"
                                                name="email"
                                                type="email"
                                                value={formData.email}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                sx={textFieldStyles}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="National/Passport ID"
                                                name="nationalId"
                                                value={formData.nationalId}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                sx={textFieldStyles}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Date of Birth"
                                                name="dateOfBirth"
                                                type="date"
                                                value={formData.dateOfBirth}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                InputLabelProps={{ shrink: true }}
                                                sx={textFieldStyles}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <Autocomplete
                                                options={nationalities}
                                                value={formData.nationality || null}
                                                onChange={handleNationalityChange}
                                                disabled={loading}
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        label="Nationality"
                                                        sx={textFieldStyles}
                                                    />
                                                )}
                                                getOptionLabel={(option) => option}
                                                noOptionsText="No nationality found"
                                                sx={{
                                                    "& .MuiAutocomplete-popupIndicator": {
                                                        color: "#666",
                                                    },
                                                }}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                select
                                                label="Religion"
                                                name="religion"
                                                value={formData.religion}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                sx={textFieldStyles}
                                            >
                                                <MenuItem value="">Select Religion</MenuItem>
                                                {getEnumOptions(ENUMS.RELIGION).map((option) => (
                                                    <MenuItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </MenuItem>
                                                ))}
                                            </TextField>
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                select
                                                label="Academic Rank"
                                                name="academicRank"
                                                value={formData.academicRank}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                sx={textFieldStyles}
                                            >
                                                <MenuItem value="">Select Academic Rank</MenuItem>
                                                {getEnumOptions(ENUMS.ACADEMIC_RANK).map((option) => (
                                                    <MenuItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </MenuItem>
                                                ))}
                                            </TextField>
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                select
                                                label="Marital Status"
                                                name="maritalStatus"
                                                value={formData.maritalStatus}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                sx={textFieldStyles}
                                            >
                                                <MenuItem value="">Select Marital Status</MenuItem>
                                                {getEnumOptions(ENUMS.MARITAL_STATUS).map((option) => (
                                                    <MenuItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </MenuItem>
                                                ))}
                                            </TextField>
                                        </Grid>
                                    </Grid>
                                </Box>
                            </Grid>

                            {/* Employment Information Section */}
                            <Grid item xs={12}>
                                <Box sx={{
                                    backgroundColor: "white",
                                    borderRadius: 2,
                                    p: 3,
                                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                                    border: "1px solid #e2e8f0"
                                }}>
                                    <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                                        <Box sx={{
                                            width: 32,
                                            height: 32,
                                            borderRadius: "50%",
                                            backgroundColor: "#e8f5e8",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            mr: 2
                                        }}>
                                            💼
                                        </Box>
                                        <Typography variant="h6" sx={{ color: "#09498a", fontWeight: "600" }}>
                                            Employment Information
                                        </Typography>
                                    </Box>
                                    <Grid container spacing={3}>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                select
                                                label="Contract Type"
                                                name="contractType"
                                                value={formData.contractType}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                sx={textFieldStyles}
                                            >
                                                <MenuItem value="">Select Contract Type</MenuItem>
                                                {getEnumOptions(ENUMS.CONTRACT_TYPE).map((option) => (
                                                    <MenuItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </MenuItem>
                                                ))}
                                            </TextField>
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Working Position"
                                                name="workingPosition"
                                                value={formData.workingPosition}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                sx={textFieldStyles}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                select
                                                label="Role"
                                                name="role"
                                                value={formData.role}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                sx={textFieldStyles}
                                            >
                                                <MenuItem value="">Select Role</MenuItem>
                                                {getEnumOptions(ENUMS.USER_ROLE).map((option) => (
                                                    <MenuItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </MenuItem>
                                                ))}
                                            </TextField>
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                select
                                                label="TPR Level"
                                                name="tprLevel"
                                                value={formData.tprLevel}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                sx={textFieldStyles}
                                            >
                                                <MenuItem value="">Select TPR Level</MenuItem>
                                                {getEnumOptions(ENUMS.TPR_LEVEL).map((option) => (
                                                    <MenuItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </MenuItem>
                                                ))}
                                            </TextField>
                                        </Grid>
                                    </Grid>
                                </Box>
                            </Grid>

                            {/* Financial Information Section */}
                            <Grid item xs={12}>
                                <Box sx={{
                                    backgroundColor: "white",
                                    borderRadius: 2,
                                    p: 3,
                                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                                    border: "1px solid #e2e8f0"
                                }}>
                                    <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
                                        <Box sx={{
                                            width: 32,
                                            height: 32,
                                            borderRadius: "50%",
                                            backgroundColor: "#fff3e0",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            mr: 2
                                        }}>
                                            💰
                                        </Box>
                                        <Typography variant="h6" sx={{ color: "#09498a", fontWeight: "600" }}>
                                            Financial Information
                                        </Typography>
                                    </Box>
                                    <Grid container spacing={3}>
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Salary"
                                                name="salary"
                                                type="number"
                                                value={formData.salary}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                sx={textFieldStyles}
                                                InputProps={{
                                                    startAdornment: <Typography sx={{ mr: 1, color: "#666" }}>RWF</Typography>
                                                }}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Total Allowances"
                                                name="totalAllowances"
                                                type="number"
                                                value={formData.totalAllowances}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                sx={textFieldStyles}
                                                InputProps={{
                                                    startAdornment: <Typography sx={{ mr: 1, color: "#666" }}>RWF</Typography>
                                                }}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Bank Account"
                                                name="bankAccount"
                                                value={formData.bankAccount}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                sx={textFieldStyles}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="Account Number"
                                                name="accountNumber"
                                                value={formData.accountNumber}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                sx={textFieldStyles}
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                label="RSSB Number"
                                                name="rssbNumber"
                                                value={formData.rssbNumber}
                                                onChange={handleInputChange}
                                                disabled={loading}
                                                sx={textFieldStyles}
                                            />
                                        </Grid>
                                    </Grid>
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>
                )}
            </DialogContent>

            <DialogActions
                sx={{
                    p: 3,
                    backgroundColor: "#f8fafc",
                    borderTop: "1px solid #e2e8f0",
                    gap: 2
                }}
            >
                <Button
                    onClick={handleClose}
                    disabled={loading || loadingUser}
                    variant="outlined"
                    sx={{
                        borderColor: "#d1d5db",
                        color: "#6b7280",
                        "&:hover": {
                            borderColor: "#9ca3af",
                            backgroundColor: "#f9fafb",
                        },
                        px: 3,
                        py: 1
                    }}
                >
                    Cancel
                </Button>
                <Button
                    onClick={handleSubmit}
                    disabled={loading || loadingUser}
                    variant="contained"
                    startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}
                    sx={{
                        bgcolor: "#09498a",
                        color: "white",
                        "&:hover": {
                            bgcolor: "#073a6b",
                        },
                        "&:disabled": {
                            bgcolor: "#9ca3af",
                        },
                        px: 4,
                        py: 1,
                        fontWeight: 600,
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
                    }}
                >
                    {loading ? "Updating..." : "Update Employee"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default EditUserModal;
