import React, { useState } from "react";

import {
    Box,
    Typography,
    TextField,
    InputAdornment,
    Checkbox,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    CircularProgress,
    Alert
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import moment from "moment";
import { getBranchName } from "./constant";

const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });

const InvoiceSelection = ({
    invoices = [],
    selectedInvoices = [],
    setSelectedInvoices,
    isLoading,
    error,
    selectedCustomer
}) => {

    const customerName = selectedCustomer;
    const branches = selectedCustomer?.plantRows || [];
    const [search, setSearch] = useState("");

    const filteredInvoices = invoices.filter((invoice) =>
        (invoice.invoiceDetail?.invoiceNO || "")
            .toLowerCase()
            .includes(search.trim().toLowerCase())
    );

    const handleSelect = (invoice) => {
        setSelectedInvoices((prev) => {
            const exists = prev.some(
                (item) => item._id === invoice._id
            );

            return exists
                ? prev.filter((item) => item._id !== invoice._id)
                : [...prev, invoice];
        });
    };

    const totalAmount = selectedInvoices.reduce(
        (sum, invoice) =>
            sum + Number(invoice.goodsDescription?.Total || 0),
        0
    );

    return (
        <Box sx={{ mt: 3 }}>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 2,
                    mb: 1.5
                }}
            >
                <Box>
                    <Typography fontWeight={600} fontSize={14}>
                        Outstanding Invoices
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                        {invoices.length} invoices available
                    </Typography>
                </Box>

                <TextField
                    size="small"
                    placeholder="Search invoice..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon fontSize="small" />
                            </InputAdornment>
                        )
                    }}
                />
            </Box>

            {isLoading ? (
                <Box sx={{ py: 5, textAlign: "center" }}>
                    <CircularProgress size={26} />
                </Box>
            ) : error ? (
                <Alert severity="error">{error}</Alert>
            ) : (
                <TableContainer
                    sx={{
                        maxHeight: 280,
                        border: "1px solid #E2E8F0",
                        borderRadius: 2
                    }}
                >
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell padding="checkbox" />
                                <TableCell>Invoice No.</TableCell>
                                <TableCell>Invoice Date</TableCell>
                                <TableCell>Customer</TableCell>
                                <TableCell>Customer Branch</TableCell>
                                <TableCell align="right">
                                    Invoice Amount
                                </TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {filteredInvoices.map((invoice) => {
                                const checked = selectedInvoices.some(
                                    (item) => item._id === invoice._id
                                );

                                return (
                                    <TableRow
                                        key={invoice._id}
                                        hover
                                        selected={checked}
                                        onClick={() => handleSelect(invoice)}
                                        sx={{ cursor: "pointer" }}
                                    >
                                        <TableCell padding="checkbox">
                                            <Checkbox
                                                size="small"
                                                checked={checked}
                                                onClick={(e) =>
                                                    e.stopPropagation()
                                                }
                                                onChange={() =>
                                                    handleSelect(invoice)
                                                }
                                            />
                                        </TableCell>

                                        <TableCell>
                                            {invoice.invoiceDetail?.invoiceNO}
                                        </TableCell>

                                        <TableCell>
                                            {invoice.invoiceDate
                                                ? moment(invoice.invoiceDate)
                                                    .format("DD MMM YYYY")
                                                : "-"}
                                        </TableCell>

                                        <TableCell>
                                            {customerName?.label}
                                        </TableCell>

                                        <TableCell>
                                            {getBranchName(invoice, branches)}
                                        </TableCell>

                                        <TableCell align="right">
                                            {formatAmount(
                                                invoice.goodsDescription?.Total
                                            )}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}

                            {!filteredInvoices.length && (
                                <TableRow>
                                    <TableCell colSpan={6}>
                                        <Box
                                            sx={{
                                                py: 4,
                                                textAlign: "center",
                                                color: "text.secondary"
                                            }}
                                        >
                                            <ReceiptLongOutlinedIcon
                                                sx={{ fontSize: 32, mb: 1 }}
                                            />

                                            <Typography variant="body2">
                                                {search
                                                    ? "No matching invoices"
                                                    : "No outstanding invoices"}
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {selectedInvoices.length > 0 && (
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        bgcolor: "#F8FAFC",
                        borderRadius: 2,
                        p: 1.5,
                        mt: 1.5
                    }}
                >
                    <Typography variant="body2" fontWeight={500}>
                        {selectedInvoices.length} invoice(s) selected
                    </Typography>

                    <Typography fontWeight={700}>
                        {formatAmount(totalAmount)}
                    </Typography>
                </Box>
            )}
        </Box>
    );
};

export default InvoiceSelection;