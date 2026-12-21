import React, { useState } from "react";
import {
    IconButton,
    Menu,
    MenuItem,
    ListItemIcon,
    ListItemText,
    Divider,
    Tooltip
} from "@mui/material";

import MoreVertIcon from "@mui/icons-material/MoreVert";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";
import UndoIcon from "@mui/icons-material/Undo";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import moment from "moment";

const PaymentActionMenu = ({
    payment,
    isSubmitting,
    onStatusChange,
    onRemove
}) => {
    const [anchorEl, setAnchorEl] = useState(null);

    const isPdc = payment.status === "PDC_RECEIVED";

    const canRevert =
        payment.status === "CLEARED" &&
        payment.clearedFromPdc;

    const isDue = payment.paymentDate &&
        moment.utc(payment.paymentDate).format("YYYY-MM-DD") <=
        moment().utcOffset(330).format("YYYY-MM-DD");

    const isCleared = payment.status === "CLEARED";

    const isManualPayment =
        payment.source === "MANUAL" && !payment.importId;

    const canRemove =
        isManualPayment &&
        (isPdc || isCleared) &&
        payment.invoices?.length > 0;

    const canClear = isPdc && payment.mode === "cheque";

    if (!canClear && !canRevert && !canRemove) {
        return "—";
    }


    const handleClose = () => setAnchorEl(null);

    const handleAction = (callback) => {
        handleClose();
        callback();
    };

    return (
        <>
            <Tooltip title="Payment actions" arrow>
                <span>
                    <IconButton
                        size="small"
                        disabled={isSubmitting}
                        aria-label="Payment actions"
                        onClick={(e) => {
                            e.stopPropagation();
                            setAnchorEl(e.currentTarget);
                        }}
                    >
                        <MoreVertIcon fontSize="small" />
                    </IconButton>
                </span>
            </Tooltip>

            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleClose}
                onClick={(e) => e.stopPropagation()}
                PaperProps={{
                    sx: {
                        minWidth: 200,
                        borderRadius: "10px",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
                        "& .MuiMenuItem-root": {
                            fontSize: 13,
                            py: 1.2
                        }
                    }
                }}
            >
                {canClear && (
                    <MenuItem
                        disabled={!isDue}
                        onClick={() => handleAction(() =>
                            onStatusChange(payment, "CLEARED")
                        )}
                    >
                        <ListItemIcon>
                            <AccountBalanceOutlinedIcon
                                fontSize="small"
                                color="primary"
                            />
                        </ListItemIcon>

                        <ListItemText
                            primary="Mark as Cleared"
                            secondary={!isDue && payment.paymentDate
                                ? `Due ${moment.utc(payment.paymentDate).format("DD MMM YYYY")}`
                                : null}
                            primaryTypographyProps={{ fontSize: 13 }}
                            secondaryTypographyProps={{ fontSize: 11 }}
                        />
                    </MenuItem>
                )}

                {canRevert && (
                    <MenuItem
                        onClick={() => handleAction(() =>
                            onStatusChange(payment, "PDC_RECEIVED")
                        )}
                    >
                        <ListItemIcon>
                            <UndoIcon fontSize="small" color="warning" />
                        </ListItemIcon>
                        Revert to PDC
                    </MenuItem>
                )}

                {canRemove && <Divider />}

                {canRemove && (
                    <MenuItem
                        sx={{ color: "error.main" }}
                        onClick={() => handleAction(() =>
                            onRemove(payment)
                        )}
                    >
                        <ListItemIcon>
                            <DeleteOutlineIcon
                                fontSize="small"
                                color="error"
                            />
                        </ListItemIcon>
                        {isPdc ? "Remove PDC" : "Remove Payment"}
                    </MenuItem>
                )}
            </Menu>
        </>
    );
};

export default PaymentActionMenu;