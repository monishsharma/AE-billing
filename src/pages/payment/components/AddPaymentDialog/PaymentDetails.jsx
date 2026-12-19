import React from "react";

import {
    Box,
    Typography,
    TextField,
    ButtonBase
} from "@mui/material";

import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";

import { COMPANY_TYPE } from "../../../../constants/app-constant";

import moment from "moment";

const SelectionCard = ({
    title,
    description,
    icon: Icon,
    selected,
    disabled = false,
    onClick,
    iconColor = "text.secondary"
}) => (
    <ButtonBase
        disabled={disabled}
        onClick={onClick}
        aria-pressed={selected}
        sx={{
            width: "100%",
            border: "1px solid",
            borderColor: selected ? "#18181B" : "#E2E8F0",
            bgcolor: selected ? "#F8FAFC" : "background.paper",
            borderRadius: 2,
            p: 1.75,
            textAlign: "left",
            display: "flex",
            alignItems: "flex-start",
            gap: 1.5,
            transition: "all 0.15s ease",
            opacity: disabled ? 0.45 : 1,
            "&:hover": {
                bgcolor: "#F8FAFC"
            }
        }}
    >
        <Icon sx={{ fontSize: 22, color: iconColor }} />

        <Box sx={{ flex: 1 }}>
            <Typography fontSize={13} fontWeight={600}>
                {title}
            </Typography>

            {description && (
                <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", mt: 0.5 }}
                >
                    {description}
                </Typography>
            )}
        </Box>

        {selected ? (
            <CheckCircleOutlineIcon
                sx={{ fontSize: 20, color: "text.primary" }}
            />
        ) : (
            <RadioButtonUncheckedIcon
                sx={{ fontSize: 20, color: "text.disabled" }}
            />
        )}
    </ButtonBase>
);

const PaymentDetails = ({
    company,
    paymentDetails,
    setPaymentDetails
}) => {
    const {
        mode,
        paymentDate,
        referenceNo,
        status
    } = paymentDetails;

    const today = moment().format("YYYY-MM-DD");

    const isCompanyAshok = company === COMPANY_TYPE.ASHOK;
    const isCheque = mode === "cheque";
    const isFutureDate = Boolean(paymentDate) && paymentDate > today;
    const isPdc = status === "PDC_RECEIVED";

    const handleModeChange = (newMode) => {
        if (newMode === mode) return;

        setPaymentDetails((prev) => ({
            ...prev,
            mode: newMode,
            paymentDate: today,
            referenceNo: "",
            status: "CLEARED"
        }));
    };

    const handleDateChange = (event) => {
        const date = event.target.value;

        setPaymentDetails((prev) => ({
            ...prev,
            paymentDate: date,
            status:
                prev.mode === "cheque" && date > today
                    ? "PDC_RECEIVED"
                    : "CLEARED"
        }));
    };

    const handleStatusChange = (newStatus) => {
        if (newStatus === "CLEARED" && isFutureDate) {
            return;
        }

        setPaymentDetails((prev) => ({
            ...prev,
            status: newStatus
        }));
    };

    return (
        <Box sx={{ mt: 3 }}>
            <Typography
                fontSize={14}
                fontWeight={700}
                mb={1.5}
            >
                Transaction Details
            </Typography>

            {/* Payment Method */}

            <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mb: 1 }}
            >
                Payment Method
            </Typography>

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: isCompanyAshok ? "1fr" : "1fr 1fr"
                    },
                    gap: 1.5
                }}
            >
                <SelectionCard
                    title="Bank Transfer"
                    icon={AccountBalanceOutlinedIcon}
                    selected={mode === "bank_transfer"}
                    onClick={() => handleModeChange("bank_transfer")}
                />

                {!isCompanyAshok && (
                    <SelectionCard
                        title="Cheque"
                        icon={PaymentsOutlinedIcon}
                        selected={isCheque}
                        onClick={() => handleModeChange("cheque")}
                    />
                )}
            </Box>

            {/* Date and Reference */}

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "1fr 1fr"
                    },
                    gap: 2,
                    mt: 2.5
                }}
            >
                <TextField
                    fullWidth
                    required
                    size="small"
                    type="date"
                    label={isCheque ? "Cheque Date" : "Payment Date"}
                    value={paymentDate}
                    onChange={handleDateChange}
                    InputLabelProps={{ shrink: true }}
                    inputProps={{
                        max: isCheque ? undefined : today
                    }}
                    error={
                        !paymentDate ||
                        (!isCheque && isFutureDate)
                    }
                />

                <TextField
                    fullWidth
                    size="small"
                    required={isCheque}
                    label={
                        isCheque
                            ? "Cheque Number"
                            : "UTR / Reference No."
                    }
                    value={referenceNo}
                    onChange={(e) =>
                        setPaymentDetails((prev) => ({
                            ...prev,
                            referenceNo: e.target.value
                        }))
                    }
                />
            </Box>

            {/* Cheque Status */}

            {isCheque && (
                <Box sx={{ mt: 2.5 }}>
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: "block", mb: 1 }}
                    >
                        Cheque Status
                    </Typography>

                    <Box
                        sx={{
                            display: "grid",
                            gridTemplateColumns: {
                                xs: "1fr",
                                sm: "1fr 1fr"
                            },
                            gap: 1.5
                        }}
                    >
                        <SelectionCard
                            title="PDC Received"
                            description="Cheque received, funds not cleared"
                            icon={ScheduleOutlinedIcon}
                            iconColor="warning.main"
                            selected={isPdc}
                            onClick={() =>
                                handleStatusChange("PDC_RECEIVED")
                            }
                        />

                        <SelectionCard
                            title="Cleared"
                            description={
                                isFutureDate
                                    ? "Future-dated cheque"
                                    : "Funds credited to bank account"
                            }
                            icon={CheckCircleOutlineIcon}
                            iconColor="success.main"
                            selected={status === "CLEARED"}
                            disabled={isFutureDate}
                            onClick={() =>
                                handleStatusChange("CLEARED")
                            }
                        />
                    </Box>
                </Box>
            )}

            {/* Status Information */}

            <Box
                sx={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 1.25,
                    bgcolor: "#F8FAFC",
                    borderRadius: 2,
                    p: 1.5,
                    mt: 2
                }}
            >
                <InfoOutlinedIcon
                    sx={{
                        fontSize: 19,
                        color: "text.secondary",
                        mt: 0.25
                    }}
                />

                <Box>
                    <Typography fontSize={12} fontWeight={600}>
                        {isPdc
                            ? "Invoices will remain unpaid"
                            : "Invoices will be marked as paid"}
                    </Typography>

                    <Typography
                        variant="caption"
                        color="text.secondary"
                    >
                        {isPdc
                            ? "Payment will appear in the PDC tab until manually cleared."
                            : "Payment will be recorded as a cleared transaction."}
                    </Typography>
                </Box>
            </Box>
        </Box>
    );
};

export default PaymentDetails;