import React, { useEffect, useMemo, useState } from "react";
import { Box } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import ImportDetailsDialog from "./ImportDetailsDialog";
import { getUploadHistoryColumns } from "./columns";
import { PAGINATION_CONFIG, PAGINATION_STYLES } from "../../constant";

const UploadHistory = ({
    financialYear,
    uploadHistory = [],
    isLoading,
     search = "",
    getUploadHistoryConnect,
    getImportDetailsConnect
}) => {

    const [selectedImport, setSelectedImport] = useState(null);
    const [importDetails, setImportDetails] = useState(null);
    const [isDetailsLoading, setIsDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState(null);

    useEffect(() => {
        getUploadHistoryConnect({
            financialYear,
            search
        }).catch((err) => {
            console.log(err);
        });
    }, [search, financialYear, getUploadHistoryConnect]);

    const handleViewImport = async (row) => {
        setSelectedImport(row);
        setImportDetails(null);
        setDetailsError(null);
        setIsDetailsLoading(true);

        try {
            const res = await getImportDetailsConnect(row._id);
            setImportDetails(res);
        } catch (err) {
            setDetailsError(
                err.response?.data?.error ||
                "Failed to fetch import details"
            );
        } finally {
            setIsDetailsLoading(false);
        }
    };

    const columns = useMemo(
        () => getUploadHistoryColumns({ handleViewImport }),
        []
    );

    return (
        <Box sx={{ width: "100%", height: "100%", minHeight: 0 }}>
            <ImportDetailsDialog
                open={Boolean(selectedImport)}
                onClose={() => setSelectedImport(null)}
                selectedImport={selectedImport}
                data={importDetails}
                loading={isDetailsLoading}
                error={detailsError}
            />
            <DataGrid
                rows={uploadHistory}
                columns={columns}
                getRowId={(row) => row._id}
                loading={isLoading}
                rowHeight={48}
                columnHeaderHeight={45}
                disableRowSelectionOnClick
                {...PAGINATION_CONFIG}
                sx={{
                    ...PAGINATION_STYLES,
                    // Your existing styles
                }}
            />
        </Box>
    );
};

export default UploadHistory;