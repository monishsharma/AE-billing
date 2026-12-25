import React, {
    useState,
    useEffect,
    useRef,
    useCallback
} from "react";

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Box,
    Typography,
    IconButton,
    Button,
    ButtonBase,
    LinearProgress
} from "@mui/material";

import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";

import DocumentPreview from "./DocumentPreview";

import {
    DOWNLOAD_STATUS,
    DOWNLOAD_TIMEOUT,
    getProgressMessage
} from "./constant";

const EMPTY_OPTIONS = [];

const INITIAL_STATE = {
    status: DOWNLOAD_STATUS.IDLE,
    progress: null,
    selectedOption: null,
    error: null,
    elapsed: 0
};

const primaryButtonStyles = {
    bgcolor: "#171717",
    color: "#FFFFFF",
    textTransform: "none",
    borderRadius: 2,
    py: 1.1,
    boxShadow: "none",

    "&:hover": {
        bgcolor: "#333333",
        boxShadow: "none"
    }
};

const secondaryButtonStyles = {
    color: "#525252",
    textTransform: "none",
    borderRadius: 2
};

const PdfDownloadDialog = ({
    open,
    onClose,
    title = "Download PDF",
    documentNo = "",
    options = EMPTY_OPTIONS,
    onDownload,
    onSaveFile,
    timeout = DOWNLOAD_TIMEOUT
}) => {
    const [downloadState, setDownloadState] =
        useState(INITIAL_STATE);

    const controllerRef = useRef(null);

    const onDownloadRef = useRef(onDownload);
    const onSaveFileRef = useRef(onSaveFile);

    const {
        status,
        progress,
        selectedOption,
        error,
        elapsed
    } = downloadState;

    const hasOptions = options.length > 0;

    const isIdle = status === DOWNLOAD_STATUS.IDLE;

    const isDownloading =
        status === DOWNLOAD_STATUS.DOWNLOADING;

    const isSuccess =
        status === DOWNLOAD_STATUS.SUCCESS;

    const isError =
        status === DOWNLOAD_STATUS.ERROR;

    const isCancelled =
        status === DOWNLOAD_STATUS.CANCELLED;

    const hasProgress =
        typeof progress === "number" &&
        Number.isFinite(progress);

    // Keep callbacks updated without restarting the download.
    useEffect(() => {
        onDownloadRef.current = onDownload;
        onSaveFileRef.current = onSaveFile;
    }, [onDownload, onSaveFile]);

    const updateState = useCallback((data) => {
        setDownloadState((prev) => ({
            ...prev,
            ...data
        }));
    }, []);

    // Abort the current request and invalidate its callbacks.
    const abortCurrentRequest = useCallback(() => {
        const controller = controllerRef.current;

        controllerRef.current = null;

        controller?.abort();
    }, []);

    // Main download function.
    const startDownload = useCallback(
        async (option = null) => {
            if (controllerRef.current) return;

            const controller = new AbortController();

            controllerRef.current = controller;

            setDownloadState({
                ...INITIAL_STATE,
                status: DOWNLOAD_STATUS.DOWNLOADING,
                selectedOption: option
            });

            let timedOut = false;

            const timeoutId = setTimeout(() => {
                timedOut = true;
                controller.abort();
            }, timeout);

            try {
                const response = await onDownloadRef.current(
                    option?.value,
                    {
                        responseType: "blob",

                        headers: {
                            Accept: "application/pdf"
                        },

                        signal: controller.signal,

                        timeout,

                        onDownloadProgress: (event) => {
                            if (
                                controller.signal.aborted ||
                                controllerRef.current !== controller
                            ) {
                                return;
                            }

                            const { loaded, total } = event;

                            if (total > 0) {
                                const percent = Math.min(
                                    100,
                                    Math.max(
                                        0,
                                        Math.round(
                                            (loaded * 100) / total
                                        )
                                    )
                                );

                                updateState({
                                    progress: percent
                                });
                            }
                        }
                    }
                );

                // Ignore cancelled or outdated requests.
                if (controllerRef.current !== controller) {
                    return;
                }

                if (timedOut) {
                    throw new Error("PDF download timed out");
                }

                if (controller.signal.aborted) {
                    return;
                }

                if (!response) {
                    throw new Error("Empty PDF response");
                }

                // Support both Axios response and direct Blob.
                const blob =
                    response instanceof Blob
                        ? response
                        : response?.data;

                if (
                    !(blob instanceof Blob) ||
                    blob.size === 0
                ) {
                    throw new Error("Invalid PDF response");
                }

                // Verify the response is actually a PDF.
                const signature = await blob
                    .slice(0, 5)
                    .text();

                if (signature !== "%PDF-") {
                    throw new Error("Invalid PDF document");
                }

                if (controllerRef.current !== controller) {
                    return;
                }

                if (timedOut) {
                    throw new Error("PDF download timed out");
                }

                if (controller.signal.aborted) {
                    return;
                }

                clearTimeout(timeoutId);

                // Use the application's existing download utility.
                await onSaveFileRef.current(response);

                if (controllerRef.current !== controller) {
                    return;
                }

                updateState({
                    status: DOWNLOAD_STATUS.SUCCESS,
                    progress: 100,
                    error: null
                });

            } catch (err) {
                if (controllerRef.current !== controller) {
                    return;
                }

                const isTimeout =
                    timedOut ||
                    err?.code === "ECONNABORTED" ||
                    err?.code === "ETIMEDOUT";

                if (
                    !isTimeout &&
                    (
                        controller.signal.aborted ||
                        err?.code === "ERR_CANCELED"
                    )
                ) {
                    updateState({
                        status: DOWNLOAD_STATUS.CANCELLED,
                        progress: null
                    });

                    return;
                }

                console.error("PDF download error:", err);

                updateState({
                    status: DOWNLOAD_STATUS.ERROR,

                    error: isTimeout
                        ? "The document is taking too long to generate. Please try again."
                        : "Unable to download the document. Please try again."
                });

            } finally {
                clearTimeout(timeoutId);

                if (controllerRef.current === controller) {
                    controllerRef.current = null;
                }
            }
        },
        [timeout, updateState]
    );

    // Automatically start when there is no format selection.
    useEffect(() => {
        if (!open) {
            abortCurrentRequest();
            setDownloadState(INITIAL_STATE);
            return;
        }

        if (!hasOptions) {
            startDownload();
        }

        return () => {
            abortCurrentRequest();
        };
    }, [
        open,
        hasOptions,
        startDownload,
        abortCurrentRequest
    ]);

    // Track elapsed download time.
    useEffect(() => {
        if (!isDownloading) return;

        const startedAt = Date.now();

        const timer = setInterval(() => {
            updateState({
                elapsed: Math.floor(
                    (Date.now() - startedAt) / 1000
                )
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isDownloading, updateState]);

    const handleCancel = () => {
        abortCurrentRequest();

        updateState({
            status: DOWNLOAD_STATUS.CANCELLED,
            progress: null,
            error: null
        });
    };

    const handleRetry = () => {
        startDownload(selectedOption);
    };

    const handleReset = () => {
        if (controllerRef.current) return;

        setDownloadState(INITIAL_STATE);
    };

    const handleClose = () => {
        if (isDownloading) return;

        abortCurrentRequest();
        setDownloadState(INITIAL_STATE);

        onClose();
    };

    const renderStatusIcon = (
        icon,
        background,
        color
    ) => (
        <Box
            sx={{
                width: 64,
                height: 64,
                mx: "auto",
                mb: 2,
                borderRadius: 3,
                bgcolor: background,
                color,
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
            }}
        >
            {icon}
        </Box>
    );

    const renderDocumentInfo = () => (
        <Typography
            fontSize={12}
            color="text.secondary"
            mt={1}
            sx={{ overflowWrap: "anywhere" }}
        >
            {[
                selectedOption?.label,
                documentNo
            ].filter(Boolean).join(" · ")}
        </Typography>
    );

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            disableEscapeKeyDown={isDownloading}
            fullWidth
            maxWidth="xs"
            slotProps={{
                paper: {
                    sx: {
                        borderRadius: 3,
                        m: 2,
                        width: "calc(100% - 32px)"
                    }
                }
            }}
        >
            {/* Header */}
            <DialogTitle
                component="div"
                sx={{
                    px: 3,
                    pt: 2.5,
                    pb: 1.5
                }}
            >
                <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    gap={2}
                >
                    <Box minWidth={0}>
                        <Typography
                            fontSize={19}
                            fontWeight={600}
                        >
                            {title}
                        </Typography>

                        {documentNo && (
                            <Typography
                                fontSize={13}
                                color="text.secondary"
                                sx={{
                                    overflowWrap: "anywhere"
                                }}
                            >
                                {documentNo}
                            </Typography>
                        )}
                    </Box>

                    <IconButton
                        size="small"
                        onClick={handleClose}
                        disabled={isDownloading}
                        aria-label="Close download dialog"
                    >
                        <CloseRoundedIcon fontSize="small" />
                    </IconButton>
                </Box>
            </DialogTitle>

            <DialogContent sx={{ px: 3, py: 2 }}>

                {/* Format selection */}
                {isIdle && hasOptions && (
                    <>
                        <Typography
                            fontSize={13}
                            color="text.secondary"
                            mb={2}
                        >
                            Choose your preferred document format.
                        </Typography>

                        <Box
                            display="flex"
                            flexDirection="column"
                            gap={1.5}
                        >
                            {options.map((option) => (
                                <ButtonBase
                                    key={option.label}
                                    onClick={() =>
                                        startDownload(option)
                                    }
                                    sx={{
                                        width: "100%",
                                        display: "flex",
                                        justifyContent: "flex-start",
                                        textAlign: "left",
                                        gap: 2,
                                        p: 2,
                                        border: "1px solid",
                                        borderColor: "divider",
                                        borderRadius: 2.5,
                                        transition: "all 150ms ease",

                                        "&:hover, &.Mui-focusVisible": {
                                            borderColor: "#171717",
                                            bgcolor: "#FAFAFA"
                                        }
                                    }}
                                >
                                    <Box flexShrink={0}>
                                        <DocumentPreview
                                            showLetterhead={
                                                option.showLetterhead
                                            }
                                        />
                                    </Box>

                                    <Box flex={1} minWidth={0}>
                                        <Typography
                                            fontSize={15}
                                            fontWeight={600}
                                        >
                                            {option.label}
                                        </Typography>

                                        <Typography
                                            fontSize={12}
                                            color="text.secondary"
                                            mt={0.5}
                                        >
                                            {option.description}
                                        </Typography>

                                        <Typography
                                            fontSize={11}
                                            color="text.secondary"
                                            mt={1}
                                        >
                                            PDF document
                                        </Typography>
                                    </Box>

                                    <DownloadRoundedIcon
                                        sx={{
                                            fontSize: 21,
                                            color: "#525252",
                                            flexShrink: 0
                                        }}
                                    />
                                </ButtonBase>
                            ))}
                        </Box>
                    </>
                )}

                {/* Initial direct-download state */}
                {isIdle && !hasOptions && (
                    <Box py={3} textAlign="center">
                        <Typography
                            fontSize={14}
                            color="text.secondary"
                        >
                            Preparing your document...
                        </Typography>

                        <LinearProgress sx={{ mt: 2 }} />
                    </Box>
                )}

                {/* Download progress */}
                {isDownloading && (
                    <Box textAlign="center" py={2}>
                        {renderStatusIcon(
                            <DescriptionOutlinedIcon
                                sx={{ fontSize: 34 }}
                            />,
                            "#F5F5F5",
                            "#404040"
                        )}

                        <Typography
                            fontSize={17}
                            fontWeight={600}
                            aria-live="polite"
                        >
                            {getProgressMessage(
                                progress,
                                elapsed
                            )}
                        </Typography>

                        {renderDocumentInfo()}

                        <Box mt={4}>
                            <Box
                                display="flex"
                                alignItems="center"
                                justifyContent="space-between"
                                mb={1}
                            >
                                <Typography
                                    fontSize={12}
                                    color="text.secondary"
                                >
                                    {hasProgress
                                        ? "Downloading"
                                        : "Generating PDF"}
                                </Typography>

                                <Typography
                                    fontSize={12}
                                    fontWeight={600}
                                    sx={{
                                        fontVariantNumeric:
                                            "tabular-nums"
                                    }}
                                >
                                    {hasProgress
                                        ? `${progress}%`
                                        : `${elapsed}s`}
                                </Typography>
                            </Box>

                            <LinearProgress
                                variant={
                                    hasProgress
                                        ? "determinate"
                                        : "indeterminate"
                                }
                                value={
                                    hasProgress
                                        ? progress
                                        : undefined
                                }
                                aria-label="PDF download progress"
                                sx={{
                                    height: 6,
                                    borderRadius: 10,
                                    bgcolor: "#E5E7EB",

                                    "& .MuiLinearProgress-bar": {
                                        bgcolor: "#171717",
                                        borderRadius: 10
                                    }
                                }}
                            />
                        </Box>

                        <Typography
                            fontSize={12}
                            color="text.secondary"
                            mt={2}
                        >
                            {elapsed >= 15
                                ? "Your request is still being processed."
                                : "This may take a few seconds."}
                        </Typography>
                    </Box>
                )}

                {/* Success */}
                {isSuccess && (
                    <Box textAlign="center" py={2}>
                        {renderStatusIcon(
                            <CheckRoundedIcon
                                sx={{ fontSize: 34 }}
                            />,
                            "#DCFCE7",
                            "#15803D"
                        )}

                        <Typography
                            fontSize={19}
                            fontWeight={600}
                        >
                            PDF ready
                        </Typography>

                        <Typography
                            fontSize={13}
                            color="text.secondary"
                            mt={1}
                        >
                            Your document has been sent to
                            the browser for download.
                        </Typography>

                        <Box
                            sx={{
                                mt: 3,
                                p: 2,
                                border: "1px solid",
                                borderColor: "divider",
                                borderRadius: 2,
                                display: "flex",
                                alignItems: "center",
                                gap: 1.5,
                                textAlign: "left"
                            }}
                        >
                            <DescriptionOutlinedIcon
                                sx={{
                                    color: "#DC2626",
                                    flexShrink: 0
                                }}
                            />

                            <Box flex={1} minWidth={0}>
                                <Typography
                                    fontSize={13}
                                    fontWeight={600}
                                    sx={{
                                        overflowWrap: "anywhere"
                                    }}
                                >
                                    {documentNo || "PDF document"}
                                </Typography>

                                <Typography
                                    fontSize={12}
                                    color="text.secondary"
                                >
                                    {selectedOption?.label
                                        ? `${selectedOption.label} · PDF`
                                        : "PDF document"}
                                </Typography>
                            </Box>

                            <CheckRoundedIcon
                                sx={{
                                    color: "#15803D",
                                    flexShrink: 0
                                }}
                            />
                        </Box>
                    </Box>
                )}

                {/* Error or cancellation */}
                {(isError || isCancelled) && (
                    <Box textAlign="center" py={2}>
                        {renderStatusIcon(
                            isCancelled ? (
                                <CancelOutlinedIcon
                                    sx={{ fontSize: 34 }}
                                />
                            ) : (
                                <ErrorOutlineRoundedIcon
                                    sx={{ fontSize: 34 }}
                                />
                            ),

                            isCancelled
                                ? "#F5F5F5"
                                : "#FEF2F2",

                            isCancelled
                                ? "#737373"
                                : "#DC2626"
                        )}

                        <Typography
                            fontSize={18}
                            fontWeight={600}
                        >
                            {isCancelled
                                ? "Download cancelled"
                                : "Download interrupted"}
                        </Typography>

                        <Typography
                            fontSize={13}
                            color="text.secondary"
                            mt={1}
                        >
                            {isCancelled
                                ? "You can restart the download whenever you're ready."
                                : error}
                        </Typography>

                        {renderDocumentInfo()}
                    </Box>
                )}
            </DialogContent>

            {/* Footer */}
            <DialogActions
                sx={{
                    px: 3,
                    pb: 2.5,
                    pt: 1.5,
                    gap: 1,
                    flexDirection:
                        isSuccess || isError || isCancelled
                            ? "column"
                            : "row",

                    "& > :not(style) ~ :not(style)": {
                        ml: 0
                    }
                }}
            >
                {isIdle && (
                    <Button
                        onClick={handleClose}
                        sx={secondaryButtonStyles}
                    >
                        Cancel
                    </Button>
                )}

                {isDownloading && (
                    <Button
                        fullWidth
                        variant="outlined"
                        onClick={handleCancel}
                        sx={{
                            ...secondaryButtonStyles,
                            borderColor: "#D4D4D4",
                            py: 1
                        }}
                    >
                        Cancel download
                    </Button>
                )}

                {isSuccess && (
                    <>
                        <Button
                            fullWidth
                            variant="contained"
                            onClick={
                                hasOptions
                                    ? handleReset
                                    : handleClose
                            }
                            sx={primaryButtonStyles}
                        >
                            {hasOptions
                                ? "Download another copy"
                                : "Done"}
                        </Button>

                        {hasOptions && (
                            <Button
                                fullWidth
                                onClick={handleClose}
                                sx={secondaryButtonStyles}
                            >
                                Done
                            </Button>
                        )}
                    </>
                )}

                {(isError || isCancelled) && (
                    <>
                        <Button
                            fullWidth
                            variant="contained"
                            startIcon={<RefreshRoundedIcon />}
                            onClick={handleRetry}
                            sx={primaryButtonStyles}
                        >
                            Retry download
                        </Button>

                        {hasOptions && (
                            <Button
                                fullWidth
                                onClick={handleReset}
                                sx={secondaryButtonStyles}
                            >
                                Choose another format
                            </Button>
                        )}

                        <Button
                            fullWidth
                            onClick={handleClose}
                            sx={secondaryButtonStyles}
                        >
                            Close
                        </Button>
                    </>
                )}
            </DialogActions>
        </Dialog>
    );
};

export default PdfDownloadDialog;