"use client";

import LogoutIcon from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import SettingsIcon from "@mui/icons-material/Settings";
import HelpIcon from "@mui/icons-material/Help";
import {
    Box,
    Button,
    Drawer,
    IconButton,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Typography,
} from "@mui/material";
import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import apiService from "@/lib/apiService";
import { useToast } from "@/hooks/use-toast";

const navItems = [
    {
        text: "Dashboard",
        icon: (
            <img
                src={"/fi_layers.svg"}
                className="w-[1.4rem]"
                width={0}
                height={0}
                alt="dashboard"
            />
        ),
        path: "/supervisor-dashboard",
        active: true,
    },
    {
        text: "Department Leave Requests",
        icon: (
            <img
                src={"/fi_file-text.svg"}
                className="w-[1.4rem]"
                width={0}
                height={0}
                alt="leave"
            />
        ),
        path: "/supervisor-dashboard/leave-requests",
    },
    {
        text: "Department Members",
        icon: (
            <img
                src={"/fi_users.svg"}
                className="w-[1.4rem]"
                width={0}
                height={0}
                alt="members"
            />
        ),
        path: "/supervisor-dashboard/members",
    },
    {
        text: "Reports",
        icon: (
            <img
                src={"/fi_check-square.svg"}
                className="w-[1.4rem]"
                width={0}
                height={0}
                alt="reports"
            />
        ),
        path: "/supervisor-dashboard/reports",
    },
];

const bottomNavItems = [
    { text: "Settings", icon: <SettingsIcon /> },
    { text: "Help Center", icon: <HelpIcon /> },
];

const Layout = ({ children }: { children: React.ReactNode }) => {
    const [textVisible, setTextVisible] = React.useState(true);
    const [isLoggingOut, setIsLoggingOut] = React.useState(false);
    const { toast } = useToast();

    const pathname = usePathname();
    const router = useRouter();

    const toggleTextVisibility = () => {
        setTextVisible(!textVisible);
    };

    const handleLogout = async () => {
        setIsLoggingOut(true);

        try {
            // Call the logout API
            await apiService.logout();

            // Clear the token from localStorage
            localStorage.removeItem("jwt_token");

            // Clear any other user-related data if needed
            localStorage.removeItem('user_data');
            sessionStorage.clear();

            toast({
                title: "Success",
                description: "Logged out successfully",
            });

            // Redirect to login page
            router.push("/");
        } catch (error) {
            console.error("Logout failed:", error);

            // Even if API call fails, clear local storage and redirect
            // This ensures user is logged out on the client side
            localStorage.removeItem("jwt_token");

            toast({
                title: "Warning",
                description: "Logout API failed, but you have been logged out locally.",
                variant: "destructive",
            });

            // Redirect anyway
            router.push("/");
        } finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <Box sx={{ display: "flex", bgcolor: "#f9f9f9", minHeight: "100vh" }}>
            {/* Sidebar */}
            <Drawer
                variant="permanent"
                className="border-r border-gray-200"
                sx={{
                    width: textVisible ? 305 : 80,
                    flexShrink: 0,
                    transition: "width 0.3s ease",
                    "& .MuiDrawer-paper": {
                        width: textVisible ? 305 : 80,
                        boxSizing: "border-box",
                        borderRight: "1px solid #e0e0e0",
                        border: "none",
                        transition: "width 0.3s ease",
                    },
                }}
            >
                <Box
                    sx={{
                        p: 3,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >
                    <Typography
                        variant="h5"
                        fontWeight="800"
                        color="#09498a"
                        sx={{
                            display: textVisible ? "block" : "none",
                            transition: "display 0.3s ease",
                        }}
                    >
                        Supervisor Dashboard
                    </Typography>
                    <IconButton onClick={toggleTextVisibility}>
                        <MenuIcon />
                    </IconButton>
                </Box>

                <List>
                    {navItems.map((item, index) => {
                        const isActive = pathname === item.path;

                        return (
                            <Link
                                href={item.path}
                                key={index}
                                style={{ textDecoration: "none", color: "inherit" }}
                            >
                                <ListItem
                                    sx={{
                                        mx: 2,
                                        borderRadius: 2,
                                        mb: 1,
                                        bgcolor: isActive ? "#09498a" : "transparent",
                                        position: "relative",
                                    }}
                                >
                                    {isActive && (
                                        <Box
                                            sx={{
                                                position: "absolute",
                                                left: -8,
                                                width: 7,
                                                height: 53,
                                                bgcolor: "#09498a",
                                                borderRadius: "11px",
                                            }}
                                        />
                                    )}
                                    <ListItemIcon
                                        sx={{
                                            color: isActive ? "white" : "#808080",
                                            minWidth: 40,
                                        }}
                                    >
                                        {item.icon}
                                    </ListItemIcon>
                                    <ListItemText
                                        primary={item.text}
                                        primaryTypographyProps={{
                                            fontFamily: "Outfit",
                                            fontWeight: "light",
                                            fontSize: "1.25rem",
                                            color: isActive ? "white" : "#808080",
                                            display: textVisible ? "inline" : "none",
                                            overflow: "hidden",
                                            whiteSpace: "nowrap",
                                        }}
                                    />
                                </ListItem>
                            </Link>
                        );
                    })}
                </List>

                <Box sx={{ mt: "auto" }}>
                    <List>
                        {bottomNavItems.map((item, index) => (
                            <ListItem key={index}>
                                <ListItemIcon sx={{ color: "#000000", minWidth: 40 }}>
                                    {item.icon}
                                </ListItemIcon>
                                <ListItemText
                                    primary={item.text}
                                    primaryTypographyProps={{
                                        fontFamily: "Outfit",
                                        fontWeight: "light",
                                        fontSize: "1.25rem",
                                        color: "#808080",
                                        display: textVisible ? "inline" : "none",
                                        overflow: "hidden",
                                        whiteSpace: "nowrap",
                                    }}
                                />
                            </ListItem>
                        ))}
                    </List>

                    <Box sx={{ p: 2 }}>
                        <Button
                            variant="contained"
                            fullWidth
                            startIcon={<LogoutIcon />}
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                            sx={{
                                bgcolor: "#09498A",
                                borderRadius: "14px",
                                py: 2,
                                textTransform: "none",
                                fontSize: "1.4rem",
                                display: textVisible ? "flex" : "none",
                                "&:disabled": {
                                    bgcolor: "#09498A",
                                    opacity: 0.6,
                                },
                            }}
                        >
                            {isLoggingOut ? "Logging out..." : "Logout"}
                        </Button>
                    </Box>
                </Box>
            </Drawer>

            {/* Main content */}
            <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
                {children}
            </Box>
        </Box>
    );
};

export default Layout;





