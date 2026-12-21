import React from "react";
import { Box, Typography, Chip, IconButton, Tooltip } from "@mui/material";

import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";

import moment from "moment";

export const getUploadHistoryColumns = ({ handleViewImport }) => [
    {
        field: "importedAt",
        headerName: "Uploaded On",
        width: 150,
        renderCell: ({ row }) => (
            <Box>
                <Typography fontSize={13} fontWeight={500}>
                    {moment(row.importedAt).format("DD MMM YYYY")}
                </Typography>

                <Typography fontSize={11} color="text.secondary">
                    {moment(row.importedAt).format("hh:mm A")}
                </Typography>
            </Box>
        )
    },
    {
        field: "fileName",
        headerName: "File Name",
        flex: 1,
        minWidth: 260,
        renderCell: ({ row }) => (
    <Box
        sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            height: "100%",
            width: "100%",
            minWidth: 0
        }}
    >
        <DescriptionOutlinedIcon
            sx={{
                color: "#15803D",
                fontSize: 22,
                flexShrink: 0
            }}
        />

        <Typography
            sx={{
                fontSize: 13,
                fontWeight: 500,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap"
            }}
        >
            {row.fileName}
        </Typography>
    </Box>
)
    },
    {
        field: "totalPayments",
        headerName: "Total Payments",
        width: 135,
        align: "center",
        headerAlign: "center"
    },
    {
        field: "newPaymentsCount",
        headerName: "New Payments",
        width: 135,
        align: "center",
        headerAlign: "center",
        renderCell: ({ row }) => (
            <Chip
                label={row.newPaymentsCount ?? 0}
                size="small"
                sx={{
                    bgcolor: "#F0FDF4",
                    color: "#15803D",
                    fontWeight: 600,
                    minWidth: 32
                }}
            />
        )
    },
    {
        field: "totalInvoices",
        headerName: "Invoices",
        width: 100,
        align: "center",
        headerAlign: "center"
    },
    {
        field: "skippedPaymentsCount",
        headerName: "Skipped",
        width: 100,
        align: "center",
        headerAlign: "center",
        renderCell: ({ row }) => (
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                    width: "100%"
                }}
                >
            <Typography
                fontSize={13}
                fontWeight={500}
                color={
                    row.skippedPaymentsCount > 0
                        ? "warning.main"
                        : "text.secondary"
                }
            >
                {row.skippedPaymentsCount ?? 0}
            </Typography>
            </Box>
        )
    },
    {
        field: "actions",
        headerName: "Action",
        width: 80,
        align: "center",
        headerAlign: "center",
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        renderCell: ({ row }) => (
            <Tooltip title="View imported payments" arrow>
                <IconButton
                    size="small"
                    sx={{ color: "#1976D2" }}
                    onClick={(e) => {
                        e.stopPropagation();
                        handleViewImport(row);
                    }}
                >
                    <VisibilityOutlinedIcon fontSize="small" />
                </IconButton>
            </Tooltip>
        )
    }
];