export default (api) => {

    const getPayment = ({
    company,
    month,
    year,
    financialYear,
    status,
    search,
    customerId
}) => {
    const params = new URLSearchParams({ company });

    if (month) params.append("month", month);
    if (year) params.append("year", year);
    if (financialYear) params.append("financialYear", financialYear);
    if (status) params.append("status", status);
    if (search?.trim()) params.append("search", search.trim());
    if (customerId) params.append("customerId", customerId);

    return api.get(`/payment?${params.toString()}`);
};

    const makePaymentEntry = (payload) => {
        return api.post(`/payment/entry`, payload);
    };

    const updatePaymentStatus = ({ paymentId, status }) => {
        return api.patch(`/payment/${paymentId}/status`, {
            status
        });
    };

    const deletePaymentEntry = (invoiceId, status) => {
        return api.delete(`/payment/delete/entry/${invoiceId}`, {
            params: status ? { status } : {}
        });
    };



    const getUploadHistory = ({ financialYear, search } = {}) => {
        const params = new URLSearchParams();

        if (financialYear) {
            params.append("financialYear", financialYear);
        }

        if (search?.trim()) {
            params.append("search", search.trim());
        }

        return api.get(`/payment/imports?${params.toString()}`);
    };

    const getImportDetails = (importId) => {
        return api.get(`/payment/imports/${importId}`);
    };

    const getInvoicePayments = (invoiceId) => {
        return api.get(`/payment/invoice/${invoiceId}`);
    };

    const deletePayment = (paymentId) => {
        return api.delete(`/payment/${paymentId}`);
    };

    const getDuePayments = ({
        company,
        financialYear,
        month,
        year,
        customerId,
        search
    }) => {
        const params = new URLSearchParams({ company });

        if (financialYear) {
            params.append("financialYear", financialYear);
        }

        if (month && year) {
            params.append("month", month);
            params.append("year", year);
        }

        if (customerId) {
            params.append("customerId", customerId);
        }

        if (search?.trim()) {
            params.append("search", search.trim());
        }

        return api.get(`/payment/due?${params.toString()}`);
    }

    return {
        getPayment,
        makePaymentEntry,
        updatePaymentStatus,
        deletePaymentEntry,
        getUploadHistory,
        getImportDetails,
        getInvoicePayments,
        deletePayment,
        getDuePayments
    }
}