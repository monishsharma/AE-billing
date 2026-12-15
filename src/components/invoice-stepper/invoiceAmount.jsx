import { Box, Typography } from '@mui/material'
import React from 'react'
import Summary from '../summary'
import { STEPPER_NAME } from '../../constants/app-constant';
import priceFormatter from '../../helpers/price-formatter';

const InvoiceAmount = ({
    invoiceForm = {},
    saveDataConnect
}) => {
    const [summaryOpen, setSummaryOpen] = React.useState(false);
    const Total = invoiceForm?.[STEPPER_NAME.GOODS_DESCRIPTION]?.Total ?? 0;
  return (
    <>
        <Summary
            invoiceForm={invoiceForm}
            saveDataConnect={saveDataConnect}
            open={summaryOpen}
            onClose={() => setSummaryOpen(false)}
        />
        <Box display="flex" flexDirection="column" alignItems="flex-end" justifyContent="flex-end">
            <Typography variant="caption" color="black">
                Invoice Total
            </Typography>
            <Typography variant="body1" sx={{fontWeight: "bold", fontSize: "1.2rem", color: "black"}}>
                {`₹ ${(Number(Total) || 0).toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                })}`}
            </Typography>
            <Typography variant="caption" color="#6c5ce7" sx={{cursor: "pointer"}} onClick={() => setSummaryOpen(true)} fontWeight={600} >
                View Charges & Add Freight
            </Typography>
        </Box>
    </>
  )
}

export default InvoiceAmount