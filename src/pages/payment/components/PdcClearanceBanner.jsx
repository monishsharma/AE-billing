import React from "react";
import { Box, Typography, Button } from "@mui/material";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

const PdcClearanceBanner = ({ summary, onViewCheques }) => {
    const {
        dueChequeCount = 0,
        overdueChequeCount = 0,
        dueTodayCount = 0,
        totalDueForClearance = 0
    } = summary || {};

    if (!dueChequeCount) return null;

    const hasOverdue = overdueChequeCount > 0;

    const color = hasOverdue ? "#B91C1C" : "#B45309";
    const background = hasOverdue ? "#FEF2F2" : "#FFFBEB";
    const borderColor = hasOverdue ? "#FECACA" : "#FDE68A";

    const details = [
        overdueChequeCount > 0 && `${overdueChequeCount} overdue`,
        dueTodayCount > 0 && `${dueTodayCount} due today`,
        totalDueForClearance.toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        })
    ].filter(Boolean).join(" · ");

    return (
        <Box
            sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 1.5,
                px: 2,
                py: 1.5,
                mb: 2,
                border: `1px solid ${borderColor}`,
                borderRadius: 2,
                backgroundColor: background
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    minWidth: 0
                }}
            >
                <AccessTimeRoundedIcon
                    sx={{
                        color,
                        fontSize: 26,
                        flexShrink: 0
                    }}
                />

                <Box>
                    <Typography
                        sx={{
                            fontSize: 14,
                            fontWeight: 600,
                            color
                        }}
                    >
                        {dueChequeCount}{" "}
                        {dueChequeCount === 1 ? "cheque" : "cheques"}{" "}
                        pending clearance
                    </Typography>

                    <Typography
                        sx={{
                            fontSize: 12,
                            color,
                            mt: 0.25
                        }}
                    >
                        {details}
                    </Typography>
                </Box>
            </Box>

            <Button
                size="small"
                variant="outlined"
                onClick={onViewCheques}
                endIcon={<ArrowForwardRoundedIcon />}
                sx={{
                    color,
                    borderColor,
                    textTransform: "none",
                    fontWeight: 600,
                    borderRadius: 1.5,
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                    ml: { xs: "auto", sm: 0 },
                    "&:hover": {
                        borderColor: color,
                        backgroundColor: `${color}08`
                    }
                }}
            >
                View cheques
            </Button>
        </Box>
    );
};

export default PdcClearanceBanner;