// columns.js
import React from "react";
import { IconButton, Chip, Checkbox, Typography, Button} from "@mui/material";
// import FileCopyIcon from "@mui/icons-material/FileCopy";
import DownloadIcon from "@mui/icons-material/Download";
// import ReceiptIcon from '@mui/icons-material/Receipt';
import moment from "moment";
import ContentPasteIcon from '@mui/icons-material/ContentPaste';
import { CG_URL, COMPANY_TYPE } from "../../constants/app-constant";
import PDFICON from "../../assets/pdf2.svg";
import CustomTooltip from "../../shared/components/customTooltip";


export const getColumns = ({ handleDownloadClick, chekboxhandler, value, vendorsList }) => {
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
      renderHeader: () => (
        <strong>
          Bill
        </strong>
      ),
      sortable: false,
      width: 90,
      renderCell: (params) => {
        return (
          (
            <>
              <Button
                color="error"
                variant="contained"
                startIcon={<img src={PDFICON} alt="PDF" style={{ width: 16, fill: "white" }} />}
                // className="customBtn"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDownloadClick(e, params.row);
                }}
                size="small"
              >
                PDF
              </Button>
              {/* <IconButton
              color="primary"
              onClick={(e) => {
                e.stopPropagation();
                handleDownload(e, params.row);
              }}
              size="small"
            >
              <FileCopyIcon />
            </IconButton>
            <IconButton
              color="primary"
              onClick={(e) => {
                e.stopPropagation();
                handleDownload(e, params.row, true

                );
              }}
              size="small"
            >
              <ReceiptIcon />
            </IconButton> */}
            </>
          )
        )
      },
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
          return (
            asnNumber &&
            // <Button
            //   color="secondary"
            //   variant="contained"
            // // className="customBtn"
            //   onClick={(e) => {
            //     e.stopPropagation();
            //     window.open(`${CG_URL}${asnNumber}`, '_blank')
            //   }}
            //   size="small"
            // >
            //   ASN
            // </Button>
            <IconButton sx={{ color: "#6c5ce7" }} aria-label="add an alarm" onClick={(e) => {
              e.stopPropagation();
              window.open(`${CG_URL}${asnNumber}`, '_blank')
            }}>
              <DownloadIcon />
            </IconButton>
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
      minWidth: 120,
      sortable: false,
      renderHeader: () => <strong>Status</strong>,
      renderCell: (params) => {
        const paid = params.row?.paid;

        return (
          <div className="status-cell">
            <Chip
              label={paid ? "Paid" : "Pending"}
              size="small"
              variant="outlined"
              color={paid ? "success" : "warning"}
              className="status-chip"
            />

            <div className="gmail-actions">
              <Button
                variant="outlined"
                startIcon={<ContentPasteIcon />}
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  navigator.clipboard.writeText(
                    paid ? "Paid" : "Unpaid"
                  );
                }}
              >
                Copy
              </Button>
            </div>
          </div>
        );
      },
    }

    // Example action column for marking paid:
  ]
};
