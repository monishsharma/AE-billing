import React, { useEffect, useState } from "react";

import {
    Box,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Typography,
    IconButton,
    InputAdornment,
    ToggleButton,
    ToggleButtonGroup,
    Divider,
    Chip,
    Alert,
    Radio,
    RadioGroup,
    FormControlLabel
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";

const paymentModes = [
    {
        value: "bank_transfer",
        label: "Bank Transfer",
        referenceLabel: "UTR / Transaction No.",
        icon: AccountBalanceOutlinedIcon
    },
    {
        value: "cheque",
        label: "Cheque",
        referenceLabel: "Cheque No.",
        icon: ReceiptLongOutlinedIcon
    },
    {
        value: "cash",
        label: "Cash",
        referenceLabel: null,
        icon: PaymentsOutlinedIcon
    }
];

const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });

const getToday = () => {
    const now = new Date();

    return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");
};

const PaymentConfirmationModal = ({
    paymentAmount,
    openPaymentModal,
    setPaymentAmount,
    selectedInvoice,
    isLoading,
    handlePaymentSubmit,
    handleClosePaymentModal
}) => {
    const [paymentDate, setPaymentDate] = useState("");
    const [paymentMode, setPaymentMode] = useState("");
    const [referenceNo, setReferenceNo] = useState("");
    const [paymentStatus, setPaymentStatus] = useState("CLEARED");
    const [errors, setErrors] = useState({});

    const invoiceAmount = Number(
        selectedInvoice?.goodsDescription?.Total || 0
    );

    const amount = Number(paymentAmount || 0);

    const tdsAmount = Math.max(
        0,
        Math.round((invoiceAmount - amount) * 100) / 100
    );

    const isCheque = paymentMode === "cheque";
    const isPDC = paymentStatus === "PDC_RECEIVED";

    const selectedPaymentMode = paymentModes.find(
        (mode) => mode.value === paymentMode
    );

    useEffect(() => {
        if (openPaymentModal && selectedInvoice) {
            setPaymentDate(getToday());
            setPaymentMode("");
            setReferenceNo("");
            setPaymentStatus("CLEARED");
            setErrors({});
        }
    }, [openPaymentModal, selectedInvoice]);

    const clearError = (field) => {
        setErrors((prev) => ({
            ...prev,
            [field]: ""
        }));
    };

    const validate = () => {
        const newErrors = {};

        if (!Number.isFinite(amount) || amount <= 0) {
            newErrors.paymentAmount =
                "Enter a valid payment amount";
        } else if (amount > invoiceAmount) {
            newErrors.paymentAmount =
                "Amount cannot exceed invoice amount";
        }

        if (!paymentDate) {
            newErrors.paymentDate = "Payment date is required";
        } else if (
            paymentStatus === "CLEARED" &&
            paymentDate > getToday()
        ) {
            newErrors.paymentDate =
                "Cleared payment cannot have a future date";
        }

        if (!paymentMode) {
            newErrors.paymentMode = "Select a payment mode";
        }

        if (isCheque && !referenceNo.trim()) {
            newErrors.referenceNo = "Cheque number is required";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (isLoading || !validate()) return;

        handlePaymentSubmit({
            company: selectedInvoice.company,
            paymentDate,
            mode: paymentMode,
            referenceNo: referenceNo.trim() || null,
            status: paymentStatus,

            invoices: [
                {
                    invoiceId: selectedInvoice._id,
                    allocatedAmount: amount,
                    tdsAmount
                }
            ]
        });
    };

    const handleModeChange = (_, value) => {
        if (!value) return;

        setPaymentMode(value);
        setReferenceNo("");

        setPaymentStatus(
            value === "cheque"
                ? "PDC_RECEIVED"
                : "CLEARED"
        );

        setErrors((prev) => ({
            ...prev,
            paymentMode: "",
            referenceNo: "",
            paymentDate: ""
        }));
    };

    const handleClose = () => {
        if (isLoading) return;

        setPaymentAmount("");
        setPaymentDate("");
        setPaymentMode("");
        setReferenceNo("");
        setPaymentStatus("CLEARED");
        setErrors({});

        handleClosePaymentModal();
    };

    return (
        <Dialog
            open={openPaymentModal}
            onClose={handleClose}
            fullWidth
            maxWidth="sm"
            disableEscapeKeyDown={isLoading}
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    maxWidth: 540
                }
            }}
        >
            {/* Header */}
            <DialogTitle
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    pb: 1
                }}
            >
                <Box>
                    <Typography variant="h6" fontWeight={700}>
                        Record Payment
                    </Typography>

                    <Typography
                        variant="body2"
                        fontWeight={500}
                        color="text.secondary"
                    >
                        {selectedInvoice?.invoiceDetail?.invoiceNO}
                    </Typography>
                </Box>

                <IconButton
                    onClick={handleClose}
                    disabled={isLoading}
                    aria-label="Close payment dialog"
                    size="small"
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <DialogContent dividers>

                {/* Payment Amount & Automatic TDS */}
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: {
                            xs: "1fr",
                            sm: "1fr 1fr"
                        },
                        gap: 2,
                        mb: 2
                    }}
                >
                    <TextField
                        fullWidth
                        label="Payment Amount"
                        type="number"
                        value={paymentAmount}
                        disabled={isLoading}
                        onChange={(e) => {
                            setPaymentAmount(e.target.value);
                            clearError("paymentAmount");
                        }}
                        error={Boolean(errors.paymentAmount)}
                        helperText={errors.paymentAmount}
                        inputProps={{
                            min: 0,
                            max: invoiceAmount,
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
                        label="TDS Deducted"
                        value={tdsAmount.toFixed(2)}
                        InputProps={{
                            readOnly: true,
                            startAdornment: (
                                <InputAdornment position="start">
                                    ₹
                                </InputAdornment>
                            )
                        }}
                        sx={{
                            "& .MuiOutlinedInput-root": {
                                bgcolor: "action.hover"
                            }
                        }}
                    />
                </Box>

                {/* Payment Mode */}
                <Typography
                    variant="body2"
                    fontWeight={600}
                    sx={{ mb: 1}}
                >
                    Payment Mode
                </Typography>

                <ToggleButtonGroup
                    exclusive
                    fullWidth
                    value={paymentMode}
                    onChange={handleModeChange}
                    disabled={isLoading}
                    sx={{
                        gap: 1.5,
                        mb: errors.paymentMode ? 0.5 : 3,

                        "& .MuiToggleButtonGroup-grouped": {
                            border: "1px solid",
                            borderColor: "divider",
                            borderRadius: "10px !important",
                            margin: "0 !important"
                        },

                        "& .MuiToggleButton-root": {
                            flex: 1,
                            flexDirection: "column",
                            gap: 1,
                            textTransform: "none"
                        },

                        "& .Mui-selected": {
                            borderColor: "text.primary",
                            bgcolor: "action.selected",
                            color: "text.primary"
                        }
                    }}
                >
                    {paymentModes.map((mode) => {
                        const Icon = mode.icon;

                        return (
                            <ToggleButton
                                key={mode.value}
                                value={mode.value}
                            >
                                <Icon fontSize="small" />

                                <Typography
                                    variant="caption"
                                    fontWeight={600}
                                >
                                    {mode.label}
                                </Typography>
                            </ToggleButton>
                        );
                    })}
                </ToggleButtonGroup>

                {errors.paymentMode && (
                    <Typography
                        variant="caption"
                        color="error"
                        sx={{ display: "block", mb: 2 }}
                    >
                        {errors.paymentMode}
                    </Typography>
                )}

                {/* Date & Reference Number */}
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns:
                            selectedPaymentMode?.referenceLabel
                                ? {
                                    xs: "1fr",
                                    sm: "1fr 1fr"
                                }
                                : "1fr",
                        gap: 2,
                        mb: 2
                    }}
                >
                    <TextField
                        fullWidth
                        // size="small"
                        type="date"
                        label={
                            isCheque
                                ? "Cheque Date"
                                : "Payment Date"
                        }
                        value={paymentDate}
                        disabled={isLoading}
                        onChange={(e) => {
                            setPaymentDate(e.target.value);
                            clearError("paymentDate");
                        }}
                        error={Boolean(errors.paymentDate)}
                        helperText={errors.paymentDate}
                        InputLabelProps={{
                            shrink: true
                        }}
                        inputProps={{
                            max: isPDC ? undefined : getToday()
                        }}
                    />

                    {selectedPaymentMode?.referenceLabel && (
                        <TextField
                            fullWidth
                            label={selectedPaymentMode.referenceLabel}
                            value={referenceNo}
                            disabled={isLoading}
                            onChange={(e) => {
                                setReferenceNo(e.target.value);
                                clearError("referenceNo");
                            }}
                            error={Boolean(errors.referenceNo)}
                            helperText={errors.referenceNo}
                        />
                    )}
                </Box>

                {/* Cheque Status */}
                {isCheque && (
                    <Box sx={{ mb: 2, width: "100%" }} >
                        <Typography
                            variant="body2"
                            fontWeight={600}
                        >
                            Cheque Status
                        </Typography>

                        <RadioGroup
                            row
                             sx={{
                                display: "grid",
                                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                                width: "100%",
                                gap: 1.5,
                                mt: 1,
                                mb: 1.5,
                            }}
                            fullWidth
                            value={paymentStatus}
                            onChange={(e) => {
                                setPaymentStatus(e.target.value);
                                clearError("paymentDate");
                            }}
                        >
                            <FormControlLabel
                                value="PDC_RECEIVED"
                                disabled={isLoading}
                                control={<Radio size="small" />}
                                label="PDC Cheque"
                            />

                            <FormControlLabel
                                value="CLEARED"
                                disabled={isLoading}
                                control={<Radio size="small" />}
                                label="Cleared Cheque"
                            />
                        </RadioGroup>

                        {isPDC && (
                            <Alert
                                severity="info"
                                sx={{
                                    borderRadius: 2,
                                    fontSize: "0.8rem"
                                }}
                            >
                                Invoice will remain unpaid until
                                the cheque is cleared.
                            </Alert>
                        )}
                    </Box>
                )}

            </DialogContent>

            {/* Footer */}
            <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
                <Button
                    variant="outlined"
                    fullWidth
                    onClick={handleClose}
                    disabled={isLoading}
                    className="outlinedCustomBtn"
                    sx={{ textTransform: "none" }}
                >
                    Cancel
                </Button>

                <Button
                    variant="contained"
                    fullWidth
                    onClick={handleSubmit}
                    disabled={
                        isLoading ||
                        !paymentMode ||
                        !Number.isFinite(amount) ||
                        amount <= 0 ||
                        amount > invoiceAmount
                    }
                    className="customBtn"
                    sx={{ textTransform: "none" }}
                >
                    {isLoading
                        ? "Saving..."
                        : isPDC
                            ? "Record Cheque"
                            : "Record Payment"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default PaymentConfirmationModal;