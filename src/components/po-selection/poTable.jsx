import React from "react";
import {
  Box,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme
} from "@mui/material";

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
  const theme = useTheme();

  const isMobile = useMediaQuery(
    theme.breakpoints.down("sm")
  );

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
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        const res = await getInvoiceListConnect({
          id: invoiceId
        });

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
        console.error(
          "Failed to fetch invoice items:",
          error
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchInvoiceItems();

    return () => {
      active = false;
    };
  }, [invoiceId, getInvoiceListConnect]);

  // Common row data for mobile and desktop

  const rows = poItems.map((poItem, index) => {
    const key = poItem.itemId;

    const selected = selectedItems?.[key];

    const alreadyDispatched = invoiceQtyMap[key] || 0;

    const availableQty = isEditMode
      ? (Number(poItem.pendingQty) || 0) + alreadyDispatched
      : Number(poItem.pendingQty) || 0;

    const dispatchQty = selected?.dispatchQty;

    const remainingQty =
      availableQty - (Number(dispatchQty) || 0);

    return {
      key: key || index,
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
  });

  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 0,
        maxWidth: "100%",
        position: "relative"
      }}
    >
      {rows.length === 0 ? (
        /* ================= EMPTY STATE ================= */

        <Box
          sx={{
            py: 6,
            px: 2,
            textAlign: "center",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2
          }}
        >
          <Typography
            variant="body2"
            color="text.secondary"
          >
            No items available in this PO.
          </Typography>
        </Box>
      ) : isMobile ? (
        /* ================= MOBILE VIEW ================= */

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1.5
          }}
        >
          {rows.map((rowData) => (
            <Box
              key={rowData.key}
              sx={{
                p: 2,
                minWidth: 0,
                border: "1px solid",
                borderColor: rowData.selected
                  ? "primary.main"
                  : "divider",
                borderRadius: 2,
                backgroundColor: rowData.selected
                  ? "action.selected"
                  : "background.paper",
                transition: "all 0.15s ease"
              }}
            >
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(2, minmax(0, 1fr))",
                  columnGap: 1.5,
                  rowGap: 1.5
                }}
              >
                {cols.map((col) => {
  const isDescription =
    String(col.key).toLowerCase() === "description" ||
    String(col.label).toLowerCase() === "description";

  return (
    <Box
      key={col.key}
      sx={{
        gridColumn: isDescription
          ? "1 / -1"
          : "auto",

        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 0.5,
        overflowWrap: "anywhere",

        ...(isDescription && {
          backgroundColor: "action.hover",
          p: 1.25,
          borderRadius: 1.5
        }),

        "& .MuiTextField-root": {
          width: "100%",
          minWidth: 0,
          maxWidth: "100%"
        },

        "& .MuiInputBase-root": {
          width: "100%",
          minWidth: 0,
          maxWidth: "100%"
        },

        "& .MuiInputBase-input": {
          fontSize: "16px",
          py: 1
        },

        "& .MuiChip-root": {
          maxWidth: "100%"
        }
      }}
    >
      {col.label && (
        <Typography
          component="div"
          sx={{
            fontSize: "0.65rem",
            fontWeight: 600,
            color: "text.secondary",
            textTransform: "uppercase",
            letterSpacing: "0.025em"
          }}
        >
          {col.label}
        </Typography>
      )}

      <Box
        sx={{
          width: "100%",
          minWidth: 0,
          fontSize: "0.8rem",
          lineHeight: 1.5,
          whiteSpace: "normal",

          "& .MuiTypography-root": {
            whiteSpace: "normal",
            overflowWrap: "anywhere",
            fontSize: "0.8rem"
          }
        }}
      >
        {col.render(rowData)}
      </Box>
    </Box>
  );
})}
              </Box>
            </Box>
          ))}
        </Box>
      ) : (
        /* ================= TABLET / DESKTOP VIEW ================= */

        <TableContainer
          sx={{
            width: "100%",
            maxWidth: "100%",
            minWidth: 0,

            maxHeight: {
              sm: "65vh",
              lg: "70vh"
            },

            overflowX: "auto",
            overflowY: "auto",

            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,

            "&::-webkit-scrollbar": {
              height: 6,
              width: 6
            },

            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "action.disabled",
              borderRadius: 10
            },

            "&::-webkit-scrollbar-track": {
              backgroundColor: "transparent"
            }
          }}
        >
          <Table
            stickyHeader
            size="small"
            sx={{
              width: "100%",

              minWidth: {
                sm: 650,
                md: 760,
                lg: "100%"
              },

              tableLayout: "auto",
              borderCollapse: "separate",
              borderSpacing: 0,

              "& .MuiTableCell-root": {
                px: {
                  sm: 1,
                  md: 1.5,
                  lg: 2
                },

                py: {
                  sm: 1,
                  md: 1.25,
                  lg: 1.5
                },

                fontSize: {
                  sm: "0.75rem",
                  md: "0.8rem",
                  lg: "0.85rem"
                },

                borderColor: "divider",
                lineHeight: 1.5
              },

              "& .MuiInputBase-input": {
                fontSize: {
                  sm: "0.75rem",
                  md: "0.85rem"
                }
              },

              "& .MuiCheckbox-root": {
                p: {
                  sm: 0.5,
                  md: 1
                }
              }
            }}
          >
            {/* ================= TABLE HEADER ================= */}

            <TableHead>
              <TableRow>
                {cols.map((col) => (
                  <TableCell
                    key={col.key}
                    align={col.align || "left"}
                    sx={{
                      fontWeight: 700,
                      color: "text.secondary",
                      textTransform: "uppercase",
                      letterSpacing: "0.035em",
                      backgroundColor: "background.paper",
                      whiteSpace: "nowrap",
                      zIndex: 2,

                      ...col.sx,

                      fontSize: {
                        sm: "0.65rem",
                        md: "0.7rem",
                        lg: "0.75rem"
                      }
                    }}
                  >
                    {col.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            {/* ================= TABLE BODY ================= */}

            <TableBody>
              {rows.map((rowData) => (
                <TableRow
                  key={rowData.key}
                  hover
                  selected={Boolean(rowData.selected)}
                  sx={{
                    backgroundColor: "background.paper",
                    transition: "background-color 0.15s ease",

                    "&:last-child td": {
                      borderBottom: 0
                    },

                    "&.Mui-selected": {
                      backgroundColor: "action.selected"
                    },

                    "&.Mui-selected:hover": {
                      backgroundColor: "action.selected"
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
                        whiteSpace: "normal",
                        overflowWrap: "anywhere",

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
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* ================= LOADING OVERLAY ================= */}

      {loading && (
        <Box
          role="status"
          aria-label="Loading invoice items"
          sx={{
            position: "absolute",
            inset: 0,
            zIndex: 5,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "background.paper",
            opacity: 0.8,
            borderRadius: 2,
            cursor: "wait"
          }}
        >
          <CircularProgress size={28} />
        </Box>
      )}
    </Box>
  );
};

export default PoTable;