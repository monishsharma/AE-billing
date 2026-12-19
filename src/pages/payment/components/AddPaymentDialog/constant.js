import moment from "moment";
import { COMPANY_TYPE } from "../../../../constants/app-constant";

export const roundAmount = (amount) =>
    Math.round(amount * 100) / 100;

export const getBranchName = (invoice, branches) => {
    const branchId = invoice.buyerDetail?.branch;
    const branch = branches?.find(
        (item) => String(item.id) === String(branchId)
    );

    return branch?.label || "Unknown Branch";
};

export const preparePaymentPayload = ({
    company,
    selectedInvoices,
    allocations,
    paymentDetails
}) => {
    const {
        mode,
        paymentDate,
        referenceNo,
        status
    } = paymentDetails;

    const today = moment().format("YYYY-MM-DD");

    const error = (message) => ({
        valid: false,
        error: message,
        payload: null
    });

    if (!company) {
        return error("Please select a company");
    }

    if (!selectedInvoices.length) {
        return error("Please select at least one invoice");
    }

    if (!["bank_transfer", "cheque"].includes(mode)) {
        return error("Please select a valid payment method");
    }

    if (company === COMPANY_TYPE.ASHOK && mode !== "bank_transfer") {
        return error("Only bank transfer is allowed for Ashok Enterprises");
    }

    if (
        !paymentDate ||
        !moment(paymentDate, "YYYY-MM-DD", true).isValid()
    ) {
        return error("Please enter a valid payment date");
    }

    if (mode === "bank_transfer") {
        if (paymentDate > today) {
            return error("Payment date cannot be in the future");
        }

        if (status !== "CLEARED") {
            return error("Bank transfer must have Cleared status");
        }
    }

    if (mode === "cheque") {
        if (!referenceNo?.trim()) {
            return error("Please enter the cheque number");
        }

        if (!["PDC_RECEIVED", "CLEARED"].includes(status)) {
            return error("Please select a valid cheque status");
        }

        if (status === "CLEARED" && paymentDate > today) {
            return error("A future-dated cheque cannot be cleared");
        }
    }

    const invoices = [];

    for (const invoice of selectedInvoices) {
        const invoiceAmount = Number(
            invoice.goodsDescription?.Total || 0
        );

        const allocatedAmount = Number(
            allocations[invoice._id] ?? invoiceAmount
        );

        if (
            !Number.isFinite(invoiceAmount) ||
            invoiceAmount <= 0 ||
            !Number.isFinite(allocatedAmount) ||
            allocatedAmount <= 0 ||
            allocatedAmount > invoiceAmount ||
            roundAmount(allocatedAmount) !== allocatedAmount
        ) {
            return error(
                `Invalid payment amount for ${invoice.invoiceDetail?.invoiceNO}`
            );
        }

        invoices.push({
            invoiceId: invoice._id,
            allocatedAmount: roundAmount(allocatedAmount),
            tdsAmount: roundAmount(invoiceAmount - allocatedAmount)
        });
    }

    return {
        valid: true,
        error: null,
        payload: {
            company,
            paymentDate,
            mode,
            referenceNo: referenceNo?.trim() || null,
            status,
            invoices
        }
    };
};