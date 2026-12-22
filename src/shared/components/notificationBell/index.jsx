import React from "react";
import {
    Box,
    Badge,
    IconButton,
    Popover,
    Typography,
    Divider,
    ButtonBase,
    Tooltip,
    CircularProgress
} from "@mui/material";

import NotificationsOffOutlinedIcon from "@mui/icons-material/NotificationsOffOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import ChevronRightOutlinedIcon from "@mui/icons-material/ChevronRightOutlined";
import NotificationsNoneRoundedIcon from "@mui/icons-material/NotificationsNoneRounded";

import { useNavigate } from "react-router-dom";

const NotificationBell = ({
    notifications = [],
    total = 0,
    isLoading = false,
    error = null
}) => {

    const [anchorEl, setAnchorEl] = React.useState(null);

    const navigate = useNavigate();

    const open = Boolean(anchorEl);

    const handleOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleNotificationClick = (notification) => {
        handleClose();

        if (notification.target) {
            navigate(notification.target);
        }
    };

    const formatAmount = (amount) => {
        return Number(amount || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR"
        });
    };

    return (
        <>
            <Tooltip title="Notifications" arrow>
                <IconButton
                    onClick={handleOpen}
                    aria-label={`Notifications, ${total} pending`}
                    aria-expanded={open}
                    sx={{
                        width: 34,
                        height: 34,
                        color: "#333",
                        bgcolor: open ? "#f0f0f0" : "transparent",
                        transition: "all 0.2s ease",
                        "&:hover": {
                            bgcolor: "#f5f5f5",
                            color: "#111"
                        }
                    }}
                >
                    <Badge
                        variant="dot"
                        invisible={total === 0}
                        overlap="circular"
                        sx={{
                            "& .MuiBadge-badge": {
                                backgroundColor: "#EF4444",
                                width: 9,
                                height: 9,
                                minWidth: 9,
                                borderRadius: "50%",
                                border: "1.5px solid #fff",
                                top: 3,
                                right: 3
                            }
                        }}
                    >
                        <NotificationsNoneRoundedIcon
                            sx={{ fontSize: 25 }}
                        />
                    </Badge>
                </IconButton>
            </Tooltip>

            <Popover
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "right"
                }}
                transformOrigin={{
                    vertical: "top",
                    horizontal: "right"
                }}
                slotProps={{
                    paper: {
                        sx: {
                            mt: 1.5,
                            width: 380,
                            maxWidth: "calc(100vw - 24px)",
                            borderRadius: 3,
                            border: "1px solid",
                            borderColor: "divider",
                            boxShadow:
                                "0 12px 40px rgba(0,0,0,0.12)",
                            overflow: "hidden"
                        }
                    }
                }}
            >
                {/* Header */}

                <Box
                    sx={{
                        px: 2.5,
                        py: 2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between"
                    }}
                >
                    <Typography fontSize={17} fontWeight={700}>
                        Notifications
                    </Typography>

                    <Typography
                        fontSize={12}
                        color="text.secondary"
                    >
                        {total} pending
                    </Typography>
                </Box>

                <Divider />

                {/* Notification list */}

                <Box
                    sx={{
                        maxHeight: 400,
                        overflowY: "auto"
                    }}
                >
                    {isLoading && notifications.length === 0 ? (
                        <Box
                            sx={{
                                py: 5,
                                display: "flex",
                                justifyContent: "center"
                            }}
                        >
                            <CircularProgress size={24} />
                        </Box>
                    ) : error && notifications.length === 0 ? (
                        <Box sx={{ p: 3, textAlign: "center" }}>
                            <Typography
                                fontSize={13}
                                color="text.secondary"
                            >
                                Unable to load notifications
                            </Typography>
                        </Box>
                    ) : notifications.length === 0 ? (
                        <Box
                            sx={{
                                py: 5,
                                px: 2,
                                textAlign: "center"
                            }}
                        >
                            <NotificationsOffOutlinedIcon
                                sx={{
                                    fontSize: 42,
                                    color: "text.disabled",
                                    mb: 1
                                }}
                            />

                            <Typography
                                fontSize={14}
                                fontWeight={600}
                            >
                                You're all caught up!
                            </Typography>

                            <Typography
                                fontSize={12}
                                color="text.secondary"
                                mt={0.5}
                            >
                                No pending notifications
                            </Typography>
                        </Box>
                    ) : (
                        notifications.map((notification, index) => {

                            const isOverdue = notification.severity === "error";
                            const isUpcoming = notification.severity === "info";

                            const color = isOverdue
                                ? "#DC2626"
                                : isUpcoming
                                    ? "#2563EB"
                                    : "#D97706";

                            const backgroundColor = isOverdue
                                ? "#FEE2E2"
                                : isUpcoming
                                    ? "#DBEAFE"
                                    : "#FEF3C7";

                            const NotificationIcon = isOverdue
                                ? AccessTimeOutlinedIcon
                                : CalendarMonthOutlinedIcon;

                            return (
                                <React.Fragment key={notification.id}>
                                    <ButtonBase
                                        onClick={() =>
                                            handleNotificationClick(
                                                notification
                                            )
                                        }
                                        sx={{
                                            width: "100%",
                                            px: 2,
                                            py: 2,
                                            gap: 1.5,
                                            display: "flex",
                                            alignItems: "flex-start",
                                            textAlign: "left",
                                            "&:hover": {
                                                backgroundColor:
                                                    "action.hover"
                                            }
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                width: 42,
                                                height: 42,
                                                borderRadius: 2,
                                                flexShrink: 0,
                                                backgroundColor,
                                                color,
                                                display: "flex",
                                                alignItems: "center",
                                                justifyContent: "center"
                                            }}
                                        >
                                            <NotificationIcon
                                                fontSize="small"
                                            />
                                        </Box>

                                        <Box
                                            sx={{
                                                flex: 1,
                                                minWidth: 0
                                            }}
                                        >
                                            <Typography
                                                fontSize={14}
                                                fontWeight={600}
                                            >
                                                {notification.title}
                                            </Typography>

                                            <Typography
                                                fontSize={12}
                                                color="text.secondary"
                                                mt={0.5}
                                            >
                                                {notification.company}
                                                {" · "}
                                                {notification.message}
                                            </Typography>

                                            {notification.amount != null && (
                                                <Typography
                                                    fontSize={13}
                                                    fontWeight={600}
                                                    color={color}
                                                    mt={0.75}
                                                >
                                                    {formatAmount(
                                                        notification.amount
                                                    )}
                                                </Typography>
                                            )}
                                        </Box>

                                        <ChevronRightOutlinedIcon
                                            sx={{
                                                color: "text.disabled",
                                                fontSize: 19,
                                                alignSelf: "center"
                                            }}
                                        />
                                    </ButtonBase>

                                    {index < notifications.length - 1 && (
                                        <Divider />
                                    )}
                                </React.Fragment>
                            );
                        })
                    )}
                </Box>

                {notifications.length > 0 && (
                    <>
                        <Divider />

                        <Box sx={{ px: 2, py: 1.5 }}>
                            <Typography
                                fontSize={11}
                                color="text.secondary"
                                textAlign="center"
                            >
                                {error
                                    ? "Unable to refresh · Showing last available data"
                                    : "Notifications update automatically"}
                            </Typography>
                        </Box>
                    </>
                )}
            </Popover>
        </>
    );
};

export default NotificationBell;