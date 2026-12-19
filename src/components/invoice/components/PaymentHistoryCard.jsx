import React from "react";
import {
    Box,
    Typography,
    Chip,
    Divider
} from "@mui/material";
import moment from "moment";
import {
    PAYMENT_STATUS,
    PAYMENT_STATUS_LABEL,
    PAYMENT_STATUS_COLOR
} from "../../../constants/app-constant";

const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });

const PaymentHistoryCard = ({ payment, invoiceId }) => {
    const allocation = payment.invoices?.find(
        (item) => String(item.invoiceId) === String(invoiceId)
    );

    if (!allocation) return null;

    const isPdc = payment.status === PAYMENT_STATUS.PDC_RECEIVED;

    const paymentDate =
        payment.paymentDate || payment.legacyRecordedAt;

    const details = [
        {
            label: payment.paymentDate
                ? isPdc ? "Cheque Date" : "Payment Date"
                : "Recorded Date",
            value: paymentDate
                ? moment.utc(paymentDate).format("DD MMM YYYY")
                : "—"
        },
        {
            label: "Payment Mode",
            value: payment.mode === "cheque"
                ? "Cheque"
                : payment.mode === "bank_transfer"
                    ? "Bank Transfer"
                    : "—"
        },
        {
            label: "Reference No.",
            value: payment.referenceNo || "—"
        },
        {
            label: "Payment Source",
            value: payment.source === "IMPORT"
                ? "Excel Upload"
                : "Manual Entry"
        }
    ];

    return (
        <Box
            sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
                p: 2.5
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2.5
                }}
            >
                <Box>
                    <Typography
                        variant="caption"
                        color="text.secondary"
                    >
                        Invoice Amount
                    </Typography>

                    <Typography fontSize={26} fontWeight={700}>
                        {formatAmount(allocation.invoiceAmount)}
                    </Typography>
                </Box>

                <Chip
                    size="small"
                    variant="outlined"
                    label={PAYMENT_STATUS_LABEL[payment.status]}
                    color={PAYMENT_STATUS_COLOR[payment.status]}
                />
            </Box>

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, 1fr)",
                    gap: 1.5,
                    mb: 2.5
                }}
            >
                <Box
                    sx={{
                        bgcolor: isPdc ? "#FFF7ED" : "#F0FDF4",
                        borderRadius: 2,
                        p: 2
                    }}
                >
                    <Typography
                        variant="caption"
                        color="text.secondary"
                    >
                        {isPdc ? "Cheque Amount" : "Amount Received"}
                    </Typography>

                    <Typography
                        fontSize={20}
                        fontWeight={600}
                        color={isPdc ? "#B45309" : "#15803D"}
                    >
                        {formatAmount(allocation.allocatedAmount)}
                    </Typography>
                </Box>

                <Box
                    sx={{
                        bgcolor: "#F8FAFC",
                        borderRadius: 2,
                        p: 2
                    }}
                >
                    <Typography
                        variant="caption"
                        color="text.secondary"
                    >
                        TDS Deducted
                    </Typography>

                    <Typography fontSize={20} fontWeight={600}>
                        {formatAmount(allocation.tdsAmount)}
                    </Typography>
                </Box>
            </Box>

            {Number(allocation.adjustmentAmount) !== 0 &&
                Boolean(allocation.adjustmentAmount) && (
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            mb: 2
                        }}
                    >
                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            Adjustment
                        </Typography>

                        <Typography fontWeight={500}>
                            {formatAmount(allocation.adjustmentAmount)}
                        </Typography>
                    </Box>
                )}

            <Divider sx={{ mb: 2 }} />

            <Box sx={{ display: "grid", gap: 1.5 }}>
                {details.map(({ label, value }) => (
                    <Box
                        key={label}
                        sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            gap: 2
                        }}
                    >
                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            {label}
                        </Typography>

                        <Typography
                            variant="body2"
                            fontWeight={500}
                            textAlign="right"
                        >
                            {value}
                        </Typography>
                    </Box>
                ))}
            </Box>
        </Box>
    );
};

export default PaymentHistoryCard;