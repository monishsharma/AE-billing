import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";

import {
    Avatar,
    Box,
    Divider,
    IconButton,
    Menu,
    MenuItem,
    Typography,
} from "@mui/material";

import MenuIcon from "@mui/icons-material/Menu";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";

import { useNavigate } from "react-router-dom";
import { logoutUser } from "../../store/auth/action";

import NotificationBell from "../../shared/components/notificationBell";
import { getNotifications } from "../../store/notifications/action";

const getAvatarInitials = (name = "") => {
    const words = name.trim().split(/\s+/).filter(Boolean);

    if (!words.length) return "?";

    return words.length === 1
        ? words[0][0].toUpperCase()
        : `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
};

const TopBar = ({ onMenuClick }) => {

    const dispatch = useDispatch();
    const Navigate = useNavigate();

    const { user } = useSelector((state) => state.auth);

    const {
        notifications,
        total,
        isLoading,
        error
    } = useSelector((state) => state.notifications);

    const [anchorEl, setAnchorEl] = useState(null);

    const name = user?.displayName || user?.email || "User";

    // Fetch global notifications
    useEffect(() => {
        if (!user) return;

        const refreshNotifications = () => {
            if (document.visibilityState === "visible") {
                dispatch(getNotifications());
            }
        };

        // Initial fetch
        refreshNotifications();

        // Refresh every 5 minutes
        const interval = setInterval(
            refreshNotifications,
            5 * 60 * 1000
        );

        // Refresh when the browser regains focus
        window.addEventListener("focus", refreshNotifications);

        return () => {
            clearInterval(interval);

            window.removeEventListener(
                "focus",
                refreshNotifications
            );
        };
    }, [dispatch, user]);

    const closeMenu = () => setAnchorEl(null);

    const handleLogout = () => {
        dispatch(logoutUser());
    };

    return (
        <Box
            className="topbar"
            sx={{
                height: 40,
                px: { xs: 1, sm: 2.5 },
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                bgcolor: "#fff",
                borderBottom: "1px solid #eeeeee",
                position: "sticky",
                top: 0,
                zIndex: 1100,
            }}
        >
            <IconButton onClick={onMenuClick} size="small">
                <MenuIcon />
            </IconButton>

            {/* Right section */}
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: { xs: 0.5, sm: 1.5 },
                    flexShrink: 0
                }}
            >
                <NotificationBell
                    notifications={notifications}
                    total={total}
                    isLoading={isLoading}
                    error={error}
                />

                <IconButton
                    onClick={(e) => setAnchorEl(e.currentTarget)}
                    sx={{
                        borderRadius: 2,
                        px: 1,
                        py: 0.5,
                        gap: 0.5,
                        cursor: "pointer",
                        "&:hover": { bgcolor: "#f5f5f5" },
                    }}
                >
                    <Avatar
                        sx={{
                            width: 30,
                            height: 30,
                            bgcolor: "#252525",
                            fontSize: 12,
                            fontWeight: 600,
                        }}
                    >
                        {getAvatarInitials(name)}
                    </Avatar>

                    <ExpandMoreIcon
                        sx={{
                            fontSize: 19,
                            color: "#777"
                        }}
                    />
                </IconButton>
            </Box>

            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={closeMenu}
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "right",
                }}
                transformOrigin={{
                    vertical: "top",
                    horizontal: "right",
                }}
                slotProps={{
                    paper: {
                        sx: {
                            mt: 1,
                            width: 255,
                            borderRadius: 2,
                            border: "1px solid #eee",
                            overflow: "hidden",
                        },
                    },
                }}
            >
                <Box sx={{ px: 2, py: 1.8 }}>
                    <Typography
                        fontSize={14}
                        color="text.primary"
                        fontWeight={800}
                    >
                        {user?.email}
                    </Typography>
                </Box>

                <Divider />

                <MenuItem
                    onClick={() => {
                        closeMenu();
                        Navigate("/settings/config");
                    }}
                    sx={{ py: 1.2, fontSize: 13 }}
                >
                    <SettingsOutlinedIcon
                        sx={{
                            fontSize: 19,
                            mr: 1.5,
                            color: "#777"
                        }}
                    />
                    Settings
                </MenuItem>

                <MenuItem
                    onClick={() => {
                        closeMenu();
                        handleLogout();
                    }}
                    sx={{
                        py: 1.2,
                        fontSize: 13,
                        color: "#d32f2f",
                    }}
                >
                    <LogoutOutlinedIcon
                        sx={{ fontSize: 19, mr: 1.5 }}
                    />
                    Sign out
                </MenuItem>
            </Menu>
        </Box>
    );
};

export default TopBar;