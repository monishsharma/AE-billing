import React from 'react'
import InvoiceAmount from './invoiceAmount'
import { Box, Typography } from '@mui/material'
import { STEPPER_NAME } from '../../constants/app-constant'

const RenderHeader = ({
    currentStep,
    invoiceForm,
    saveDataConnect
}) => {

    const { goodsDescription } = invoiceForm || {};

    const getSubtitle = (stepName) => {

        switch (stepName) {
            case STEPPER_NAME.GOODS_DESCRIPTION: {
                const po = goodsDescription?.poDisplay || goodsDescription?.po;
                const totalQty = goodsDescription?.items?.reduce(
                    (total, item) => total + (parseFloat(item.qty) || 0),
                    0
                );

                if (po || totalQty) {
                    return (
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: { xs: "column", sm: "row" },
                                // gap: { xs: 0, sm: 1 },
                                color: "text.secondary",
                                fontSize: 14
                            }}
                        >
                            {po && <span>PO: {po} &#160; </span>} { }
                            <span>Total Qty: {totalQty || 0}</span>
                        </Box>
                    );
                }

            }

            default:
                return "";
        }
    };

    return (
        <Box
            gap={2}
            mb={currentStep.id === STEPPER_NAME.GOODS_DESCRIPTION ? 0 : 2}
        >
            <Box display="flex" justifyContent="space-between">
                <Box>
                    <Typography
                        variant="h6"
                        fontWeight={700}

                        sx={{ fontSize: { xs: 17, sm: 20 } }}
                    >
                        {currentStep.label}
                    </Typography>

                    {getSubtitle(currentStep.id) && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                overflowWrap: "anywhere",
                            }}
                        >
                            {getSubtitle(currentStep.id, invoiceForm)}
                        </Typography>
                    )}
                </Box>
                {
                    currentStep.id === STEPPER_NAME.GOODS_DESCRIPTION && (
                        <InvoiceAmount
                            invoiceForm={invoiceForm}
                            saveDataConnect={saveDataConnect}
                        />
                    )
                }
            </Box>
        </Box>
    )
}

export default RenderHeader