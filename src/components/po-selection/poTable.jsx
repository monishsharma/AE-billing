
import {
  Box,
  Checkbox,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from "@mui/material";

import React from "react";
import { columns } from "./selector";

const PoTable = ({
  data,
  invoiceId,
  selectedPo,
  selectedItems,
  isCompanyAshok,
  handleSelectItem,
  handleQtyChange,
  getInvoiceListConnect
}) => {

  const poItems = data?.[selectedPo]?.items || [];

  const isEditMode = Boolean(invoiceId);

  const [invoiceQtyMap, setInvoiceQtyMap] = React.useState({});
  const [loading, setLoading] = React.useState(false);

  const getStatus = (availableQty, remainingQty) => {
    if (remainingQty === availableQty) return "Pending";
    if (remainingQty === 0) return "Completed";
    return "Partial";
  };

  const cols = React.useMemo(
    () => columns({ isCompanyAshok, isEditMode, getStatus }),
    [isCompanyAshok, isEditMode]
  );

  React.useEffect(() => {
    let active = true;

    const fetchInvoiceItems = async () => {
      if (!invoiceId) {
        setInvoiceQtyMap({});
        return;
      }

      try {
        setLoading(true);

        const res = await getInvoiceListConnect({ id: invoiceId });

        if (!active) return;

        const storedItems = res?.goodsDescription?.items || [];

        const map = storedItems.reduce((acc, item) => {
          if (item.itemId) {
            acc[item.itemId] = Number(item.qty) || 0;
          }
          return acc;
        }, {});

        setInvoiceQtyMap(map);

      } catch (error) {
        console.error("Failed to fetch invoice items:", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchInvoiceItems();

    return () => {
      active = false;
    };
  }, [invoiceId, getInvoiceListConnect]);

  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 0,
        position: "relative"
      }}
    >
      <TableContainer
        sx={{
          width: "100%",
          // maxHeight: { xs: 420, sm: 520, md: 600 },
          overflowX: "auto",
          overflowY: "auto",
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,

          "&::-webkit-scrollbar": {
            height: 7,
            width: 7
          },

          "&::-webkit-scrollbar-thumb": {
            backgroundColor: "action.disabled",
            borderRadius: 10
          }
        }}
      >
        <Table
          stickyHeader
          size="small"
          sx={{
            minWidth: { xs: 760, sm: 900 },
            tableLayout: "auto",
            borderCollapse: "separate",
            borderSpacing: 0,

            "& .MuiTableCell-root": {
              px: { xs: 1.25, sm: 2 },
              py: { xs: 1.25, sm: 1.5 },
              fontSize: "0.82rem",
              whiteSpace: "nowrap",
              borderColor: "divider"
            }
          }}
        >
          <TableHead>
            <TableRow>
              {cols.map((col) => (
                <TableCell
                  key={col.key}
                  align={col.align || "left"}
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.75rem !important",
                    color: "text.secondary",
                    textTransform: "uppercase",
                    letterSpacing: "0.035em",
                    backgroundColor: "background.paper",
                    zIndex: 2,
                    ...col.sx
                  }}
                >
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {poItems.length > 0 ? (
              poItems.map((poItem, index) => {

                const key = poItem.itemId;
                const selected = selectedItems?.[key];

                const alreadyDispatched =
                  invoiceQtyMap[key] || 0;

                const availableQty = isEditMode
                  ? (Number(poItem.pendingQty) || 0) + alreadyDispatched
                  : Number(poItem.pendingQty) || 0;

                const dispatchQty = selected?.dispatchedQty;

                const remainingQty =
                  availableQty - (Number(dispatchQty) || 0);

                const rowData = {
                  poItem,
                  index,
                  selected,
                  dispatchQty,
                  availableQty,
                  remainingQty,
                  handleQtyChange,
                  handleSelectItem,
                  data,
                  totalQty: poItem.qty,
                  selectedPo
                };

                return (
                  <TableRow
                    key={key || index}
                    hover
                    sx={{
                      backgroundColor: selected
                        ? "action.selected"
                        : "background.paper",

                      transition: "background-color 0.15s ease",

                      "&:last-child td": {
                        borderBottom: 0
                      },

                      "&:hover": {
                        backgroundColor: "action.hover"
                      }
                    }}
                  >
                    {cols.map((col) => (
                      <TableCell
                        key={col.key}
                        align={col.align || "left"}
                        sx={{
                          verticalAlign: "middle",
                          ...col.sx,
                          ...(col.getSx
                            ? col.getSx(rowData)
                            : {})
                        }}
                      >
                        {col.render(rowData)}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={cols.length}
                  align="center"
                  sx={{ py: 6 }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    No items available in this PO.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {loading && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: 3,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(255,255,255,0.55)"
          }}
        >
          <CircularProgress size={28} />
        </Box>
      )}
    </Box>
  );
};

export default PoTable;
