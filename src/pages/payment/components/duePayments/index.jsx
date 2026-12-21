import React, {
    useEffect,
    useMemo,
    useState
} from "react";

import { Box, Alert, Button } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";

import { getColumns } from "./columns";
import { UPLOAD_HISTORY_GRID_STYLES } from "../../constant";

const DuePayments = ({
    company,
    customerId,
    search,
    vendorsList,
    appConfig,
    getDuePaymentsConnect,
    setDueSummary,
    setIsDueLoading,
    duePeriod,
    dueDate,
    dueFinancialYear,
    refreshKey = 0
}) => {



    const [invoices, setInvoices] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    const columns = useMemo(
        () => getColumns({
            appConfig,
            vendorsList,
            isCompanyAshok: company === "ASHOK"
        }),
        [vendorsList, company]
    );

    useEffect(() => {
        if (!company) return;

        let cancelled = false;

        const fetchDuePayments = async () => {
            setIsLoading(true);
            setIsDueLoading(true);
            setError("");
            const params = {
                company,
                customerId,
                search
            };

            if (duePeriod === "MONTHLY" && dueDate) {
                params.month = dueDate.getMonth() + 1;
                params.year = dueDate.getFullYear();
            }

            if (duePeriod === "YEARLY") {
                params.financialYear = dueFinancialYear;
            }


            try {
                const response = await getDuePaymentsConnect(params);

                if (cancelled) return;

                setInvoices(response.invoices || []);
                setDueSummary(response.summary || {});

            } catch (error) {
                if (cancelled) return;

                setInvoices([]);
                setDueSummary({});

                setError(
                    error?.response?.data?.error ||
                    error?.error ||
                    error?.message ||
                    "Failed to fetch due payments"
                );

            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                    setIsDueLoading(false);
                }
            }
        };

        fetchDuePayments();

        return () => {
            cancelled = true;
        };

    }, [
        company,
        customerId,
        search,
        retryCount,
        getDuePaymentsConnect,
        setDueSummary,
        setIsDueLoading,
        duePeriod,
        dueDate,
        dueFinancialYear,
        refreshKey
    ]);

    return (
        <Box
            sx={{
                width: "100%",
                height: "100%",
                minHeight: 0,
                minWidth: 0,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column"
            }}
        >
            {error && (
                <Alert
                    severity="error"
                    sx={{ mb: 2, flexShrink: 0 }}
                    action={
                        <Button
                            color="inherit"
                            size="small"
                            onClick={() =>
                                setRetryCount(prev => prev + 1)
                            }
                        >
                            Retry
                        </Button>
                    }
                >
                    {error}
                </Alert>
            )}

            <DataGrid
                rows={invoices}
                columns={columns}
                getRowId={(row) => row._id}
                loading={isLoading}
                disableRowSelectionOnClick
                rowHeight={48}
                columnHeaderHeight={45}
                pageSizeOptions={[10, 25, 50, 100]}
                localeText={{
                    noRowsLabel: "No outstanding invoices found"
                }}
                slotProps={{
                    loadingOverlay: {
                        variant: "skeleton",
                        noRowsVariant: "skeleton"
                    }
                }}
                sx={{
                    ...UPLOAD_HISTORY_GRID_STYLES,
                    flex: 1,
                    minHeight: 0,
                    minWidth: 0,
                    overflow: "hidden"
                }}
            />
        </Box>
    );
};

export default DuePayments;