export const DOWNLOAD_STATUS = {
    IDLE: "idle",
    DOWNLOADING: "downloading",
    SUCCESS: "success",
    ERROR: "error",
    CANCELLED: "cancelled"
};



export const DOWNLOAD_TIMEOUT = 120000;

export const getProgressMessage = (progress, elapsed) => {
    if (progress !== null) {
        return progress >= 100
            ? "Finalising your download..."
            : "Downloading PDF...";
    }

    if (elapsed >= 30) {
        return "Still working on your document...";
    }

    if (elapsed >= 15) {
        return "Taking a little longer than usual...";
    }

    if (elapsed >= 5) {
        return "Generating your PDF...";
    }

    return "Preparing your document...";
};