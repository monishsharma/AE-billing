import React from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Box,
    Typography,
    Button,
    Divider,
    CircularProgress
} from "@mui/material";

import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import UndoIcon from "@mui/icons-material/Undo";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

import moment from "moment";
import { formatAmount } from "../constant";

const PaymentStatusDialog = ({
    paymentAction,
    isSubmitting,
    onClose,
    onConfirm
}) => {
    if (!paymentAction) return null;

    const { payment, status } = paymentAction;
    const isPdc = payment.status === "PDC_RECEIVED";
    const isCheque = payment.mode === "cheque";
    const invoiceCount = payment.invoices?.length || 0;
    const invoiceText =
        invoiceCount === 1
            ? "the associated invoice"
            : `all ${invoiceCount} associated invoices`;

    const isClearing = status === "CLEARED";
    const isRemoving = status === "REMOVE";

    const color = isRemoving
        ? "#DC2626"
        : isClearing
            ? "#15803D"
            : "#B45309";

    const bgColor = isRemoving
        ? "#FEF2F2"
        : isClearing
            ? "#F0FDF4"
            : "#FFFBEB";

    const title = isRemoving
        ? isPdc
            ? "Remove PDC payment?"
            : "Remove payment?"
        : isClearing
            ? "Mark cheque as cleared?"
            : "Revert payment to PDC?";

    const description = isRemoving
        ? isPdc
            ? `This PDC entry will be permanently removed and ${invoiceText} will be restored to unpaid status.`
            : `This payment will be permanently removed, the received payment totals will be updated, and ${invoiceText} will be restored to unpaid status.`
        : isClearing
            ? "Associated invoices will be marked as paid and the received amount will be updated."
            : "Associated invoices will be marked as unpaid and the payment will return to the PDC listing.";

    const buttonText = isRemoving
        ? isPdc
            ? "Remove PDC"
            : "Remove Payment"
        : isClearing
            ? "Mark as Cleared"
            : "Revert to PDC";

    const details = [
        {
            label: isCheque ? "Cheque Number" : "Reference Number",
            value: payment.referenceNo || "—"
        },
        {
            label: "Invoice Number",
            value: payment.invoices
                ?.map((invoice) => invoice.invoiceNo)
                .join(", ") || "—"
        },
        {
            label: isCheque ? "Cheque Date" : "Payment Date",
            value: payment.paymentDate
                ? moment.utc(payment.paymentDate).format("DD MMM YYYY")
                : "—"
        }
    ];

    return (
        <Dialog
            open={Boolean(paymentAction)}
            onClose={isSubmitting ? undefined : onClose}
            disableEscapeKeyDown={isSubmitting}
            maxWidth="xs"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: "16px",
                    p: 1
                }
            }}
        >
            <DialogTitle>
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5
                    }}
                >
                    <Box
                        sx={{
                            width: 44,
                            height: 44,
                            borderRadius: "12px",
                            bgcolor: bgColor,
                            color,
                            display: "grid",
                            placeItems: "center",
                            flexShrink: 0
                        }}
                    >
                        {isRemoving
                            ? <DeleteOutlineIcon />
                            : isClearing
                                ? <AccountBalanceOutlinedIcon />
                                : <UndoIcon />}
                    </Box>

                    <Typography
                        fontSize={18}
                        fontWeight={600}
                    >
                        {title}
                    </Typography>
                </Box>
            </DialogTitle>

            <DialogContent>
                <Box
                    sx={{
                        bgcolor: "#F8FAFC",
                        border: "1px solid #E2E8F0",
                        borderRadius: "12px",
                        p: 2
                    }}
                >
                    {details.map(({ label, value }) => (
                        <Box
                            key={label}
                            sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                gap: 2,
                                mb: 1.5
                            }}
                        >
                            <Typography
                                fontSize={13}
                                color="text.secondary"
                            >
                                {label}
                            </Typography>

                            <Typography
                                fontSize={13}
                                fontWeight={600}
                                textAlign="right"
                            >
                                {value}
                            </Typography>
                        </Box>
                    ))}

                    <Divider sx={{ my: 2 }} />

                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center"
                        }}
                    >
                        <Typography
                            fontSize={13}
                            color="text.secondary"
                        >
                            Payment Amount
                        </Typography>

                        <Typography
                            fontSize={22}
                            fontWeight={700}
                            color={color}
                        >
                            {formatAmount(payment.paymentAmount)}
                        </Typography>
                    </Box>
                </Box>

                <Typography
                    fontSize={13}
                    color="text.secondary"
                    sx={{
                        mt: 2,
                        lineHeight: 1.7
                    }}
                >
                    {description}
                </Typography>
            </DialogContent>

            <DialogActions
                sx={{
                    px: 3,
                    pb: 2,
                    gap: 1
                }}
            >
                <Button
                    onClick={onClose}
                    disabled={isSubmitting}
                    sx={{
                        textTransform: "none",
                        color: "text.secondary"
                    }}
                >
                    Cancel
                </Button>

                <Button
                    variant="contained"
                    onClick={onConfirm}
                    disabled={isSubmitting}
                    startIcon={
                        isSubmitting
                            ? <CircularProgress
                                size={16}
                                color="inherit"
                            />
                            : null
                    }
                    sx={{
                        bgcolor: color,
                        textTransform: "none",
                        borderRadius: "8px",
                        boxShadow: "none",
                        px: 2,
                        "&:hover": {
                            bgcolor: color,
                            boxShadow: "none",
                            filter: "brightness(0.9)"
                        }
                    }}
                >
                    {isSubmitting
                        ? isRemoving ? "Removing..." : "Updating..."
                        : buttonText}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default PaymentStatusDialog;