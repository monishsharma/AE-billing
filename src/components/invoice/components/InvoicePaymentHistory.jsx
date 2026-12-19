import React, { useEffect, useState } from "react";
import {
    Box,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Typography,
    CircularProgress,
    Alert
} from "@mui/material";
import PaymentHistoryCard from "./PaymentHistoryCard";

const InvoicePaymentHistory = ({
    open,
    onClose,
    invoice,
    getInvoicePaymentsConnect
}) => {
    const [payments, setPayments] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open || !invoice?._id) return;

        let active = true;

        setPayments([]);
        setError("");
        setIsLoading(true);

        getInvoicePaymentsConnect(invoice?._id)
            .then((res) => {
                if (active) {
                    setPayments(res.payments || []);
                }
            })
            .catch((err) => {
                if (active) {
                    setError(
                        err.response?.data?.error ||
                        err.error ||
                        "Failed to fetch payment details"
                    );
                }
            })
            .finally(() => {
                if (active) {
                    setIsLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [open, invoice?._id, getInvoicePaymentsConnect]);

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
        >
            <DialogTitle>
                <Typography fontWeight={600} fontSize={20}>
                    Payment Details
                </Typography>

                <Box sx={{ display: "grid", gap: 2 }}>
                    {payments.map((payment) => (
                        <PaymentHistoryCard
                            key={payment._id}
                            payment={payment}
                            invoiceId={invoice?._id}
                        />
                    ))}
                </Box>
            </DialogTitle>

            <DialogContent dividers>
                {isLoading ? (
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            py: 5
                        }}
                    >
                        <CircularProgress size={28} />
                    </Box>
                ) : error ? (
                    <Alert severity="error">
                        {error}
                    </Alert>
                ) : !payments.length ? (
                    <Alert severity="info">
                        No payment records available for this invoice.
                    </Alert>
                ) : (
                    <Typography>
                        {payments.length} payment record(s) found
                    </Typography>
                )}
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default InvoicePaymentHistory;