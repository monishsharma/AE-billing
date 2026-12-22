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
    TableContainer,
    useMediaQuery,
    useTheme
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
    const theme = useTheme();

    const isMobile = useMediaQuery(
        theme.breakpoints.down("sm")
    );

    const payments = data?.payments || [];

    const [selectedPayment, setSelectedPayment] =
        React.useState(null);

    const summary = payments.reduce(
        (acc, payment) => ({
            received:
                acc.received + (payment.paymentAmount || 0),
            tds:
                acc.tds + (payment.tdsAmount || 0),
            settled:
                acc.settled + (payment.settledAmount || 0)
        }),
        { received: 0, tds: 0, settled: 0 }
    );

    const summaryCards = [
        {
            label: "Received",
            value: summary.received
        },
        {
            label: "TDS",
            value: summary.tds
        },
        {
            label: "Settled",
            value: summary.settled
        }
    ];

    return (
        <>
            <PaymentDetailsModal
                open={Boolean(selectedPayment)}
                onClose={() => setSelectedPayment(null)}
                payment={selectedPayment}
            />

            <Dialog
                open={open}
                onClose={onClose}
                fullWidth
                fullScreen={isMobile}
                maxWidth="lg"
                scroll="paper"
                aria-labelledby="import-details-title"
                slotProps={{
                    paper: {
                        sx: {
                            borderRadius: {
                                xs: 0,
                                sm: 3
                            },
                            maxHeight: {
                                xs: "100%",
                                sm: "90dvh"
                            },
                            overflow: "hidden"
                        }
                    }
                }}
            >
                {/* Dialog Header */}
                <DialogTitle
                    component="div"
                    sx={{
                        px: { xs: 2, sm: 3 },
                        py: 2
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "flex-start",
                            justifyContent: "space-between",
                            gap: 2
                        }}
                    >
                        <Box
                            sx={{
                                flex: 1,
                                minWidth: 0
                            }}
                        >
                            <Typography
                                id="import-details-title"
                                fontSize={{ xs: 17, sm: 18 }}
                                fontWeight={600}
                            >
                                Import Details
                            </Typography>

                            <Typography
                                sx={{
                                    fontSize: 12,
                                    color: "text.secondary",
                                    mt: 0.5,
                                    overflowWrap: "anywhere"
                                }}
                            >
                                {selectedImport?.fileName}
                            </Typography>
                        </Box>

                        <IconButton
                            onClick={onClose}
                            size="small"
                            aria-label="Close import details"
                            sx={{
                                flexShrink: 0,
                                bgcolor: "action.hover"
                            }}
                        >
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </Box>
                </DialogTitle>

                {/* Dialog Content */}
                <DialogContent
                    dividers
                    sx={{
                        px: { xs: 1.5, sm: 3 },
                        py: 2,
                        minWidth: 0,
                        overflowX: "hidden"
                    }}
                >
                    {loading ? (
                        <Box
                            display="flex"
                            justifyContent="center"
                            py={6}
                        >
                            <CircularProgress size={28} />
                        </Box>
                    ) : error ? (
                        <Alert severity="error">
                            {error}
                        </Alert>
                    ) : (
                        <>
                            {/* Upload Date */}
                            <Typography
                                fontSize={12}
                                color="text.secondary"
                                mb={2}
                            >
                                Uploaded on{" "}
                                {moment(selectedImport?.importedAt)
                                    .format("DD MMM YYYY, hh:mm A")}
                            </Typography>

                            {/* Summary Cards */}
                            <Box
                                sx={{
                                    display: "grid",
                                    gridTemplateColumns: {
                                        xs: "repeat(2, minmax(0, 1fr))",
                                        sm: "repeat(3, minmax(0, 1fr))"
                                    },
                                    gap: { xs: 1, sm: 2 },
                                    mb: { xs: 2, sm: 3 }
                                }}
                            >
                                {summaryCards.map((item) => (
                                    <Box
                                        key={item.label}
                                        sx={{
                                            minWidth: 0,
                                            border: "1px solid",
                                            borderColor: "divider",
                                            borderRadius: 2,
                                            p: { xs: 1.5, sm: 2 },

                                            ...(item.label === "Settled" && {
                                                gridColumn: {
                                                    xs: "1 / -1",
                                                    sm: "auto"
                                                }
                                            })
                                        }}
                                    >
                                        <Typography
                                            fontSize={{
                                                xs: 11,
                                                sm: 13
                                            }}
                                            color="text.secondary"
                                        >
                                            {item.label}
                                        </Typography>

                                        <Typography
                                            sx={{
                                                fontSize: {
                                                    xs: 17,
                                                    sm: 22
                                                },
                                                fontWeight: 600,
                                                mt: 0.5,
                                                overflowWrap: "anywhere",
                                                fontVariantNumeric:
                                                    "tabular-nums"
                                            }}
                                        >
                                            {formatAmount(item.value)}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>

                            {/* Payment Count */}
                            <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    flexWrap: "wrap",
                                    gap: 1,
                                    mb: 1.5
                                }}
                            >
                                <Typography
                                    fontSize={12}
                                    color="text.secondary"
                                >
                                    {payments.length} payments ·{" "}
                                    {selectedImport?.totalInvoices || 0}{" "}
                                    invoices
                                </Typography>

                                <Typography
                                    fontSize={12}
                                    color="text.secondary"
                                >
                                    {selectedImport?.skippedPaymentsCount || 0}{" "}
                                    skipped
                                </Typography>
                            </Box>

                            {/* Responsive Table */}
                            <TableContainer
                                sx={{
                                    width: "100%",
                                    maxWidth: "100%",
                                    maxHeight: {
                                        xs: "55dvh",
                                        sm: "50dvh"
                                    },
                                    overflow: "auto",
                                    border: "1px solid",
                                    borderColor: "divider",
                                    borderRadius: 2,
                                    scrollbarWidth: "thin",

                                    "&::-webkit-scrollbar": {
                                        height: 5,
                                        width: 5
                                    },

                                    "&::-webkit-scrollbar-thumb": {
                                        backgroundColor: "#CBD5E1",
                                        borderRadius: 10
                                    }
                                }}
                            >
                                <Table
                                    size="small"
                                    stickyHeader
                                    sx={{
                                        minWidth: 720,

                                        "& .MuiTableCell-root": {
                                            whiteSpace: "nowrap",
                                            fontSize: 12,
                                            px: { xs: 1.5, sm: 2 },
                                            py: 1.25
                                        },

                                        "& .MuiTableCell-head": {
                                            backgroundColor:
                                                "background.paper",
                                            fontWeight: 600,
                                            borderBottom: "1px solid",
                                            borderColor: "divider"
                                        },

                                        "& .MuiTableCell-body": {
                                            fontVariantNumeric:
                                                "tabular-nums"
                                        },

                                        "& .MuiTableRow-root:last-child td": {
                                            borderBottom: 0
                                        }
                                    }}
                                >
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>
                                                Payment Date
                                            </TableCell>

                                            <TableCell>
                                                Reference No.
                                            </TableCell>

                                            <TableCell align="center">
                                                Invoices
                                            </TableCell>

                                            <TableCell align="right">
                                                Received
                                            </TableCell>

                                            <TableCell align="right">
                                                TDS
                                            </TableCell>

                                            <TableCell align="right">
                                                Settled
                                            </TableCell>
                                        </TableRow>
                                    </TableHead>

                                    <TableBody>
                                        {payments.length === 0 ? (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={6}
                                                    align="center"
                                                    sx={{ py: 4 }}
                                                >
                                                    <Typography
                                                        fontSize={13}
                                                        color="text.secondary"
                                                    >
                                                        No payments found
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            payments.map((payment) => (
                                                <TableRow
                                                    key={payment._id}
                                                    hover
                                                >
                                                    <TableCell>
                                                        {payment.paymentDate
                                                            ? moment
                                                                .utc(payment.paymentDate)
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
                                                            onClick={() =>
                                                                setSelectedPayment(payment)
                                                            }
                                                            sx={{
                                                                textTransform: "none",
                                                                fontWeight: 600,
                                                                fontSize: 12,
                                                                whiteSpace: "nowrap"
                                                            }}
                                                        >
                                                            {payment.invoices?.length === 1
                                                                ? payment.invoices[0].invoiceNo
                                                                : `${payment.invoices?.length || 0} Invoices`}
                                                        </Button>
                                                    </TableCell>

                                                    <TableCell align="right">
                                                        {formatAmount(
                                                            payment.paymentAmount
                                                        )}
                                                    </TableCell>

                                                    <TableCell align="right">
                                                        {formatAmount(
                                                            payment.tdsAmount
                                                        )}
                                                    </TableCell>

                                                    <TableCell align="right">
                                                        {formatAmount(
                                                            payment.settledAmount
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>

                            {isMobile && payments.length > 0 && (
                                <Typography
                                    sx={{
                                        fontSize: 11,
                                        color: "text.secondary",
                                        textAlign: "center",
                                        mt: 1
                                    }}
                                >
                                    Swipe horizontally to view all columns
                                </Typography>
                            )}
                        </>
                    )}
                </DialogContent>

                {/* Dialog Footer */}
                <DialogActions
                    sx={{
                        px: { xs: 2, sm: 3 },
                        py: 1.5,
                        flexShrink: 0
                    }}
                >
                    <Button
                        onClick={onClose}
                        variant="contained"
                        fullWidth={isMobile}
                        sx={{
                            textTransform: "none",
                            minWidth: 100,
                            borderRadius: 1.5
                        }}
                    >
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default ImportDetailsDialog;