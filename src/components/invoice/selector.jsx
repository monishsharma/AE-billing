// columns.js
import React from "react";
import { IconButton, Chip, Checkbox, Typography, Button, Tooltip } from "@mui/material";
// import FileCopyIcon from "@mui/icons-material/FileCopy";
import DownloadIcon from "@mui/icons-material/Download";
// import ReceiptIcon from '@mui/icons-material/Receipt';
import moment from "moment";
import ContentPasteIcon from '@mui/icons-material/ContentPaste';
import { CG_URL, COMPANY_TYPE, PAYMENT_STATUS, PAYMENT_STATUS_COLOR, PAYMENT_STATUS_LABEL } from "../../constants/app-constant";
import PDFICON from "../../assets/pdf2.svg";
import CustomTooltip from "../../shared/components/customTooltip";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

export const getColumns = ({ handleDownloadClick, chekboxhandler, value, vendorsList, handleViewPaymentHistory }) => {
  const isCompanyAshok = value === COMPANY_TYPE.ASHOK;

  const findCustomerName = (row) => {
    const customerId = row?.buyerDetail?.customer;
    const vendor = vendorsList?.find(vendor => vendor._id == customerId);
    const branches = vendor?.plantRows || [];
    return branches.length === 1 ? `${vendor.label}` : `${row?.buyerDetail.label || row?.buyerDetail.customerName || row?.buyerDetail.customer}`;

  }

  return [
    {
      field: "",
      width: 10,
      sortable: false,
      scrollbarsize: false,
      renderCell: (params) => (
        <Checkbox
          id=""
          disabled={params.row.paymentStatus === PAYMENT_STATUS.PDC_RECEIVED}
          sx={{
            // color: "#6c5ce7",
            // color: '#pink', // Color when unchecked
            '&.Mui-checked': {
              color: '#6c5ce7', // Color when checked
            },
          }}
          checked={params.row.paid}
          onClick={(e) => chekboxhandler(e, params.row)}
        />
      ),
    },
    {
      field: "Bill",
      renderHeader: () => <strong>Bill</strong>,
      sortable: false,
      width: 100,
      renderCell: (params) => (
        <Button
          variant="outlined"
          size="small"
          startIcon={
            <PictureAsPdfIcon />
          }
          onClick={(e) => {
            e.stopPropagation();
            handleDownloadClick(e, params.row);
          }}
          sx={{
            textTransform: "none",
            fontSize: "12px",
            minWidth: 76,
            px: 1,
            py: 0.5,
            borderRadius: "7px",
            borderColor: "#e0e0e0",
            color: "#333",
            backgroundColor: "#fff",
            "& .MuiButton-startIcon": {
              mr: 0.6,
            },
            "&:hover": {
              borderColor: "#d32f2f",
              backgroundColor: "rgba(211,47,47,0.04)",
              "& .MuiSvgIcon-root": {
                color: "#d32f2f",
              },
            },

          }}
        >
          PDF
        </Button>
      ),
    },
    ...(isCompanyAshok ? [
      {
        field: "ASN",
        renderHeader: () => {
          return <strong>ASN</strong>;
        },
        sortable: false,
        width: 60,
        renderCell: (params) => {
          const asnNumber = params?.row?.shippingDetail.asn || "";
          const text = <IconButton sx={{ color: "#6c5ce7" }} aria-label="add an alarm" onClick={(e) => {
            e.stopPropagation();
            window.open(`${CG_URL}${asnNumber}`, '_blank')
          }}>
            <DownloadIcon />

          </IconButton>;
          return (
            asnNumber &&
            <CustomTooltip title="Download ASN Document" text={text} />


          );
        },

      },

    ] : []),
    {
      field: "invoiceNo",
      renderHeader: () => (
        <strong>
          Invoice No
        </strong>
      ),
      sortable: true,
      minWidth: 125,
      valueGetter: (params, row) => row?.invoiceDetail?.invoiceNO ?? "",
      renderCell: (params) => {
        return (
          <Typography
            variant="body2"
            fontWeight={500}
            color={moment(params?.row?.invoiceDetail.invoiceDate).isSame(moment(), 'day') ? "#6c5ce7" : "black"}
            sx={{
              height: "100%",
              display: "flex",
              alignItems: "center"
            }}
          >
            {params?.row?.invoiceDetail.invoiceNO}
          </Typography>
        )
      }
    },
    {
      field: "Description",
      renderHeader: () => (
        <strong>
          Description
        </strong>
      ),
      minWidth: 250,
      sortable: false,
      renderCell: (params) => {
        const text = params?.row?.goodsDescription?.items?.[0]?.description || "-";
        const getTitle = () => {
          const allText = params?.row?.goodsDescription?.items
            ?.map((item) => `${item.sno}, ${item.description}, WO:${item.wo}  QTY: ${item.qty} ${params?.row?.goodsDescription?.type || ""}`)
            .join("\n");
          return allText || "-";
        }
        return (

          <CustomTooltip title={getTitle()} text={text} />

        );
      },
    },
    ...(!isCompanyAshok ? [
      {
        field: "Billed To",
        renderHeader: () => <strong>Billed To</strong>,
        minWidth: 150,
        sortable: false,
        valueGetter: (params, row) => findCustomerName(row),
      }
    ] : []),
    {
      field: "P.O. No",
      renderHeader: () => (
        <strong>
          PO
        </strong>
      ),
      sortable: false,
      minWidth: 150,
      valueGetter: (params, row) => `${row?.goodsDescription.poDisplay || row?.goodsDescription.po}`,
    },
    {
      field: "date",
      renderHeader: () => (
        <strong>
          Date
        </strong>
      ),
      sortable: true,
      minWidth: 120,

      sortComparator: (v1, v2) => {
        const d1 = moment(v1, "ll", true);
        const d2 = moment(v2, "ll", true);

        if (!d1.isValid() && !d2.isValid()) return 0;
        if (!d1.isValid()) return -1;
        if (!d2.isValid()) return 1;

        return d1.valueOf() - d2.valueOf(); // ascending order
      },
      valueGetter: (params, row) =>
        row?.invoiceDetail?.invoiceDate
          ? moment(row.invoiceDetail.invoiceDate).format("ll")
          : "-",
    },

    {
      field: "Amount",
      renderHeader: () => <strong>Amount</strong>,
      sortable: true,
      // flex: 1,
      minWidth: 120,
      valueGetter: (params, row) =>
        parseFloat(row?.goodsDescription?.Total || 0).toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
      renderCell: (params) => (
        <div >
          <span >
            ₹ {params.value}
          </span>
        </div>
      ),
    },
    {
      field: "status",
      minWidth: 140,
      sortable: false,
      renderHeader: () => <strong>Status</strong>,
      renderCell: (params) => {
        const status = params.row?.paymentStatus ||
          (params.row?.paid
            ? PAYMENT_STATUS.CLEARED
            : PAYMENT_STATUS.PENDING);

        const label = PAYMENT_STATUS_LABEL[status];
        const color = PAYMENT_STATUS_COLOR[status];

        const isClickable =
          status === PAYMENT_STATUS.CLEARED ||
          status === PAYMENT_STATUS.PDC_RECEIVED;

        return (
          <div className="status-cell">
            <Tooltip
              title={isClickable ? "View payment details" : ""}
              arrow
              placement="top"
            >
              <Chip
                label={label}
                size="small"
                variant="outlined"
                color={color}
                className="status-chip"
                clickable={isClickable}
                onClick={
                  isClickable
                    ? (e) => {
                      e.stopPropagation();
                      handleViewPaymentHistory(params.row);
                    }
                    : undefined
                }
                deleteIcon={
                  isClickable
                    ? <ChevronRightIcon />
                    : undefined
                }
                onDelete={
                  isClickable
                    ? (e) => {
                      e.stopPropagation();
                      handleViewPaymentHistory(params.row);
                    }
                    : undefined
                }
                sx={{
                  cursor: isClickable ? "pointer" : "default",
                  "& .MuiChip-deleteIcon": {
                    fontSize: 16,
                    color: "inherit",
                    opacity: 0.75,
                    mr: "4px",
                    ml: "-4px",
                    "&:hover": {
                      color: "inherit",
                      opacity: 1
                    }
                  }
                }}
              />
            </Tooltip>

            {/* <div className="gmail-actions">
              <Button
                variant="outlined"
                startIcon={<ContentPasteIcon />}
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  navigator.clipboard.writeText(label);
                }}
              >
                Copy
              </Button>
            </div> */}
          </div>
        );
      },
    }

    // Example action column for marking paid:
  ]
};
