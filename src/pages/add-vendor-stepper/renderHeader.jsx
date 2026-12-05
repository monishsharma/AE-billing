import React from 'react'
import { Box, Typography } from '@mui/material'
import { VENDOR_STEPS } from '../../constants/app-constant'

const RenderHeader = ({
    currentStep,
}) => {

    return currentStep.id !== VENDOR_STEPS.SUPPLY_RATE && (
        <Box
            gap={2}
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

                </Box>
            </Box>
        </Box>
    )
}

export default RenderHeader