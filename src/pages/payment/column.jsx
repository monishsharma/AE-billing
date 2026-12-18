import React from "react";
import { Box, Typography, Button, Tooltip, IconButton } from "@mui/material";
import moment from "moment";
import { formatAmount, statusMap } from "./constant";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import UndoIcon from "@mui/icons-material/Undo";
import ScheduleIcon from "@mui/icons-material/Schedule";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import PaymentActionMenu from "./components/PaymentActionMenu";

export const getColumns = ({
    isCompanyAshok,
    vendorsList,
    handleViewPayment,
    handlePaymentStatusChange,
    isSubmitting ,
    handleRemovePayment
}) => [
    ...(!isCompanyAshok ? [{
    field: "actions",
    headerName: "Action",
    width: 75,
    align: "center",
    headerAlign: "center",
    sortable: false,
    filterable: false,
    disableColumnMenu: true,

    renderCell: ({ row }) => (
        <PaymentActionMenu
            payment={row}
            isSubmitting={isSubmitting}
            onStatusChange={handlePaymentStatusChange}
            onRemove={handleRemovePayment}
        />
    )
}] : []),
    {
        field: "paymentDate",
        headerName: isCompanyAshok
            ? "Payment Date"
            : "Payment / PDC Date",
        width: 150,
        renderCell: ({ row }) => {
            const date = row.paymentDate || row.legacyRecordedAt;

            return date ? moment.utc(date).format("DD MMM YYYY") : "—";
        }
    },
    {
        field: "customerId",
        headerName: "Customer",
        minWidth: 150,
        renderCell: ({ row }) => {
            const vendor = vendorsList.find(
                vendor => String(vendor._id) === String(row.customerId)
            );

            return vendor?.label || "—";
        }
    },
    {
        field: "referenceNo",
        headerName: "Reference No.",
        minWidth: 140,
        renderCell: ({ row }) => row.referenceNo || "—"
    },
    {
        field: "invoices",
        headerName: "Invoices",
        minWidth: 150,
        sortable: false,
        renderCell: ({ row }) => (
            <Button
                size="small"
                sx={{ textTransform: "none" }}
                onClick={(e) => {
                    e.stopPropagation();
                    handleViewPayment(row);
                }}
            >
                {row.invoices?.length === 1
                    ? row.invoices[0].invoiceNo
                    : `${row.invoices?.length || 0} invoices`}
            </Button>
        )
    },
    ...(!isCompanyAshok
        ? [
            {
                field: "mode",
                headerName: "Payment Mode",
                width: 100,
                renderCell: ({ row }) => {
                    const labels = {
                        cheque: "Cheque",
                        bank_transfer: "Bank Transfer"
                    };

                    return labels[row.mode] || "—";
                }
            }
        ]
        : []),
    {
        field: "paymentAmount",
        headerName: "Received",
        type: "number",
        width: 140,
        renderCell: ({ row }) => formatAmount(row.paymentAmount)
    },
    ...(isCompanyAshok
        ? [
            {
                field: "tdsAmount",
                headerName: "TDS",
                type: "number",
                width: 110,
                renderCell: ({ row }) => formatAmount(row.tdsAmount)
            },
        ]
        : []),

    {
        field: "settledAmount",
        headerName: "Settled Amount",
        type: "number",
        width: 150,
        renderCell: ({ row }) => formatAmount(row.settledAmount)
    },
    {
        field: "status",
        headerName: "Status",
        width: 150,
        renderCell: ({ row }) => {


            const status = statusMap[row.status] || {
                label: row.status || "Unknown",
                color: "#64748B"
            };

            return (
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        height: "100%"
                    }}
                >
                    <Box
                        sx={{
                            width: 8,
                            height: 8,
                            flexShrink: 0,
                            borderRadius: "50%",
                            bgcolor: status.color
                        }}
                    />

                    <Typography
                        sx={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: status.color
                        }}
                    >
                        {status.label}
                    </Typography>
                </Box>
            );
        }
    },
];