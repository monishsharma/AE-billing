import React from "react";
import {
    Box,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Typography,
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    Divider
} from "@mui/material";
import moment from "moment";
import { formatAmount } from "../constant";

const PaymentDetailsModal = ({ open, onClose, payment }) => {
    if (!payment) return null;

    const details = [
        {
            label: payment.paymentDate
                ? "Payment Date"
                : "Recorded Date",
            value: payment.paymentDate || payment.legacyRecordedAt
                ? moment.utc(
                    payment.paymentDate || payment.legacyRecordedAt
                ).format("DD MMM YYYY")
                : "—"
        },
        {
            label: "Reference No.",
            value: payment.referenceNo || "—"
        },
        {
            label: "Payment Amount",
            value: formatAmount(payment.paymentAmount)
        },
        {
            label: "Total TDS",
            value: formatAmount(payment.tdsAmount)
        }
    ];

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle fontWeight={600}>
                Payment Details
            </DialogTitle>

            <DialogContent dividers>
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "repeat(2, 1fr)",
                            sm: "repeat(4, 1fr)"
                        },
                        gap: 2,
                        mb: 3
                    }}
                >
                    {details.map(({ label, value }) => (
                        <Box key={label}>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                {label}
                            </Typography>

                            <Typography fontWeight={600}>
                                {value}
                            </Typography>
                        </Box>
                    ))}
                </Box>

                <Divider sx={{ mb: 2 }} />

                <Typography fontWeight={600} sx={{ mb: 1 }}>
                    Associated Invoices ({payment.invoices?.length || 0})
                </Typography>

                <Box sx={{ overflowX: "auto" }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Invoice No.</TableCell>
                                <TableCell align="right">Invoice Amount</TableCell>
                                <TableCell align="right">Received</TableCell>
                                <TableCell align="right">TDS</TableCell>
                                <TableCell align="right">Settled</TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {payment.invoices?.map((invoice) => (
                                <TableRow key={invoice.invoiceId}>
                                    <TableCell>{invoice.invoiceNo}</TableCell>

                                    <TableCell align="right">
                                        {formatAmount(invoice.invoiceAmount)}
                                    </TableCell>

                                    <TableCell align="right">
                                        {formatAmount(invoice.allocatedAmount)}
                                    </TableCell>

                                    <TableCell align="right">
                                        {formatAmount(invoice.tdsAmount)}
                                    </TableCell>

                                    <TableCell align="right">
                                        {formatAmount(invoice.settledAmount)}
                                    </TableCell>
                                </TableRow>
                            ))}

                            <TableRow sx={{ bgcolor: "#F8FAFC" }}>
                                <TableCell>
                                    <strong>Total</strong>
                                </TableCell>

                                <TableCell />

                                <TableCell align="right">
                                    <strong>{formatAmount(payment.paymentAmount)}</strong>
                                </TableCell>

                                <TableCell align="right">
                                    <strong>{formatAmount(payment.tdsAmount)}</strong>
                                </TableCell>

                                <TableCell align="right">
                                    <strong>{formatAmount(payment.settledAmount)}</strong>
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </Box>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>Close</Button>
            </DialogActions>
        </Dialog>
    );
};

export default PaymentDetailsModal;