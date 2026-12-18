import React from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Box,
    Typography,
    Button,
    IconButton,
    CircularProgress,
    Alert,
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    TableContainer
} from "@mui/material";
import PaymentDetailsModal from "../PaymentDetailsModal";
import CloseIcon from "@mui/icons-material/Close";
import moment from "moment";

import { formatAmount } from "../../constant";

const ImportDetailsDialog = ({
    open,
    onClose,
    selectedImport,
    data,
    loading,
    error
}) => {
    const payments = data?.payments || [];
    const [selectedPayment, setSelectedPayment] = React.useState(null);

    const summary = payments.reduce(
        (acc, payment) => ({
            received: acc.received + (payment.paymentAmount || 0),
            tds: acc.tds + (payment.tdsAmount || 0),
            settled: acc.settled + (payment.settledAmount || 0)
        }),
        { received: 0, tds: 0, settled: 0 }
    );

    return (
        <>
            <PaymentDetailsModal
                open={Boolean(selectedPayment)}
                onClose={() => setSelectedPayment(null)}
                payment={selectedPayment}
            />
            <Dialog open={open} onClose={onClose} fullWidth maxWidth="lg">
                <DialogTitle>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Box>
                            <Typography fontSize={18} fontWeight={600}>
                                Import Details
                            </Typography>

                            <Typography fontSize={13} color="text.secondary">
                                {selectedImport?.fileName}
                            </Typography>
                        </Box>

                        <IconButton onClick={onClose} size="small">
                            <CloseIcon />
                        </IconButton>
                    </Box>
                </DialogTitle>

                <DialogContent dividers>
                    {loading ? (
                        <Box display="flex" justifyContent="center" py={6}>
                            <CircularProgress size={28} />
                        </Box>
                    ) : error ? (
                        <Alert severity="error">{error}</Alert>
                    ) : (
                        <>
                            <Typography fontSize={12} color="text.secondary" mb={2}>
                                Uploaded on{" "}
                                {moment(selectedImport?.importedAt)
                                    .format("DD MMM YYYY, hh:mm A")}
                            </Typography>

                            <Box
                                display="grid"
                                gridTemplateColumns="repeat(3, 1fr)"
                                gap={2}
                                mb={3}
                            >
                                {[
                                    { label: "Received", value: summary.received },
                                    { label: "TDS", value: summary.tds },
                                    { label: "Settled", value: summary.settled }
                                ].map((item) => (
                                    <Box
                                        key={item.label}
                                        sx={{
                                            border: "1px solid",
                                            borderColor: "divider",
                                            borderRadius: 2,
                                            p: 2
                                        }}
                                    >
                                        <Typography fontSize={13} color="text.secondary">
                                            {item.label}
                                        </Typography>

                                        <Typography fontSize={22} fontWeight={600}>
                                            {formatAmount(item.value)}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>

                            <Box display="flex" justifyContent="space-between" mb={2}>
                                <Typography fontSize={13} color="text.secondary">
                                    {payments.length} payments ·{" "}
                                    {selectedImport?.totalInvoices || 0} invoices
                                </Typography>

                                <Typography fontSize={13} color="text.secondary">
                                    {selectedImport?.skippedPaymentsCount || 0} skipped
                                </Typography>
                            </Box>

                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Payment Date</TableCell>
                                            <TableCell>Reference No.</TableCell>
                                            <TableCell align="center">Invoices</TableCell>
                                            <TableCell align="right">Received</TableCell>
                                            <TableCell align="right">TDS</TableCell>
                                            <TableCell align="right">Settled</TableCell>
                                        </TableRow>
                                    </TableHead>

                                    <TableBody>
                                        {payments.map((payment) => (
                                            <TableRow key={payment._id} hover>
                                                <TableCell>
                                                    {payment.paymentDate
                                                        ? moment.utc(payment.paymentDate)
                                                            .format("DD MMM YYYY")
                                                        : "-"}
                                                </TableCell>

                                                <TableCell>
                                                    {payment.referenceNo || "-"}
                                                </TableCell>

                                                <TableCell align="center">
                                                    <Button
                                                        size="small"
                                                        variant="text"
                                                        onClick={() => setSelectedPayment(payment)}
                                                        sx={{
                                                            textTransform: "none",
                                                            fontWeight: 600,
                                                            fontSize: 12
                                                        }}
                                                    >
                                                        {payment.invoices?.length === 1
                                                            ? payment.invoices[0].invoiceNo
                                                            : `${payment.invoices?.length || 0} Invoices`}
                                                    </Button>
                                                </TableCell>

                                                <TableCell align="right">
                                                    {formatAmount(payment.paymentAmount)}
                                                </TableCell>

                                                <TableCell align="right">
                                                    {formatAmount(payment.tdsAmount)}
                                                </TableCell>

                                                <TableCell align="right">
                                                    {formatAmount(payment.settledAmount)}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </>
                    )}
                </DialogContent>

                <DialogActions>
                    <Button onClick={onClose} variant="contained">
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default ImportDetailsDialog;