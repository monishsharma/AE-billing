
import React, { useEffect, useRef, useState } from "react";
import {
    Box,
    Paper,
    Typography,
    Button,
    CircularProgress,
} from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";
import { Suspense } from "react";
import {useNavigate} from "react-router-dom";

const Stepper = ({
    title,
    description,
    steps = [],
    initialStep = 0,
    onStepChange,
    onComplete,
    renderHeader,
    isLoading = false,
    completedCount,
    renderStep,
    getSubtitle
}) => {
    const [activeStep, setActiveStep] = useState(initialStep);
    const stepValidationRef = useRef(null);
    const Navigate = useNavigate();

    useEffect(() => {
        setActiveStep(initialStep);
    }, [initialStep]);

    const currentStep = steps[activeStep];

    const isStepCompleted = (index) =>
        steps[index]?.completed ?? false;

    const registerValidation = (validate) => {
        stepValidationRef.current = validate;
    };

    const changeStep = (stepIndex) => {
        setActiveStep(stepIndex);
        onStepChange?.(stepIndex);
    };

    const handleBack = () => {
        // activestep === 0 then take user back to previous page
        if (activeStep === 0) return Navigate(-1);
        changeStep(activeStep - 1);
    };

    const handleNext = async () => {
        if (stepValidationRef.current) {
            const isValid = await stepValidationRef.current();
            if (!isValid) return;
        }

        if (activeStep < steps.length - 1) {
            changeStep(activeStep + 1);
        } else {
            onComplete?.();
        }
    };

    const jumpToStep = (stepIndex) => {
        if (stepIndex <= activeStep) {
            changeStep(stepIndex);
            return;
        }

        const canJump = steps
            .slice(0, stepIndex)
            .every((step) => step.completed);

        if (canJump) {
            changeStep(stepIndex);
        }
    };

    if (!currentStep) return null;
    if (isLoading) return null;

    const ActiveStepComponent = currentStep.component;

    return (
        <Box
            sx={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                width: "100%",
                height: { xs: "auto", sm: "calc(100vh - 90px)" },
                minHeight: { xs: "auto", sm: 0 },
                pb: { xs: 10, sm: 10 },
            }}
        >
            {/* Header and progress */}
            <Box sx={{ p: { xs: 1,  sm: 1 } }}>
                <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={2}
                >
                    <Box sx={{flex: 1}}>
                        <Typography
                            variant="h6"
                            fontWeight={700}
                            sx={{ fontSize: { xs: 18, sm: 21 } }}
                        >
                            {title}
                        </Typography>

                        <Typography variant="body2" color="text.secondary">
                            {description}
                        </Typography>
                    </Box>

                    <Box >
                        <Typography variant="body2" fontWeight={600}>
                        Step: {activeStep + 1} / {steps.length}
                    </Typography>
                    </Box>
                </Box>

                {/* Progress tracker */}
                <Box display="flex" gap={0.75} mb={0.5}>
                    {steps.map((step, index) => {
                        const active = activeStep === index;
                        const completed = isStepCompleted(index);

                        return (
                            <Box
                                key={step.id}
                                onClick={() => jumpToStep(index)}
                                sx={{
                                    flex: 1,
                                    minWidth: 0,
                                    cursor: "pointer",
                                }}
                            >
                                <Box
                                    sx={{
                                        height: 5,
                                        borderRadius: 25,
                                        bgcolor:
                                            active || completed
                                                ? "#6c5ce7"
                                                : "action.disabledBackground",
                                        transition: "background-color 0.2s",
                                    }}
                                />

                                {/* <Box display={"flex"} justifyContent={"space-between"}> */}
                                    <Typography
                                        sx={{
                                            mt: 0.5,
                                            fontSize: { xs: 10, sm: 13 },
                                            fontWeight: active ? 800 : 400,
                                            // textAlign: "center",
                                            color: active
                                                ? "#6c5ce7"
                                                : completed
                                                    ? "text.secondary"
                                                    : "text.disabled",
                                            whiteSpace: "nowrap",
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                        }}
                                    >
                                        {step.label}
                                    </Typography>
                                    <Typography
                                        sx={{
                                            mt: 0.5,
                                            fontSize: { xs: 10, sm: 13 },
                                            fontWeight: active ? 800 : 400,
                                            // textAlign: "center",
                                            color: "text.secondary",
                                            whiteSpace: "nowrap",
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                        }}
                                    >
                                        {getSubtitle(step.id)}
                                    </Typography>
                            </Box>
                        );
                    })}
                </Box>
            </Box>

            {/* Active form */}
            <Paper
                elevation={0}
                sx={{
                    flex: 1,
                    minHeight: 0,
                    width: "100%",
                    p: { xs: 1.5, sm: 2 },
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 2,
                    overflowY: { xs: "visible", sm: "auto" },
                }}
            >
                <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                        key={activeStep}
                        initial={{ opacity: 0, x: 15 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -15 }}
                        transition={{ duration: 0.22, ease: "easeInOut" }}
                    >
                        <Suspense
                            fallback={
                                <Box
                                    display="flex"
                                    justifyContent="center"
                                    alignItems="center"
                                    minHeight={200}
                                >
                                    <CircularProgress color="inherit" />
                                </Box>
                            }
                        >
                            {renderHeader?.(currentStep, activeStep)}

                            {renderStep?.(currentStep, registerValidation, activeStep)}
                        </Suspense>
                    </motion.div>
                </AnimatePresence>
            </Paper>

            {/* Bottom navigation */}
            <Box
                sx={{
                    position: { xs: "fixed", sm: "absolute" },
                    bottom: 0,
                    left: 0,
                    right: 0,
                    zIndex: 10,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 2,
                    p: { xs: 1.5, sm: 2 },
                    backgroundColor: "background.paper",
                    borderTop: "1px solid",
                    borderColor: "divider",
                    boxShadow: { xs: "0 -3px 12px rgba(0,0,0,0.06)", sm: "none" },
                    paddingBottom: {
                        xs: "calc(12px + env(safe-area-inset-bottom))",
                        sm: 2,
                    },
                }}
            >
                <Button
                    variant="outlined"
                    color="inherit"
                    onClick={handleBack}
                    sx={{
                        minWidth: { xs: 90, sm: 120 },
                        borderRadius: 2,
                        textTransform: "none",
                    }}
                >
                    {
                        activeStep === 0 ? "Exit" : "Back"
                    }
                </Button>

                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ display: { xs: "none", sm: "block" } }}
                >
                    {completedCount ?? steps.filter(
                        (_, index) => isStepCompleted(index)
                    ).length}{" "}
                    of {steps.length} steps completed
                </Typography>

                <Button
                    variant="contained"
                    onClick={handleNext}
                    sx={{
                        minWidth: { xs: 110, sm: 140 },
                        borderRadius: 2,
                        backgroundColor: "#000",
                        textTransform: "none",
                    }}
                >
                    {activeStep === steps.length - 1
                        ? "Finish"
                        : "Continue →"}
                </Button>
            </Box>
        </Box>
    );
};

export default Stepper;
