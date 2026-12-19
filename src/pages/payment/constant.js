
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import PendingActionsOutlinedIcon from "@mui/icons-material/PendingActionsOutlined";

export const PAYMENT_TABS = Object.freeze({
    ALL: "ALL",
    PDC: "PDC",
    UPLOAD_HISTORY: "UPLOAD_HISTORY"
});

export const PAYMENT_TAB_LABELS = Object.freeze({
    ALL: "All Payments",
    PDC: "PDC Cheques",
    UPLOAD_HISTORY: "Upload History"
});


export const getSummaryCards = (isCompanyAshok, summary = {}) => [
    {
        label: "Total Received",
        amount: summary.totalReceived || 0,
        icon: AccountBalanceWalletOutlinedIcon,
        iconColor: "#16A34A",
        iconBGColor: "#DCFCE7",
        bgColor: "linear-gradient(135deg, #F8FAFC, #E6F8EE)",
        spanText: "Selected period"
    },
    {
        label: "Total TDS",
        amount: summary.totalTds || 0,
        icon: ReceiptLongOutlinedIcon,
        iconColor: "#7C3AED",
        iconBGColor: "#EDE9FE",
        bgColor: "linear-gradient(135deg, #F8FAFC, #F0EAFE)",
        spanText: "Selected period"
    },
    ...(isCompanyAshok
        ? [
            {
                label: "Total Settled",
                amount: summary.totalSettled || 0,
                icon: CheckCircleOutlineIcon,
                iconColor: "#2563EB",
                iconBGColor: "#DBEAFE",
                bgColor: "linear-gradient(135deg, #F8FAFC, #E8F1FF)",
                spanText: "Including TDS"
            }
        ]
        : [
            {
                label: "PDC Amount",
                amount: summary.totalPdc || 0,
                icon: CalendarMonthOutlinedIcon,
                iconColor: "#EA580C",
                iconBGColor: "#FFEDD5",
                bgColor: "linear-gradient(135deg, #F8FAFC, #FFF0E3)",
                spanText: "All outstanding cheques"
            },
            {
                label: "Due for Clearance",
                amount: summary.totalDueForClearance || 0,
                icon: PendingActionsOutlinedIcon,
                iconColor: "#DB2777",
                iconBGColor: "#FCE7F3",
                bgColor: "linear-gradient(135deg, #F8FAFC, #FCE4F0)",
                spanText: "Today and earlier"
            }
        ])
];

export const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });

export const statusMap = {
    CLEARED: {
        label: "Cleared",
        color: "#16A34A"
    },
    PDC_RECEIVED: {
        label: "PDC Received",
        color: "#D97706"
    },
    BOUNCED: {
        label: "Bounced",
        color: "#DC2626"
    },
    CANCELLED: {
        label: "Cancelled",
        color: "#64748B"
    }
};

export const PAGINATION_CONFIG = {
  pagination: true,
  initialState: {
    pagination: {
      paginationModel: {
        page: 0,
        pageSize: 10,
      },
    },
  },
  pageSizeOptions: [10, 25, 50],
};

const NO_OUTLINE_MUI_STYLES = {
  "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": {
    outline: "none",
},

"& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within": {
    outline: "none",
},

"& .MuiDataGrid-sortIcon": {
    display: "none",
},

"& .MuiDataGrid-columnHeader .MuiDataGrid-iconButtonContainer": {
    display: "none",
},
}

export const PAGINATION_STYLES = {
  "& .MuiTablePagination-root": {
    overflow: "visible",
  },
  "& .MuiTablePagination-toolbar": {
    minHeight: 48,
    gap: 1,
  },
  "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": {
    margin: 0,
    fontSize: "13px",
  },
  "& .MuiTablePagination-select": {
    fontSize: "13px",
  },
  ...NO_OUTLINE_MUI_STYLES
};

export const UPLOAD_HISTORY_GRID_STYLES = {
  border: "1px solid #E2E8F0",
  borderRadius: "12px",
  backgroundColor: "#FFFFFF",
  fontSize: "13px",

  "& .MuiDataGrid-columnHeader": {
    backgroundColor: "#F8FAFC",
  },

  "& .MuiDataGrid-columnHeaderTitle": {
    fontWeight: 600,
    color: "#475569",
    fontSize: "13px",
  },

  "& .MuiDataGrid-columnSeparator": {
    display: "none",
  },

  "& .MuiDataGrid-cell": {
    borderColor: "#F1F5F9",
    display: "flex",
    alignItems: "center",
  },

  "& .MuiDataGrid-row:hover": {
    backgroundColor: "#F8FAFC",
  },

  "& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus": {
    outline: "none",
  },

  "& .MuiDataGrid-footerContainer": {
    borderTop: "1px solid #E2E8F0",
  },

  "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": {
    margin: 0,
  },

  "& .MuiDataGrid-virtualScroller, & .MuiDataGrid-scrollbar": {
    scrollbarWidth: "thin",
    scrollbarColor: "#CBD5E1 transparent",
  },
  ...NO_OUTLINE_MUI_STYLES

};