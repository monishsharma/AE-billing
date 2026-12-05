import React from "react";
import {
    Dialog,
    DialogContent,
    DialogActions,
    Typography,
    Divider,
    TextField,
    Button,
    Box
} from "@mui/material";

import { STEPPER_NAME } from "../../constants/app-constant";

const SummaryRow = ({ label, value, bold = false }) => (
    <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        gap={2}
        py={1}
    >
        <Typography
            color="text.secondary"
            fontSize={14}
        >
            {label}
        </Typography>

        <Typography
            fontWeight={bold ? 700 : 500}
            fontSize={14}
        >
            {value}
        </Typography>
    </Box>
);

const Summary = ({
    invoiceForm,
    saveDataConnect,
    open,
    onClose
}) => {
    const {
        [STEPPER_NAME.BUYER_DETAIL]: {
            isInterState = false
        } = {},
        [STEPPER_NAME.GOODS_DESCRIPTION]: {
            Total = 0,
            SGST = 0,
            CGST = 0,
            freight = 0,
            roundOff = 0,
            taxableValue = 0,
            items = []
        } = {}
    } = invoiceForm || {};

    const totalQTY = items.reduce(
        (total, item) => total + (parseFloat(item.qty) || 0),
        0
    );

    const formatAmount = (value) =>
        `₹ ${(Number(value) || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    const onChange = ({ target: { value } }) => {
        saveDataConnect({
            stepName: STEPPER_NAME.GOODS_DESCRIPTION,
            data: { freight: value }
        });
    };

    const tax1 = Number(CGST) || 0;
    const tax2 = Number(SGST) || 0;

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="sm"
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    mx: 2
                }
            }}
        >
            <DialogContent sx={{ p: {xs: 2, sm: 3} }}>

                {/* Header */}
                <Typography fontSize={20} fontWeight={700}>
                    Invoice Summary
                </Typography>

                <Typography color="text.secondary" fontSize={13} mb={1}>
                    Review your invoice amount and tax breakup
                </Typography>

                {/* Grand total */}
                <Box
                    bgcolor="text.primary"
                    borderRadius={2}
                    p={2}
                    mb={1}
                    sx={{backgroundColor: "#6c5ce7"}}
                >
                    <Typography color="white" fontSize={12}>
                        GRAND TOTAL
                    </Typography>

                    <Typography fontSize={20} color="white" fontWeight={700}>
                        {formatAmount(Total)}
                    </Typography>

                    <Typography color="white" fontSize={12}>
                        Including taxes and freight
                    </Typography>
                </Box>


                {/* Breakdown */}
                <Typography fontWeight={700}  fontSize={15} mb={1}>
                    Amount breakdown
                </Typography>

                 <SummaryRow
                    label="Total quantity"
                    value={`${totalQTY.toFixed(2)}`}
                />

                <SummaryRow
                    label="Taxable amount"
                    value={formatAmount(taxableValue)}
                />

                {isInterState ? (
                    <SummaryRow
                        label="IGST (18%)"
                        value={formatAmount(tax1 + tax2)}
                    />
                ) : (
                    <>
                        <SummaryRow
                            label="CGST (9%)"
                            value={formatAmount(CGST)}
                        />
                        <SummaryRow
                            label="SGST (9%)"
                            value={formatAmount(SGST)}
                        />
                    </>
                )}


                {/* Editable freight */}
                <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                >
                    <Typography fontSize={14} color="text.secondary">
                        Freight
                    </Typography>

                    <TextField
                        size="small"
                        type="number"
                        // inputRef={freightInputRef}
                        variant="standard"
                        value={freight ?? ""}
                        onChange={onChange}
                        onFocus={(event) => {
                            setTimeout(() => {
                                event.target.scrollIntoView({
                                    behavior: "smooth",
                                    block: "center"
                                });
                            }, 300);
                        }}
                         sx={{
                            width: 75,
                            ml: "auto",
                            "& input": {
                                textAlign: "right"
                            }
                        }}
                        inputProps={{ min: 0 }}
                    />
                </Box>

                <SummaryRow
                    label="Round off"
                    value={formatAmount(roundOff)}
                />

                <Divider sx={{ my: 1 }} />

                <SummaryRow
                    label="Grand Total"
                    value={formatAmount(Total)}
                    bold
                />

            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2.5 }}>
                <Button
                    fullWidth
                    variant="contained"
                    onClick={onClose}
                    sx={{ borderRadius: 2, backgroundColor: "black" }}
                >
                    Done
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default Summary;