
export default (api) => {

    const getConfig = () => {
        return api.get(`/billing/get-invoice-config`)
    };

    const getVendorList = () => {
        return api.get(`/billing/vendor/list`)
    };

    const getInvoiceList = ({
        company,
        id,
        page,
        month,
        year,
        limit,
        customerId,
        branchId,
        eligibleForPayment
    }) => {
        if (id) {
            return api.get(`/billing/invoice/${id}`);
        }

        return api.get(`/billing/invoice/list/${company}`, {
            params: {
                page,
                month,
                year,
                limit,
                customerId,
                branchId,
                eligibleForPayment
            }
        });
    };

    const postInvoice = (payload) => {
        return api.post(`/billing/invoice`, payload)
    };

    const updateInvoice = (id, payload) => {
        return api.patch(`/billing/update/invoice/${id}`, payload)
    };

    const generateCSV = ({ company, month, year, forGST = false, forUnpaid = false }) => {
        return api.post(`/billing/generate-csv?company=${company}&month=${month}&year=${year}&GST=${forGST}&forUnpaid=${forUnpaid}`, {
            responseType: 'blob',
        })
    };

    const generateGstReport = ({ company, month, year }) => {
        return api.get(`/billing/generate-gst-report?company=${company}&month=${month}&year=${year}`, {
            responseType: 'blob',
        })
    };

    const updateVendorList = (payload) => {
        return api.post(`/billing/update/vendor/list`, payload)
    };

    const updateVendor = (id, payload) => {
        return api.patch(`/billing/update/vendor/${id}`, payload)
    };

    const getBakeliteRates = () => {
        return api.get(`/billing/bakelite-rates`)
    };

    const postBakeliteRate = (payload) => {
        return api.post(`/billing/bakelite-rates`, payload)
    };

    const editBakeliteRate = (id, payload) => {
        return api.patch(`/billing/bakelite-rates/${id}`, payload)
    };

    const deleteBakeliteRate = ({ id }) => {
        return api.delete(`/billing/bakelite-rates/${id}`)
    };

    const getHsnCodeList = () => {
        return api.get(`/billing/hsn-codes`)
    };

    const postHsnCode = (payload) => {
        return api.post(`/billing/hsn-codes`, payload)
    };

    const editHSNCode = (id, payload) => {
        return api.patch(`/billing/hsn-codes/${id}`, payload)
    };

    const deleteHsnCode = ({ id }) => {
        return api.delete(`/billing/hsn-codes/${id}`)
    };

    const getBillPdf = (payload, config = {}) => {
        return api.get(
            `/billing/generate-pdf/${payload.id}/${payload.downloadOriginal}`,
            {
                responseType: 'blob',
                headers: {
                    Accept: 'application/pdf',
                    ...(config.headers || {}),
                },
                onDownloadProgress: config.onDownloadProgress,
                ...config,
            }
        );
    };

    const getVendor = (id) => {
        return api.get(`/billing/vendor/${id}`);
    };

    const getReport = ({ company, month, year, type }) => {
        return api.get(`/billing/get/invoice/report/${company}?month=${month}&year=${year}&type=${type}`);
    };

    const getUnpaidInvoices = ({ month, year, company }) => {
        return api.get(`/billing/invoice/list/unpaid?month=${month}&year=${year}&company=${company}`);
    };

    const searchInvoice = ({ company, searchTerm, page }) => {
        return api.get(`/billing/search/invoice?searchTerm=${searchTerm}&company=${company}&page=${page}`);
    }

    const uploadPaymentFile = (payload) => {
        return api.post(`/billing/update/payment`, payload);
    };

    const getPaymentInfo = ({ month, year }) => {
        return api.get(`/billing/payment-details?month=${month}&year=${year}`);
    };

    return {
        editHSNCode,
        getReport,
        getConfig,
        getVendor,
        getBillPdf,
        postInvoice,
        generateCSV,
        getVendorList,
        deleteHsnCode,
        getInvoiceList,
        updateInvoice,
        searchInvoice,
        getHsnCodeList,
        postHsnCode,
        getPaymentInfo,
        getUnpaidInvoices,
        updateVendorList,
        updateVendor,
        uploadPaymentFile,
        getBakeliteRates,
        postBakeliteRate,
        editBakeliteRate,
        deleteBakeliteRate,
        generateGstReport
    };
};
