import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  Typography,
  TextField,
  InputAdornment,
  Tab,
  Tabs,
  IconButton,
  Autocomplete
} from "@mui/material";
import {
  PAYMENT_TABS,
  PAYMENT_TAB_LABELS,
  getSummaryCards,
  formatAmount,
  UPLOAD_HISTORY_GRID_STYLES
} from "./constant";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import CardV2 from "../../components/card-v2";
import CompanyTabs from "../../components/company-tabs";
import DatePicker from "../../shared/components/date-picker/custom-input";
import { COMPANY_TYPE } from "../../constants/app-constant";
import { useNavigate, useParams } from "react-router-dom";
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
  makePaymentEntryConnect
}) => {

  const navigate = useNavigate();
  const { company } = useParams();

  const { vendorsList } = config || {};
  const { summary, isLoading, payments: paymentsData, isSubmitting, uploadHistory } = payments;

  const [paymentAction, setPaymentAction] = useState(null);

  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success"
  });

  const [isRemoving, setIsRemoving] = useState(false);
  const [financialYear, setFinancialYear] = useState(() => {
    const now = new Date();

    return now.getMonth() >= 3
      ? now.getFullYear()
      : now.getFullYear() - 1;
  });

  const isPaymentSubmitting = isSubmitting || isRemoving;
  const [dateValue, setDateValue] = useState(new Date());
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [activeTab, setActiveTab] = useState(PAYMENT_TABS.ALL);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [addPaymentOpen, setAddPaymentOpen] = useState(false);

  const isCompanyAshok = company === COMPANY_TYPE.ASHOK;
  const summaryCards = getSummaryCards(isCompanyAshok, summary);

  const filteredCustomers = React.useMemo(
    () => (vendorsList || []).filter(
      (vendor) => vendor.type === company
    ),
    [vendorsList, company]
  );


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
    if (!company || activeTab === "UPLOAD_HISTORY") return;

    const params = { company };

    if (activeTab === "PDC") {
      params.status = "PDC_RECEIVED";
    }

    if (dateValue) {
      params.month = dateValue.getMonth() + 1;
      params.year = dateValue.getFullYear();
    }

    if (debouncedSearch) {
      params.search = debouncedSearch;
    }

    if (!isCompanyAshok && selectedCustomer) {
      params.customerId = selectedCustomer._id;
    }

    return getPaymentConnect(params).catch(console.log);

  }, [
    company,
    dateValue,
    activeTab,
    selectedCustomer,
    debouncedSearch,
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

        response = await deletePaymentEntryConnect(
          payment.invoices[0].invoiceId,
          payment.status
        );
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

      const params = { company };

      if (activeTab === "PDC") {
        params.status = "PDC_RECEIVED";
      }

      if (dateValue) {
        params.month = dateValue.getMonth() + 1;
        params.year = dateValue.getFullYear();
      }

      try {
        await getPaymentConnect(params);
      } catch (error) {
        setNotification({
          open: true,
          message: "Payment updated, but listing refresh failed.",
          severity: "warning"
        });
      }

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
    setActiveTab("ALL");

    navigate(`/payment/${newValue}`);
  };

  const handleDateChange = (date) => {
    setDateValue(date);
  };

  const handleUploadSuccess = async () => {
    if (activeTab === "UPLOAD_HISTORY") {
      setActiveTab("ALL");
      return;
    }

    const params = { company };

    if (dateValue) {
      params.month = dateValue.getMonth() + 1;
      params.year = dateValue.getFullYear();
    }

    await getPaymentConnect(params);
  };


  const renderPayments = () => (
    <Box sx={{ py: 2 }}>

      {/* Summary Cards */}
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
          <CardV2
            key={card.label}
            index={index}
            title={card.label}
            value={Number(card.amount || 0).toLocaleString("en-IN", {
              maximumFractionDigits: 2
            })}
            bgColor={card.bgColor}
            isLoading={isLoading}
            cardIcon={card.icon}
            iconColor={card.iconColor}
            cardIconBgColor={card.iconBGColor}
            spanText={card.spanText}
            showGrowth={false}
            showCurrency={true}
          />
        ))}
      </Box>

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
        <TextField
          size="small"
          placeholder={activeTab === "UPLOAD_HISTORY"
            ? "Search files..."
            : "Search payments..."}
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


        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1
          }}
        >
          {!isCompanyAshok && (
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
          {activeTab === "ALL" && (
            <DatePicker
              selected={dateValue}
              showMonthYearPicker={true}
              dateFormat="MMMM, YYYY"
              onChange={handleDateChange}
              withPortal={true}
              customInput={true}
            />
          )}

          {isCompanyAshok && (
            <Button
              variant="outlined"
              className="outlinedCustomBtn"
              startIcon={<FileUploadOutlinedIcon />}
              onClick={() => setUploadDialogOpen(true)}
            >
              Upload Excel
            </Button>
          )}

          {activeTab === "UPLOAD_HISTORY" && (
            <Box sx={{ width: 180, flexShrink: 0 }}>
              <FYSelect
                value={financialYear}
                setValue={setFinancialYear}
              />
            </Box>
          )}

          {
            activeTab !== "UPLOAD_HISTORY" &&
            <Button
              variant="contained"
              className="customBtn"
              startIcon={<AddIcon />}
              onClick={() => setAddPaymentOpen(true)}
            >
              Add Payment
            </Button>
          }
        </Box>
      </Box>
      <Box
        sx={{
          width: "100%",
          height: "calc(100dvh - 320px)",
          minHeight: 450
        }}
      >
        {
          activeTab === "UPLOAD_HISTORY" ?
            <UploadHistory
              financialYear={financialYear}
              uploadHistory={uploadHistory}
              isLoading={isLoading}
              search={debouncedSearch}
              getImportDetailsConnect={getImportDetailsConnect}
              getUploadHistoryConnect={getUploadHistoryConnect}
            />
            :
            <DataGrid
              rows={paymentsData || []}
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
      <HeroSection
        pageTitle="Payment"
        showButton={false}
      />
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
        onSuccess={fetchPayments}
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