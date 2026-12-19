import React, { useEffect, useState } from "react";

import {
    Box,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Typography,
    IconButton,
    Autocomplete,
    TextField,
    MenuItem
} from "@mui/material";
import moment from "moment";
import CloseIcon from "@mui/icons-material/Close";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import { preparePaymentPayload } from "./constant";
import { COMPANY_TYPE } from "../../../../constants/app-constant";
import { Alert, CircularProgress } from "@mui/material";
import InvoiceSelection from "./InvoiceSelection";
import PaymentAllocation from "./PaymentAllocation";
import PaymentDetails from "./PaymentDetails";
import PaymentStepper from "./PaymentStepper";

const getInitialPaymentDetails = () => ({
    mode: "bank_transfer",
    paymentDate: moment().format("YYYY-MM-DD"),
    referenceNo: "",
    status: "CLEARED"
});

const AddPaymentDialog = ({
    open,
    onClose,
    company,
    setSnackbar,
    onSuccess,
    vendorsList = [],
    getInvoiceListConnect,
    makePaymentEntryConnect
}) => {
    const [activeStep, setActiveStep] = useState(0);

    const [selectedCompany, setSelectedCompany] = useState(company);
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    const [invoices, setInvoices] = useState([]);
    const [selectedInvoices, setSelectedInvoices] = useState([]);
    const [isInvoicesLoading, setIsInvoicesLoading] = useState(false);
    const [invoiceError, setInvoiceError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    const [allocations, setAllocations] = useState({});
    const [paymentDetails, setPaymentDetails] = useState(
        getInitialPaymentDetails
    );

    const filteredCustomers = vendorsList.filter(
        (vendor) => vendor.type === selectedCompany
    );


    const selectedTotal = selectedInvoices.reduce(
        (sum, invoice) =>
            sum + Number(invoice.goodsDescription?.Total || 0),
        0
    );



    const formatAmount = (amount) =>
        Number(amount || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        });

    useEffect(() => {
        if (open) {
            setSelectedCompany(company);
            setSelectedCustomer(null);
            setActiveStep(0);
        }
    }, [open, company]);

    useEffect(() => {
        setInvoices([]);
        setSelectedInvoices([]);
        setAllocations({});
        setInvoiceError("");

        if (
            !open ||
            !selectedCompany ||
            !selectedCustomer ||
            selectedCustomer.type !== selectedCompany
        ) {
            setIsInvoicesLoading(false);
            return;
        }

        let active = true;

        setIsInvoicesLoading(true);

        getInvoiceListConnect({
            company: selectedCompany,
            customerId: selectedCustomer._id,
            eligibleForPayment: true
        })
            .then((res) => {
                if (active) {
                    setInvoices(res.data || []);
                }
            })
            .catch((err) => {
                if (active) {
                    setInvoiceError(
                        err.response?.data?.error ||
                        err.error ||
                        "Failed to fetch invoices"
                    );
                }
            })
            .finally(() => {
                if (active) {
                    setIsInvoicesLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [
        open,
        selectedCompany,
        selectedCustomer,
    ]);

    const resetInvoiceSelection = () => {
        setInvoices([]);
        setSelectedInvoices([]);
        setAllocations({});
        setInvoiceError("");
    };

    const handleCompanyChange = (event) => {
        setSelectedCompany(event.target.value);
        setSelectedCustomer(null);
        setPaymentDetails(getInitialPaymentDetails());

        resetInvoiceSelection();
    };

    const handleCustomerChange = (_, value) => {
        setSelectedCustomer(value);
        setPaymentDetails(getInitialPaymentDetails());
        const customerBranches = value?.plantRows || [];

        resetInvoiceSelection();
    };


    const handleClose = () => {
        setActiveStep(0);
        setSelectedCustomer(null);
        setIsInvoicesLoading(false);
        setSubmitError("");
        resetInvoiceSelection();

        onClose();
    };

    const canContinue =
        Boolean(selectedCustomer) &&
        selectedInvoices.length > 0 &&
        !isInvoicesLoading &&
        !invoiceError;

    const paymentValidation = preparePaymentPayload({
        company: selectedCompany,
        selectedInvoices,
        allocations,
        paymentDetails
    });

    const canSave =
        activeStep === 1 &&
        canContinue &&
        paymentValidation.valid;

    const handleSavePayment = async () => {
        if (!canSave || isSubmitting) return;

        setIsSubmitting(true);
        setSubmitError("");

        try {
            await makePaymentEntryConnect(
                paymentValidation.payload
            );

            setSnackbar({
                open: true,
                message:
                    paymentDetails.status === "PDC_RECEIVED"
                        ? "PDC cheque recorded successfully"
                        : "Payment recorded successfully",
                severity: "success"
            });
            onSuccess?.();
            handleClose();

        } catch (error) {
            const message =
                error.response?.data?.error ||
                error.response?.data?.message ||
                error.error ||
                error.message ||
                "Failed to record payment";

            setSubmitError(message);

        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={isSubmitting ? undefined : handleClose}
            disableEscapeKeyDown={isSubmitting}
            fullWidth
            maxWidth="md"
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    overflow: "hidden"
                }
            }}
        >
            {/* Header */}

            <DialogTitle
                sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    px: 3,
                    py: 2.5
                }}
            >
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
                            borderRadius: 2,
                            bgcolor: "#F4F4F5",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                        }}
                    >
                        <AccountBalanceWalletOutlinedIcon />
                    </Box>

                    <Box>
                        <Typography
                            variant="h6"
                            fontWeight={700}
                            lineHeight={1.4}
                        >
                            Record Payment
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            Receive payment against outstanding invoices
                        </Typography>
                    </Box>
                </Box>

                <IconButton
                    onClick={handleClose}
                    size="small"
                    aria-label="Close payment dialog"
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            {/* Stepper */}

            <PaymentStepper
                activeStep={activeStep}
                selectedCount={selectedInvoices.length}
                totalAmount={selectedTotal}
                onStepChange={(step) => {
                    if (!isSubmitting) {
                        setActiveStep(step);
                    }
                }}
            />

            {/* Content */}

            <DialogContent
                dividers
                sx={{
                    height: {
                        xs: "50vh",
                        sm: "min(480px, 55vh)"
                    },
                    overflowY: "auto",
                    px: 3,
                    py: 2.5
                }}
            >
                {/* STEP 1 — Select Invoices */}

                {activeStep === 0 && (
                    <>
                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: {
                                    xs: "1fr",
                                    sm: "1fr  1fr"
                                },
                                gap: 2
                            }}
                        >
                            <TextField
                                select
                                fullWidth
                                size="small"
                                label="Company"
                                value={selectedCompany || ""}
                                onChange={handleCompanyChange}
                            >
                                <MenuItem value={COMPANY_TYPE.ASHOK}>
                                    {COMPANY_TYPE.ASHOK}
                                </MenuItem>

                                <MenuItem value={COMPANY_TYPE.PADMA}>
                                    {COMPANY_TYPE.PADMA}
                                </MenuItem>
                            </TextField>

                            <Autocomplete
                                size="small"
                                options={filteredCustomers}
                                value={selectedCustomer}
                                onChange={handleCustomerChange}
                                disabled={!selectedCompany}
                                getOptionLabel={(option) =>
                                    option.label || ""
                                }
                                isOptionEqualToValue={(option, value) =>
                                    option._id === value._id
                                }
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Customer"
                                    />
                                )}
                            />

                        </Box>

                        {selectedCustomer ? (
                            <InvoiceSelection
                                key={`${selectedCompany}-${selectedCustomer._id}`}
                                invoices={invoices}
                                selectedInvoices={selectedInvoices}
                                setSelectedInvoices={setSelectedInvoices}
                                isLoading={isInvoicesLoading}
                                error={invoiceError}
                                selectedCustomer={selectedCustomer}
                            />
                        ) : (
                            <Box
                                sx={{
                                    mt: 3,
                                    py: 6,
                                    px: 2,
                                    border: "1px dashed #D4D4D8",
                                    borderRadius: 2,
                                    textAlign: "center"
                                }}
                            >
                                <Typography
                                    fontSize={14}
                                    fontWeight={600}
                                >
                                    Select customer and branch
                                </Typography>

                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{ mt: 0.5 }}
                                >
                                    Outstanding invoices will appear here
                                </Typography>
                            </Box>
                        )}
                    </>
                )}

                {/* STEP 2 — Record Payment */}

                {activeStep === 1 && (
                    <>
                        {/* Customer Summary */}

                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                flexWrap: "wrap",
                                gap: 2,
                                bgcolor: "#F8FAFC",
                                border: "1px solid #E2E8F0",
                                borderRadius: 2,
                                p: 2
                            }}
                        >
                            <Box>
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                >
                                    Receiving payment from
                                </Typography>

                                <Typography
                                    fontSize={15}
                                    fontWeight={700}
                                >
                                    {selectedCustomer?.label}
                                </Typography>

                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                >
                                    {selectedCompany === COMPANY_TYPE.ASHOK
                                        ? "Ashok Enterprises"
                                        : "Padma Engineering Works"}
                                </Typography>
                            </Box>

                            <Box sx={{ textAlign: "right" }}>
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                >
                                    {selectedInvoices.length} invoice(s)
                                    selected
                                </Typography>

                                <Typography
                                    fontSize={18}
                                    fontWeight={700}
                                >
                                    {formatAmount(selectedTotal)}
                                </Typography>

                                <Button
                                    size="small"
                                    onClick={() => setActiveStep(0)}
                                    sx={{
                                        p: 0,
                                        minWidth: 0,
                                        fontSize: 12,
                                        textTransform: "none",
                                        textDecoration: "underline",
                                        color: "text.secondary"
                                    }}
                                >
                                    Edit selection
                                </Button>
                            </Box>
                        </Box>

                        {/* Transaction Details will be added here */}
                        <Box
                            component="fieldset"
                            disabled={isSubmitting}
                            sx={{ border: 0, p: 0, m: 0, minWidth: 0 }}
                        >
                            <PaymentDetails
                                company={selectedCompany}
                                paymentDetails={paymentDetails}
                                setPaymentDetails={setPaymentDetails}
                            />

                            <PaymentAllocation
                                selectedInvoices={selectedInvoices}
                                allocations={allocations}
                                setAllocations={setAllocations}
                            />
                        </Box>
                        {submitError && (
                            <Alert
                                severity="error"
                                sx={{ mt: 2 }}
                                onClose={() => setSubmitError("")}
                            >
                                {submitError}
                            </Alert>
                        )}
                    </>
                )}
            </DialogContent>

            {/* Footer */}

            <DialogActions
                sx={{
                    px: 3,
                    py: 2,
                    minHeight: 76,
                    boxSizing: "border-box",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 2
                }}
            >
                {activeStep === 0 ? (
                    <>
                        <Box>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                {selectedInvoices.length} invoice(s)
                                selected
                            </Typography>

                            <Typography
                                fontSize={22}
                                fontWeight={700}
                                lineHeight={1.3}
                            >
                                {formatAmount(selectedTotal)}
                            </Typography>
                        </Box>

                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1.5
                            }}
                        >
                            <Button
                                className="outlinedCustomBtn"
                                variant="outlined"
                                onClick={handleClose}
                            >
                                Cancel
                            </Button>

                            <Button
                                className="customBtn"
                                variant="contained"
                                endIcon={<ArrowForwardIcon />}
                                disabled={!canContinue}
                                onClick={() => setActiveStep(1)}
                            >
                                Continue
                            </Button>
                        </Box>
                    </>
                ) : (
                    <>
                        <Button
                            startIcon={<ArrowBackIcon />}
                            onClick={() => setActiveStep(0)}
                            sx={{
                                color: "text.secondary",
                                textTransform: "none"
                            }}
                        >
                            Back
                        </Button>

                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1.5,
                                flexWrap: "wrap"
                            }}
                        >

                            <Button
                                className="customBtn"
                                variant="contained"
                                disabled={!canSave || isSubmitting}
                                onClick={handleSavePayment}
                                startIcon={
                                    isSubmitting ? (
                                        <CircularProgress
                                            size={16}
                                            color="inherit"
                                        />
                                    ) : null
                                }
                            >
                                {isSubmitting ? "Saving..." : "Save Payment"}
                            </Button>
                        </Box>
                    </>
                )}
            </DialogActions>
        </Dialog>
    );
};

export default AddPaymentDialog;