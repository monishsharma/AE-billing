
import React, { useState } from "react";
import { useSelector } from "react-redux";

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
import { useDispatch } from 'react-redux';
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../../store/auth/action";

const getAvatarInitials = (name = "") => {
    const words = name.trim().split(/\s+/).filter(Boolean);

    if (!words.length) return "?";

    return words.length === 1
        ? words[0][0].toUpperCase()
        : `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
};

const TopBar = ({
    onMenuClick
}) => {

    const dispatch = useDispatch();
    const Navigate = useNavigate();
    const { user } = useSelector((state) => state.auth);
    const [anchorEl, setAnchorEl] = useState(null);

    const name = user?.displayName || user?.email || "User";

    const closeMenu = () => setAnchorEl(null);

    const handleLogout = () => {
        dispatch(logoutUser());
    }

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

            <IconButton
                onClick={(e) => setAnchorEl(e.currentTarget)}
                sx={{
                    borderRadius: 2,
                    px: 1,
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

                <ExpandMoreIcon sx={{ fontSize: 19, color: "#777" }} />
            </IconButton>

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

                    <Typography fontSize={14} color="text.primary" fontWeight={800}>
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
                        sx={{ fontSize: 19, mr: 1.5, color: "#777" }}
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
