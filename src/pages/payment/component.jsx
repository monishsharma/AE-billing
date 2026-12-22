import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  TextField,
  InputAdornment,
  Tab,
  Tabs,
  IconButton,
  Autocomplete,
  ToggleButton, ToggleButtonGroup,
  Tooltip
} from "@mui/material";
import {
  PAYMENT_TABS,
  getSummaryCards,
  getDueSummaryCards,
  UPLOAD_HISTORY_GRID_STYLES
} from "./constant";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import CardV2 from "../../components/card-v2";
import CompanyTabs from "../../components/company-tabs";
import DatePicker from "../../shared/components/date-picker/custom-input";
import { COMPANY_TYPE } from "../../constants/app-constant";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import HeroSection from "../../components/hero-section";
import { DataGrid } from "@mui/x-data-grid";
import { getColumns } from "./column.jsx";
import PaymentDetailsModal from "./components/PaymentDetailsModal";
import PaymentStatusDialog from "./components/PaymentStatusDialog";
import { Snackbar, Alert } from "@mui/material";
import PaymentUploadDialog from "./components/PaymentUploadDialog";
import UploadHistory from "./components/uploadHistory";
import FYSelect from "../../components/FY-Select";
import AddPaymentDialog from "./components/AddPaymentDialog";
import { debounce } from "../../helpers/debounce.js";
import CloseIcon from "@mui/icons-material/Close";
import DuePayments from "./components/duePayments";
import { formatAmount } from "../../helpers/price-formatter.js";
import PdcClearanceBanner from "./components/PdcClearanceBanner.jsx";
import moment from "moment";


