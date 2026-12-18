export default (api) => {

    const getPayment = ({company, month, year, status}) => {
        const params = new URLSearchParams({ company });
        if (month) params.append("month", month);
        if (year) params.append("year", year);
        if (status) params.append("status", status);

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

    const getUploadHistory = (params) => {
        return api.get("/payment/imports", { params });
    };

    const getImportDetails = (importId) => {
        return api.get(`/payment/imports/${importId}`);
    };

    return {
        getPayment,
        makePaymentEntry,
        updatePaymentStatus,
        deletePaymentEntry,
        getUploadHistory,
        getImportDetails
    }
}