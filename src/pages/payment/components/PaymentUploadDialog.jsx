import React, { useRef, useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Box,
    Typography,
    Button,
    IconButton,
    Alert,
    CircularProgress
} from "@mui/material";

import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";

const PaymentUploadDialog = ({
    open,
    onClose,
    onUpload,
    onSuccess
}) => {
    const inputRef = useRef(null);

    const [file, setFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState(null);

    const handleFileSelect = (selectedFile) => {
        if (!selectedFile) return;

        setError("");
        setResult(null);

        if (!/\.(xlsx|xls)$/i.test(selectedFile.name)) {
            setError("Please select a valid Excel file.");
            return;
        }

        setFile(selectedFile);
    };

    const handleRemoveFile = () => {
        setFile(null);
        setError("");
        setResult(null);

        if (inputRef.current) {
            inputRef.current.value = "";
        }
    };

    const convertToBase64 = (selectedFile) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => {
                resolve(reader.result.split(",")[1]);
            };

            reader.onerror = reject;

            reader.readAsDataURL(selectedFile);
        });
    };

    const handleUpload = async () => {
        if (!file || isUploading || result) return;

        setIsUploading(true);
        setError("");

        try {
            const base64File = await convertToBase64(file);

            const response = await onUpload({
                file: base64File,
                fileName: file.name
            });

            setResult(response);

            try {
                await onSuccess?.(response);
            } catch {
                setError(
                    "Upload successful, but payment listing refresh failed."
                );
            }

        } catch (err) {
            setError(
                err.response?.data?.error ||
                err.error ||
                err.message ||
                "Failed to upload payment file."
            );
        } finally {
            setIsUploading(false);
        }
    };

    const handleClose = () => {
        if (isUploading) return;

        handleRemoveFile();
        setIsDragging(false);
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            disableEscapeKeyDown={isUploading}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: "16px",
                    p: 1
                }
            }}
        >
            <DialogTitle>
                <Box
                    display="flex"
                    alignItems="center"
                    gap={1.5}
                >
                    <Box
                        sx={{
                            bgcolor: "#F1F5F9",
                            color: "#334155",
                            width: 44,
                            height: 44,
                            borderRadius: "12px",
                            display: "grid",
                            placeItems: "center"
                        }}
                    >
                        <CloudUploadOutlinedIcon />
                    </Box>

                    <Box flex={1}>
                        <Typography fontSize={18} fontWeight={600}>
                            Upload Payment File
                        </Typography>

                        <Typography
                            fontSize={12}
                            color="text.secondary"
                        >
                            ASHOK ENTERPRISES
                        </Typography>
                    </Box>

                    <IconButton
                        onClick={handleClose}
                        disabled={isUploading}
                        size="small"
                    >
                        <CloseIcon />
                    </IconButton>
                </Box>
            </DialogTitle>

            <DialogContent>
                <input
                    ref={inputRef}
                    type="file"
                    accept=".xlsx,.xls"
                    hidden
                    onChange={(e) =>
                        handleFileSelect(e.target.files[0])
                    }
                />

                {!file && (
                    <Box
                        onClick={() => inputRef.current?.click()}
                        onDragOver={(e) => {
                            e.preventDefault();
                            setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                            e.preventDefault();
                            setIsDragging(false);
                            handleFileSelect(e.dataTransfer.files[0]);
                        }}
                        sx={{
                            border: "2px dashed",
                            borderColor: isDragging
                                ? "#1976D2"
                                : "#CBD5E1",
                            bgcolor: isDragging
                                ? "#EFF6FF"
                                : "#F8FAFC",
                            borderRadius: "12px",
                            py: 5,
                            px: 2,
                            textAlign: "center",
                            cursor: "pointer",
                            transition: "all 0.2s",
                            "&:hover": {
                                borderColor: "#1976D2",
                                bgcolor: "#EFF6FF"
                            }
                        }}
                    >
                        <CloudUploadOutlinedIcon
                            sx={{
                                fontSize: 42,
                                color: "#64748B",
                                mb: 1
                            }}
                        />

                        <Typography fontSize={14} fontWeight={500}>
                            Drag and drop your Excel file here
                        </Typography>

                        <Typography
                            fontSize={13}
                            color="primary"
                            sx={{ mt: 0.5 }}
                        >
                            or browse files
                        </Typography>

                        <Typography
                            fontSize={12}
                            color="text.secondary"
                            sx={{ mt: 1.5 }}
                        >
                            Supported formats: .xlsx, .xls
                        </Typography>
                    </Box>
                )}

                {file && (
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                            border: "1px solid #E2E8F0",
                            bgcolor: "#F8FAFC",
                            borderRadius: "12px",
                            p: 2
                        }}
                    >
                        <InsertDriveFileOutlinedIcon
                            sx={{
                                fontSize: 32,
                                color: "#15803D"
                            }}
                        />

                        <Box flex={1} minWidth={0}>
                            <Typography
                                fontSize={13}
                                fontWeight={600}
                                sx={{ overflowWrap: "anywhere" }}
                            >
                                {file.name}
                            </Typography>

                            <Typography
                                fontSize={12}
                                color="text.secondary"
                            >
                                {(file.size / 1024).toFixed(2)} KB
                            </Typography>
                        </Box>

                        {!result && (
                            <IconButton
                                size="small"
                                disabled={isUploading}
                                onClick={handleRemoveFile}
                            >
                                <CloseIcon fontSize="small" />
                            </IconButton>
                        )}
                    </Box>
                )}

                {error && (
                    <Alert
                        severity={result ? "warning" : "error"}
                        sx={{ mt: 2, borderRadius: "8px" }}
                    >
                        {error}
                    </Alert>
                )}

                {result && (
                    <Box
                        sx={{
                            mt: 2,
                            p: 2,
                            bgcolor: "#F0FDF4",
                            border: "1px solid #BBF7D0",
                            borderRadius: "12px"
                        }}
                    >
                        <Box
                            display="flex"
                            alignItems="center"
                            gap={1}
                            mb={2}
                            color="#15803D"
                        >
                            <CheckCircleOutlineIcon />

                            <Typography
                                fontSize={14}
                                fontWeight={600}
                            >
                                Upload successful
                            </Typography>
                        </Box>

                        {[
                            ["Total Payments", result.totalPayments],
                            ["New Payments", result.newPaymentsCount],
                            ["Invoices Updated", result.totalUpdated],
                            ["Skipped Payments", result.skippedPaymentsCount],
                            ["Already Paid Invoices", result.alreadyPaidCount]
                        ].map(([label, value]) => (
                            <Box
                                key={label}
                                display="flex"
                                justifyContent="space-between"
                                sx={{ py: 0.6 }}
                            >
                                <Typography
                                    fontSize={13}
                                    color="text.secondary"
                                >
                                    {label}
                                </Typography>

                                <Typography
                                    fontSize={13}
                                    fontWeight={600}
                                >
                                    {value ?? 0}
                                </Typography>
                            </Box>
                        ))}
                    </Box>
                )}
            </DialogContent>

            <DialogActions sx={{ px: 3, pb: 2 }}>
                {!result && (
                    <Button
                        onClick={handleClose}
                        disabled={isUploading}
                        sx={{ textTransform: "none" }}
                    >
                        Cancel
                    </Button>
                )}

                <Button
                    variant="contained"
                    disabled={!file || isUploading}
                    onClick={result ? handleClose : handleUpload}
                    startIcon={
                        isUploading ? (
                            <CircularProgress
                                size={16}
                                color="inherit"
                            />
                        ) : result ? null : (
                            <CloudUploadOutlinedIcon />
                        )
                    }
                    sx={{
                        bgcolor: "#111111",
                        borderRadius: "8px",
                        textTransform: "none",
                        boxShadow: "none",
                        px: 2.5,
                        "&:hover": {
                            bgcolor: "#333333"
                        }
                    }}
                >
                    {isUploading
                        ? "Uploading..."
                        : result
                            ? "Done"
                            : "Upload File"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default PaymentUploadDialog;