const Payments = ({
  config,
  payments,
  getPaymentConnect,
  uploadPaymentFileConnect,
  updatePaymentStatusConnect,
  deletePaymentEntryConnect,
  getUploadHistoryConnect,
  getImportDetailsConnect,
  getInvoiceListConnect,
  makePaymentEntryConnect,
  deletePaymentConnect,
  getDuePaymentsConnect,
  notfications
}) => {

  const navigate = useNavigate();
  const { company } = useParams();

  const { vendorsList, appConfig } = config || {};
  const { summary, isLoading, payments: paymentsData, isSubmitting, uploadHistory } = payments;

  const [paymentAction, setPaymentAction] = useState(null);

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success"
  });

  const isCompanyAshok = company === COMPANY_TYPE.ASHOK;

  const [isRemoving, setIsRemoving] = useState(false);
  const [financialYear, setFinancialYear] = useState(() => {
    const now = new Date();

    return now.getMonth() >= 3
      ? now.getFullYear()
      : now.getFullYear() - 1;
  });

  const [searchParams, setSearchParams] = useSearchParams();

  const requestedTab = searchParams.get("tab");

  const validTabs = [
    PAYMENT_TABS.ALL,
    "DUE_PAYMENT",
    isCompanyAshok ? "UPLOAD_HISTORY" : "PDC"
  ];

  const activeTab = validTabs.includes(requestedTab)
    ? requestedTab
    : PAYMENT_TABS.ALL;

  const setActiveTab = (tab) => {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);

      if (tab === PAYMENT_TABS.ALL) {
        params.delete("tab");
      } else {
        params.set("tab", tab);
      }

      params.delete("filter");

      return params;
    });
  };



  const isPaymentSubmitting = isSubmitting || isRemoving;
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [addPaymentOpen, setAddPaymentOpen] = useState(false);
  const [dueSummary, setDueSummary] = useState({});
  const [isDueLoading, setIsDueLoading] = useState(true);
  const [duePeriod, setDuePeriod] = useState("MONTHLY");
  const [dueRefreshKey, setDueRefreshKey] = useState(0);

  const [dueDate, setDueDate] = useState(new Date());

  const [dueFinancialYear, setDueFinancialYear] = useState(
    new Date().getMonth() >= 3
      ? new Date().getFullYear()
      : new Date().getFullYear() - 1
  );

  const requestedPdcFilter = searchParams.get("filter");

  const pdcFilter =
    activeTab === "PDC" &&
      ["TODAY", "OVERDUE", "UPCOMING"].includes(requestedPdcFilter)
      ? requestedPdcFilter
      : "ALL";

  const setPdcFilter = (filter) => {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);

      if (filter === "ALL") {
        params.delete("filter");
      } else {
        params.set("filter", filter);
      }

      return params;
    });
  };

  const isDuePayments = activeTab === "DUE_PAYMENT";
  const isUploadHistory = activeTab === "UPLOAD_HISTORY";
  const isPdcTab = activeTab === "PDC";
  const showPeriodFilter = !isUploadHistory && !isPdcTab;
  const summaryCards = isDuePayments
    ? getDueSummaryCards(dueSummary)
    : getSummaryCards(isCompanyAshok, summary);

  const filteredCustomers = React.useMemo(
    () => (vendorsList || []).filter(
      (vendor) => vendor.type === company
    ),
    [vendorsList, company]
  );

  const handleAddPaymentSuccess = async () => {
    if (isDuePayments) {
      setDueRefreshKey(prev => prev + 1);
      return;
    }

    await fetchPayments();
  };

  const handleDebouncedSearch = React.useMemo(
    () => debounce(setDebouncedSearch, 400),
    []
  );

  const handleSearchChange = (event) => {
    const value = event?.target?.value || "";

    setSearch(value);

    if (!value.trim()) {
      handleDebouncedSearch.cancel();
      setDebouncedSearch("");
      return;
    }

    handleDebouncedSearch(value.trim());
  };

  const fetchPayments = React.useCallback(() => {
    if (
      !company ||
      activeTab === "UPLOAD_HISTORY" ||
      activeTab === "DUE_PAYMENT"
    ) return;

    const params = { company };

    // PDC cheques
    if (activeTab === "PDC") {
      params.status = "PDC_RECEIVED";
    }

    // Monthly filter
    if (duePeriod === "MONTHLY" && dueDate) {
      params.month = dueDate.getMonth() + 1;
      params.year = dueDate.getFullYear();
    }

    // Financial year filter
    if (duePeriod === "YEARLY") {
      params.financialYear = dueFinancialYear;
    }

    // Search filter
    if (debouncedSearch) {
      params.search = debouncedSearch;
    }

    // Customer filter
    if (!isCompanyAshok && selectedCustomer) {
      params.customerId = selectedCustomer._id;
    }

    return getPaymentConnect(params).catch(console.log);

  }, [
    company,
    activeTab,
    duePeriod,
    dueDate,
    dueFinancialYear,
    selectedCustomer,
    debouncedSearch,
    isCompanyAshok,
    getPaymentConnect
  ]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  useEffect(() => {
    return () => handleDebouncedSearch.cancel();
  }, [handleDebouncedSearch]);

  const handlePaymentStatusChange = (payment, status) => {
    setPaymentAction({ payment, status });
  };

  const handleConfirmPaymentStatus = async () => {
    if (!paymentAction || isPaymentSubmitting) return;

    const { payment, status } = paymentAction;

    try {
      let response;

      if (status === "REMOVE") {
        setIsRemoving(true);

        response = await deletePaymentConnect(payment._id);
      } else {
        response = await updatePaymentStatusConnect({
          paymentId: payment._id,
          status
        });
      }

      setPaymentAction(null);

      setNotification({
        open: true,
        message: response.message,
        severity: "success"
      });

      await fetchPayments();

    } catch (error) {
      setNotification({
        open: true,
        message: error.error || error.message || "Something went wrong",
        severity: "error"
      });
    } finally {
      setIsRemoving(false);
    }
  };

  const handleRemovePayment = (payment) => {
    setPaymentAction({
      payment,
      status: "REMOVE"
    });
  };

  const columns = React.useMemo(
    () => getColumns({
      isCompanyAshok,
      vendorsList,
      handlePaymentStatusChange,
      isSubmitting: isPaymentSubmitting,
      handleViewPayment: setSelectedPayment,
      handleRemovePayment
    }),
    [isCompanyAshok, vendorsList]
  );



  const handleChange = (event, newValue) => {
    handleDebouncedSearch.cancel();
    setSelectedCustomer(null);
    setSearch("");
    setDebouncedSearch("");

    navigate(`/payment/${newValue}`);
  };


  const handleUploadSuccess = async () => {
    if (activeTab === "UPLOAD_HISTORY") {
      setActiveTab("ALL");
      return;
    }

    await fetchPayments();
  };

  const filteredPayments = React.useMemo(() => {
    const rows = paymentsData || [];

    if (activeTab !== "PDC" || pdcFilter === "ALL") {
      return rows;
    }

    const today = moment()
      .utcOffset(330)
      .format("YYYY-MM-DD");

    return rows.filter((payment) => {
      if (!payment.paymentDate) return false;

      const date = moment(payment.paymentDate)
        .utcOffset(330)
        .format("YYYY-MM-DD");

      switch (pdcFilter) {
        case "TODAY":
          return date === today;

        case "OVERDUE":
          return date < today;

        case "UPCOMING":
          return date > today;

        default:
          return true;
      }
    });
  }, [paymentsData, activeTab, pdcFilter]);


  const renderPayments = () => (
    <Box sx={{ py: 2 }}>

      {/* Summary Cards */}
      {!isUploadHistory &&
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(1, minmax(0, 1fr))",
              sm: "repeat(2, minmax(0, 1fr))",
              lg: `repeat(${summaryCards.length}, minmax(0, 1fr))`
            },
            gap: 2,
            mb: 3
          }}
        >
          {summaryCards.map((card, index) => (
            <Box
              key={card.label}
              onClick={
                card.targetTab
                  ? () => setActiveTab(card.targetTab)
                  : undefined
              }
              sx={{
                minWidth: 0,
                ...(card.targetTab && {
                  cursor: "pointer",
                  transition: "transform 0.2s ease, box-shadow 0.2s ease",
                  borderRadius: "14px",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)"
                  }
                })
              }}
            >
              <Tooltip
                title={
                  card.showCurrency !== false &&
                    typeof card.amount === "number"
                    ? card.amount.toLocaleString("en-IN", {
                      style: "currency",
                      currency: "INR"
                    })
                    : ""
                }
                arrow
                placement="top"
              >
                <Box sx={{ minWidth: 0 }}>
                  <CardV2
                    key={card.label}
                    index={index}
                    title={card.label}
                    value={formatAmount(card.amount)}

                    isLoading={isDuePayments ? isDueLoading : isLoading}

                    showCurrency={card.showCurrency ?? true}
                    bgColor={card.bgColor}
                    cardIcon={card.icon}
                    iconColor={card.iconColor}
                    cardIconBgColor={card.iconBGColor}
                    spanText={card.spanText}
                    showGrowth={false}
                  />
                </Box>
              </Tooltip>

            </Box>

          ))}
        </Box>
      }

      {!isCompanyAshok &&
        activeTab !== "PDC" &&
        !isLoading && (
          <PdcClearanceBanner
            summary={summary}
            onViewCheques={() => {
              setSearchParams(prev => {
                const params = new URLSearchParams(prev);

                params.set("tab", "PDC");
                params.set(
                  "filter",
                  summary.overdueChequeCount > 0
                    ? "OVERDUE"
                    : "TODAY"
                );

                return params;
              });
            }}
          />
        )}

      {/* Payment Tabs */}
      <Tabs
        value={activeTab}
        onChange={(_, value) => setActiveTab(value)}
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          mb: 2,
          minHeight: 42,
          "& .MuiTab-root": {
            textTransform: "none",
            minHeight: 42,
            fontWeight: 500
          }
        }}
      >
        <Tab label="All Payments" value="ALL" />

        {isCompanyAshok ? (
          <Tab
            label="Upload History"
            value="UPLOAD_HISTORY"
          />
        ) : (
          <Tab
            label="PDC Cheques"
            value="PDC"
          />
        )}
        <Tab
          label="Due Payments"
          value={"DUE_PAYMENT"}
        />
      </Tabs>

      {/* Filters and Actions */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
          mb: 2
        }}
      >
        {activeTab === "PDC" ? (
          <ToggleButtonGroup
            value={pdcFilter}
            exclusive
            size="small"
            onChange={(_, value) => {
              if (value) setPdcFilter(value);
            }}
            sx={{
              width: { xs: "100%", sm: "auto" },
              "& .MuiToggleButton-root": {
                px: { xs: 1, sm: 2 },
                py: 0.8,
                fontSize: 12,
                fontWeight: 500,
                textTransform: "none",
                whiteSpace: "nowrap",
                flex: { xs: 1, sm: "initial" },
                "&.Mui-selected": {
                  bgcolor: "#EFF6FF",
                  color: "#2563EB",
                  fontWeight: 600,
                  "&:hover": {
                    bgcolor: "#DBEAFE"
                  }
                }
              }
            }}
          >
            <ToggleButton value="ALL">All</ToggleButton>
            <ToggleButton value="TODAY">Due Today</ToggleButton>
            <ToggleButton value="OVERDUE">Overdue</ToggleButton>
            <ToggleButton value="UPCOMING">Upcoming</ToggleButton>
          </ToggleButtonGroup>
        ) : (
          <TextField
            size="small"
            placeholder={
              activeTab === "UPLOAD_HISTORY"
                ? "Search files..."
                : isDuePayments
                  ? "Search invoices..."
                  : "Search payments..."
            }
            value={search}
            onChange={handleSearchChange}
            sx={{
              width: {
                xs: "100%",
                sm: 280
              }
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: search ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    aria-label="Clear search"
                    onClick={() => handleSearchChange("")}
                    edge="end"
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : null
            }}
          />
        )}



        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1
          }}
        >

          {(!isCompanyAshok || isDuePayments) && (
            <Autocomplete
              size="small"
              options={filteredCustomers}
              value={selectedCustomer}
              onChange={(_, value) => setSelectedCustomer(value)}
              getOptionLabel={(option) => option.label || ""}
              isOptionEqualToValue={(option, value) =>
                option._id === value._id
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="All Customers"
                />
              )}
              sx={{ width: 230, flexShrink: 0 }}
            />
          )}




        </Box>
      </Box>
      <Box
        sx={{
          width: "100%",
          height: isUploadHistory
            ? "calc(100dvh - 190px)"
            : "calc(100dvh - 320px)",
          minHeight: 450,
          ...(isDuePayments && {
            overflow: "hidden",
            minWidth: 0
          })
        }}
      >
        {
          activeTab === "UPLOAD_HISTORY" ? (
            <UploadHistory
              financialYear={financialYear}
              uploadHistory={uploadHistory}
              isLoading={isLoading}
              search={debouncedSearch}
              getImportDetailsConnect={getImportDetailsConnect}
              getUploadHistoryConnect={getUploadHistoryConnect}
            />
          ) : isDuePayments ? (
            <DuePayments
              company={company}
              customerId={selectedCustomer?._id}
              search={debouncedSearch}
              vendorsList={vendorsList}
              appConfig={appConfig}
              getDuePaymentsConnect={getDuePaymentsConnect}
              setDueSummary={setDueSummary}
              setIsDueLoading={setIsDueLoading}
              duePeriod={duePeriod}
              refreshKey={dueRefreshKey}
              dueDate={dueDate}
              dueFinancialYear={dueFinancialYear}
            />
          )
            :
            <DataGrid
              rows={filteredPayments}
              columns={columns}
              getRowId={(row) => row._id}
              loading={isLoading}
              disableRowSelectionOnClick
              rowHeight={48}
              columnHeaderHeight={45}
              pageSizeOptions={[10, 25, 50, 100]}
              slotProps={{
                loadingOverlay: {
                  variant: "skeleton",
                  noRowsVariant: "skeleton"
                }
              }}
              sx={{
                ...UPLOAD_HISTORY_GRID_STYLES
              }}
            />
        }
      </Box>


    </Box>
  );

  return (
    <div className="mt-2">


      <Box
        sx={{
          display: "flex",
          flexDirection: {
            xs: "column",
            md: "row"
          },
          justifyContent: "space-between",
          alignItems: {
            xs: "stretch",
            md: "center"
          },
          width: "100%",
          gap: 2
        }}
      >
        <HeroSection
          pageTitle="Payment"
          showButton={false}
        />

        <Box
          sx={{
            display: "flex",
            gap: {
              xs: 1.5,
              md: 2
            },
            flexDirection: {
              xs: "column-reverse",
              md: "row"
            },
            alignItems: {
              xs: "stretch",
              md: "center"
            },
            width: {
              xs: "100%",
              md: "auto"
            },
            minWidth: 0
          }}
        >
          {
            showPeriodFilter &&
            <ToggleButtonGroup
              exclusive
              size="small"
              value={duePeriod}
              onChange={(_, value) => {
                if (value) setDuePeriod(value);
              }}
              sx={{
                width: {
                  xs: "100%",
                  md: "auto"
                },
                height: 40,
                p: "3px",
                gap: "3px",
                borderRadius: "10px",
                backgroundColor: "#F1F5F9",
                border: "1px solid #E2E8F0",

                "& .MuiToggleButtonGroup-grouped": {
                  flex: {
                    xs: 1,
                    md: "initial"
                  },
                  border: "none",
                  borderRadius: "7px !important",
                  margin: "0 !important",
                  px: 2,
                  fontSize: "12px",
                  fontWeight: 600,
                  textTransform: "none",
                  color: "#64748B"
                },

                "& .MuiToggleButton-root.Mui-selected": {
                  backgroundColor: "#FFFFFF",
                  color: "#2563EB",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.10)"
                },

                "& .MuiToggleButton-root.Mui-selected:hover": {
                  backgroundColor: "#FFFFFF"
                }
              }}
            >
              <ToggleButton value="MONTHLY">
                Monthly
              </ToggleButton>

              <ToggleButton value="YEARLY">
                Yearly
              </ToggleButton>
            </ToggleButtonGroup>
          }

          {showPeriodFilter && duePeriod === "MONTHLY" && (
            <Box
              sx={{
                width: {
                  xs: "100%",
                  md: "auto"
                },
                "& .react-datepicker-wrapper": {
                  width: "100%"
                },
                "& .react-datepicker__input-container": {
                  width: "100%"
                },
                "& button, & input": {
                  width: "100%"
                }
              }}
            >
              <DatePicker
                selected={dueDate}
                showMonthYearPicker={true}
                dateFormat="MMMM, YYYY"
                onChange={setDueDate}
                withPortal={true}
                customInput={true}
              />
            </Box>
          )}

          {(isUploadHistory || (showPeriodFilter && duePeriod === "YEARLY")) && (
            <Box
              sx={{
                width: {
                  xs: "100%",
                  md: 180
                },
                flexShrink: 0,
                "& .MuiFormControl-root": {
                  width: "100%"
                }
              }}
            >
              <FYSelect
                value={isUploadHistory ? financialYear : dueFinancialYear}
                setValue={isUploadHistory ? setFinancialYear : setDueFinancialYear}
              />
            </Box>
          )}

          {isCompanyAshok && !isDuePayments && (
            <Button
              sx={{
                width: {
                  xs: "100%",
                  md: "auto"
                },
                whiteSpace: "nowrap"
              }}
              variant="outlined"
              className="outlinedCustomBtn"
              startIcon={<FileUploadOutlinedIcon />}
              onClick={() => setUploadDialogOpen(true)}
            >
              Upload Excel
            </Button>
          )}

          {!isUploadHistory && (
            <Button
              sx={{
                width: {
                  xs: "100%",
                  md: "auto"
                },
                whiteSpace: "nowrap"
              }}
              variant="contained"
              className="customBtn"
              startIcon={<AddIcon />}
              onClick={() => setAddPaymentOpen(true)}
            >
              Add Payment
            </Button>
          )}
        </Box>
      </Box>
      <CompanyTabs
        value={company}
        renderContent={renderPayments}
        onChange={handleChange}
      />
      <PaymentDetailsModal
        open={Boolean(selectedPayment)}
        payment={selectedPayment}
        onClose={() => setSelectedPayment(null)}
      />
      <PaymentStatusDialog
        paymentAction={paymentAction}
        isSubmitting={isPaymentSubmitting}
        onClose={() => setPaymentAction(null)}
        onConfirm={handleConfirmPaymentStatus}
      />
      {isCompanyAshok && (
        <PaymentUploadDialog
          open={uploadDialogOpen}
          onClose={() => setUploadDialogOpen(false)}
          onUpload={uploadPaymentFileConnect}
          onSuccess={handleUploadSuccess}
        />
      )}
      <AddPaymentDialog
        open={addPaymentOpen}
        onClose={() => setAddPaymentOpen(false)}
        company={company}
        vendorsList={vendorsList}
        onSuccess={handleAddPaymentSuccess}
        setSnackbar={setNotification}
        getInvoiceListConnect={getInvoiceListConnect}
        makePaymentEntryConnect={makePaymentEntryConnect}
      />

      <Snackbar
        open={notification.open}
        autoHideDuration={3500}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right"
        }}
        onClose={(_, reason) => {
          if (reason === "clickaway") return;

          setNotification(prev => ({
            ...prev,
            open: false
          }));
        }}
      >
        <Alert
          severity={notification.severity}
          variant="filled"
          onClose={() => setNotification(prev => ({
            ...prev,
            open: false
          }))}
          sx={{
            width: "100%",
            borderRadius: "10px",
            alignItems: "center",
            boxShadow: "0 4px 16px rgba(0,0,0,0.12)"
          }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default Payments;