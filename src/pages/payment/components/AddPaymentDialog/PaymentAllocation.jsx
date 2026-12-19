import React from "react";

import {
    Box,
    Typography,
    TextField,
    InputAdornment,
    Divider
} from "@mui/material";

import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";

const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });

const roundAmount = (amount) =>
    Math.round(amount * 100) / 100;

const PaymentAllocation = ({
    selectedInvoices = [],
    allocations,
    setAllocations
}) => {
    const allocationRows = selectedInvoices.map((invoice) => {
        const invoiceAmount = Number(
            invoice.goodsDescription?.Total || 0
        );

        const receivedValue =
            allocations[invoice._id] ?? invoiceAmount;

        const receivedAmount = Number(receivedValue);

        const invalid =
            !Number.isFinite(receivedAmount) ||
            receivedAmount <= 0 ||
            receivedAmount > invoiceAmount ||
            roundAmount(receivedAmount) !== receivedAmount;

        const tdsAmount = invalid
            ? 0
            : roundAmount(invoiceAmount - receivedAmount);

        return {
            invoice,
            invoiceAmount,
            receivedValue,
            receivedAmount,
            tdsAmount,
            invalid
        };
    });

    const totals = allocationRows.reduce(
        (acc, row) => ({
            invoiceAmount:
                acc.invoiceAmount + row.invoiceAmount,
            receivedAmount:
                acc.receivedAmount +
                (row.invalid ? 0 : row.receivedAmount),
            tdsAmount:
                acc.tdsAmount + row.tdsAmount
        }),
        {
            invoiceAmount: 0,
            receivedAmount: 0,
            tdsAmount: 0
        }
    );

    const hasInvalidAllocation = allocationRows.some(
        (row) => row.invalid
    );

    const handleAmountChange = (invoiceId, value) => {
        setAllocations((prev) => ({
            ...prev,
            [invoiceId]: value
        }));
    };

    if (!selectedInvoices.length) return null;

    return (
        <Box sx={{ mt: 3 }}>
            {/* Section Header */}

            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 1.5
                }}
            >
                <Typography fontSize={14} fontWeight={700}>
                    Payment Allocation
                </Typography>

                <Typography
                    variant="caption"
                    color="text.secondary"
                >
                    {selectedInvoices.length} invoice(s)
                </Typography>
            </Box>

            {/* Invoice Cards */}

            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.5
                }}
            >
                {allocationRows.map((row) => (
                    <Box
                        key={row.invoice._id}
                        sx={{
                            border: "1px solid",
                            borderColor: row.invalid
                                ? "error.main"
                                : "#E2E8F0",
                            borderRadius: 2,
                            p: 2
                        }}
                    >
                        {/* Invoice Header */}

                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 2,
                                mb: 2
                            }}
                        >
                            <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 1.25
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 36,
                                        height: 36,
                                        borderRadius: 1.5,
                                        bgcolor: "#F4F4F5",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center"
                                    }}
                                >
                                    <ReceiptLongOutlinedIcon
                                        sx={{
                                            fontSize: 20,
                                            color: "text.secondary"
                                        }}
                                    />
                                </Box>

                                <Box>
                                    <Typography
                                        fontSize={13}
                                        fontWeight={600}
                                    >
                                        {row.invoice.invoiceDetail?.invoiceNO}
                                    </Typography>

                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                    >
                                        Invoice amount
                                    </Typography>
                                </Box>
                            </Box>

                            <Typography
                                fontSize={16}
                                fontWeight={700}
                            >
                                {formatAmount(row.invoiceAmount)}
                            </Typography>
                        </Box>

                        {/* Allocation Fields */}

                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: {
                                    xs: "1fr",
                                    sm: "1fr 1fr"
                                },
                                gap: 2
                            }}
                        >
                            <TextField
                                fullWidth
                                size="small"
                                type="number"
                                label="Amount Received"
                                value={row.receivedValue}
                                error={row.invalid}
                                helperText={
                                    row.invalid
                                        ? "Enter a valid amount up to the invoice total (max 2 decimals)"
                                        : ""
                                }
                                onChange={(e) =>
                                    handleAmountChange(
                                        row.invoice._id,
                                        e.target.value
                                    )
                                }
                                inputProps={{
                                    min: 0.01,
                                    max: row.invoiceAmount,
                                    step: 0.01
                                }}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            ₹
                                        </InputAdornment>
                                    )
                                }}
                            />

                            <TextField
                                fullWidth
                                size="small"
                                label="TDS Deduction"
                                value={
                                    row.invalid
                                        ? ""
                                        : row.tdsAmount.toFixed(2)
                                }
                                InputProps={{
                                    readOnly: true,
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            ₹
                                        </InputAdornment>
                                    ),
                                    endAdornment: (
                                        <InputAdornment position="end">
                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                            >
                                                Auto
                                            </Typography>
                                        </InputAdornment>
                                    )
                                }}
                                sx={{
                                    "& .MuiOutlinedInput-root": {
                                        bgcolor: "#F8FAFC"
                                    }
                                }}
                            />
                        </Box>
                    </Box>
                ))}
            </Box>

            {/* Payment Summary */}

            <Box
                sx={{
                    bgcolor: "#F8FAFC",
                    border: "1px solid #E2E8F0",
                    borderRadius: 2,
                    p: 2,
                    mt: 2
                }}
            >
                <Typography
                    fontSize={13}
                    fontWeight={700}
                    mb={1.5}
                >
                    Payment Summary
                </Typography>

                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mb: 1
                    }}
                >
                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                        Invoice Value
                    </Typography>

                    <Typography fontSize={14} fontWeight={500}>
                        {formatAmount(totals.invoiceAmount)}
                    </Typography>
                </Box>

                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between"
                    }}
                >
                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >
                        TDS Deduction
                    </Typography>

                    <Typography fontSize={14} fontWeight={500}>
                        {hasInvalidAllocation
                            ? "—"
                            : formatAmount(totals.tdsAmount)}
                    </Typography>
                </Box>

                <Divider sx={{ my: 1.5 }} />

                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between"
                    }}
                >
                    <Typography fontSize={14} fontWeight={600}>
                        Net Payment Amount
                    </Typography>

                    <Typography fontSize={23} fontWeight={700}>
                        {hasInvalidAllocation
                            ? "—"
                            : formatAmount(totals.receivedAmount)}
                    </Typography>
                </Box>
            </Box>
        </Box>
    );
};

export default PaymentAllocation;