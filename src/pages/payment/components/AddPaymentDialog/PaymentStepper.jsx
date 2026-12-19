import React from "react";
import { Box, Typography } from "@mui/material";

import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

const PaymentStepper = ({
    activeStep,
    selectedCount = 0,
    totalAmount = 0,
    onStepChange
}) => {
    const steps = [
        {
            title: "Select invoices",
            description:
                activeStep > 0
                    ? `${selectedCount} selected · ₹${totalAmount.toLocaleString("en-IN")}`
                    : "Customer & outstanding bills",
            icon: ReceiptLongOutlinedIcon
        },
        {
            title: "Record payment",
            description: "Transaction & allocation",
            icon: AccountBalanceWalletOutlinedIcon
        }
    ];

    return (
        <Box
            sx={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: 3,
                px: 3,
                pb: 2
            }}
        >
            {steps.map((step, index) => {
                const isActive = activeStep === index;
                const isCompleted = activeStep > index;

                const Icon = isCompleted
                    ? CheckCircleOutlineIcon
                    : step.icon;

                return (
                    <Box
                        key={step.title}
                        onClick={() => {
                            if (isCompleted) {
                                onStepChange(index);
                            }
                        }}
                        sx={{
                            cursor: isCompleted
                                ? "pointer"
                                : "default"
                        }}
                    >
                        <Box
                            sx={{
                                height: 3,
                                borderRadius: 4,
                                bgcolor:
                                    isActive || isCompleted
                                        ? "#18181B"
                                        : "#E4E4E7",
                                mb: 1.5,
                                transition: "background-color 0.2s"
                            }}
                        />

                        <Box
                            sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1.25
                            }}
                        >
                            <Icon
                                sx={{
                                    fontSize: 23,
                                    color: isCompleted
                                        ? "success.main"
                                        : isActive
                                            ? "text.primary"
                                            : "text.disabled"
                                }}
                            />

                            <Box sx={{ minWidth: 0 }}>
                                <Typography
                                    fontSize={13}
                                    fontWeight={isActive ? 700 : 500}
                                    color={
                                        isActive || isCompleted
                                            ? "text.primary"
                                            : "text.secondary"
                                    }
                                >
                                    {`0${index + 1} · ${step.title}`}
                                </Typography>

                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                >
                                    {step.description}
                                </Typography>
                            </Box>
                        </Box>
                    </Box>
                );
            })}
        </Box>
    );
};

export default PaymentStepper;