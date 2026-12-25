import React from "react";
import { Typography, Chip } from "@mui/material";
import moment from "moment";

export const getColumns = ({ vendorsList = [], appConfig = {}, isCompanyAshok }) => {

    const { materialType = {} } = appConfig || {}

    const getMaterialType = (row) => {
        const orderType = row.buyerDetail?.orderType;

        if (!orderType) return "-";

        // Legacy invoice: contains no numeric characters
        if (!/\d/.test(orderType)) {
            return orderType;
        }

        // New invoice: resolve from material master
        return materialType?.values?.find(
            (item) => String(item._id) === String(orderType)
        )?.type || "-";
    };
    const formatAmount = (amount) =>
        Number(amount || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR"
        });

    const getCustomer = (row) =>
        vendorsList.find(
            (vendor) =>
                String(vendor._id) ===
                String(row.buyerDetail?.customer)
        );

    return [
        {
            field: "invoiceNo",
            headerName: "Invoice No.",
            minWidth: 160,
            flex: 1,
            renderCell: ({ row }) => (
                <Typography fontSize={13} fontWeight={600}>
                    {row.invoiceDetail?.invoiceNO || "-"}
                </Typography>
            )
        },
        ...(isCompanyAshok ? [
            {
                field: "materialType",
                headerName: "Material Type",
                minWidth: 120,
                renderCell: ({ row }) => (
                    <Typography fontSize={13} fontWeight={500}>
                        {getMaterialType(row)}
                    </Typography>
                )
            }
        ] : []),
        {
            field: "invoiceDate",
            headerName: "Invoice Date",
            minWidth: 130,
            renderCell: ({ row }) =>
                row.invoiceDate
                    ? moment(row.invoiceDate).format("DD MMM YYYY")
                    : "-"
        },
        {
            field: "customer",
            headerName: "Customer",
            minWidth: 170,
            flex: 1,
            renderCell: ({ row }) =>
                getCustomer(row)?.label ||
                row.buyerDetail?.label ||
                "-"
        },
        {
            field: "branch",
            headerName: "Branch",
            minWidth: 130,
            flex: 0.8,
            renderCell: ({ row }) => {
                const customer = getCustomer(row);

                const branch = customer?.plantRows?.find(
                    (item) =>
                        String(item._id || item.id) ===
                        String(row.buyerDetail?.branch)
                );

                return branch?.label || "-";
            }
        },
        {
            field: "dueAmount",
            headerName: "Due Amount",
            minWidth: 150,
            flex: 1,
            align: "right",
            headerAlign: "right",
            renderCell: ({ row }) => (
                <Typography
                    fontSize={13}
                    fontWeight={600}
                    color="error.main"
                >
                    {formatAmount(row.goodsDescription?.Total)}
                </Typography>
            )
        },
        {
            field: "age",
            headerName: "Invoice Age",
            minWidth: 130,
            renderCell: ({ row }) => {
                if (!row.invoiceDate) return "-";

                const days = Math.max(
                    0,
                    moment().startOf("day").diff(
                        moment(row.invoiceDate).startOf("day"),
                        "days"
                    )
                );

                return (
                    <Chip
                        label={`${days} days`}
                        size="small"
                        variant="outlined"
                        color={
                            days >= 90
                                ? "error"
                                : days >= 30
                                    ? "warning"
                                    : "default"
                        }
                        sx={{ fontWeight: 500 }}
                    />
                );
            }
        }
    ].map((column) => ({
        ...column,
        sortable: false,
        disableColumnMenu: true
    }));
};