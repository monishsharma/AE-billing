import  Types from './actionTypes';
import {BillingService, PaymentService} from "../../services"
import {TransactionService} from "../../services"
import Swal from 'sweetalert2';
import { getNotifications } from '../notifications/action';

const setData = ({data}) => ({
    type: Types.SET_FORM,
    data
});

const saveData = ({ stepName, data }) => ({
    type: Types.SAVE_DATA,
    stepName,
    data
})

const saveApiData = ({ data }) => ({
    type: Types.SAVE_API_dATA,
    data
})



const setCurrentStep = ({step}) => ({
    type: Types.SET_ACTIVE_STEP,
    step
});

const resetReducer = () => ({
    type: Types.RESET_REDUCER,
});

export const getConfig = () => (dispatch) => {
    return new Promise((resolve, reject) => {
        BillingService.getConfig()
        .then((res) => {
            let data = {
                config: res.data
            };
            dispatch(setData({data}));
            resolve(data);
        })
        .catch((err) => {
            const dataForError = {
                config: {}
            }
            Swal.fire({
                icon: "error",
                text: err.error,
            })
            dispatch(setData({data:dataForError}));
            reject(err);
            Swal.fire({
                icon: "error",
                text: err.error,
            })
        })
    })
}

export const postInvoice = (payload) => () => {
    return new Promise((resolve, reject) => {
        BillingService.postInvoice(payload)
        .then((res) => {
            resolve(res.data);
        })
        .catch((err) => {
            reject(err);
            Swal.fire({
                icon: "error",
                text: err.error,
            })
        })
    })
}

export const getBillPdf = (payload, config = {}) => () => {
    return new Promise((resolve, reject) => {
        BillingService.getBillPdf(payload,config)
        .then((res) => {
            resolve(res);
        })
        .catch((err) => {
            reject(err);
            Swal.fire({
                icon: "error",
                text: err.error,
            })
        })
    })
}


export const getInvoiceList = ({
    company,
    id,
    page,
    month,
    year,
    limit,
    customerId,
    branchId,
    eligibleForPayment
}) => () => {
    return BillingService.getInvoiceList({
        company,
        id,
        page,
        month,
        year,
        limit,
        customerId,
        branchId,
        eligibleForPayment
    })
    .then((res) => res.data)
    .catch((err) => {
        if (!eligibleForPayment) {
            Swal.fire({
                icon: "error",
                text: err.error,
            });
        }

        throw err;
    });
};

export const updateInvoice = (id, payload) => () => {
    return new Promise((resolve, reject) => {
        BillingService.updateInvoice(id, payload)
        .then((res) => {
            resolve(res.data);
        })
        .catch((err) => {
            reject(err);
            Swal.fire({
                icon: "error",
                text: err.error,
            })
        })
    })
}


export const generateCSV = ({company, month, year, forGST, forUnpaid, unpaidInvoicesList = []}) => () => {
    return new Promise((resolve, reject) => {
        BillingService.generateCSV({company, month, year, forGST, forUnpaid, unpaidInvoicesList})
        .then((res) => {
            resolve(res);
        })
        .catch((err) => {
            reject(err);
            Swal.fire({
                icon: "error",
                text: err.error,
            })
        })
    })
}

export const generateGstReport = ({company, month, year}) => () => {
    return new Promise((resolve, reject) => {
        BillingService.generateGstReport({company, month, year})
        .then((res) => {
            resolve(res);
        })
        .catch((err) => {
            reject(err);
            Swal.fire({
                icon: "error",
                text: err.error,
            })
        })
    })
}

export const getUnpaidInvoices = ({month, year, company}) => () => {
    return new Promise((resolve, reject) => {
        BillingService.getUnpaidInvoices({month, year, company})
        .then((res) => {
            resolve(res.data);
        })
        .catch((err) => {
            reject(err);
            Swal.fire({
                icon: "error",
                text: err.error,
            })
        })
    })
}

export const getReport = ({company, month, year, type}) => () => {
    return new Promise((resolve, reject) => {
        BillingService.getReport({company, month, year, type})
        .then((res) => {
            resolve(res.data);
        })
        .catch((err) => {
            reject(err);
            Swal.fire({
                icon: "error",
                text: err.error,
            })
        })
    })
}


const searchInvoice = ({company, searchTerm, page}) => () => {
    return new Promise((resolve, reject) => {
        BillingService.searchInvoice({company, searchTerm, page})
        .then((res) => {
            resolve(res.data);
        })
        .catch((err) => {
            reject(err);
            Swal.fire({
                icon: "error",
                text: err.error,
            })
        })
    })
}

const uploadPaymentFile = (payload) => () => {
    return new Promise((resolve, reject) => {
        BillingService.uploadPaymentFile(payload)
        .then((res) => {
            resolve(res.data);
        })
        .catch((err) => {
            reject(err);
        })
    })
}

const getPaymentInfo = ({month, year}) => () => {
    return new Promise((resolve, reject) => {
        BillingService.getPaymentInfo({month, year})
        .then((res) => {
            resolve(res.data);
        })
        .catch((err) => {
            reject(err);
            Swal.fire({
                icon: "error",
                text: err.error,
            })
        })
    })
}

const recordTransaction = (payload) => () => {
    return new Promise((resolve, reject) => {
        TransactionService.recordTransaction(payload)
        .then((res) => {
            resolve(res.data);
        })
        .catch((err) => {
            reject(err);
            Swal.fire({
                icon: "error",
                text: err.error,
            })
        })
    })
}


const makePaymentEntry= (payload) => (dispatch) => {
    return new Promise((resolve, reject) => {
        PaymentService.makePaymentEntry(payload)
        .then((res) => {
            if (
                    payload.company === "PADMA" &&
                    payload.mode === "cheque"
                ) {
                    dispatch(getNotifications());
                }
            resolve(res.data);
        })
        .catch((err) => {
            reject(err);
            Swal.fire({
                icon: "error",
                text: err.error,
            })
        })
    })
}

const getInvoicePayments= (payload) => () => {
    return new Promise((resolve, reject) => {
        PaymentService.getInvoicePayments(payload)
        .then((res) => {
            resolve(res.data);
        })
        .catch((err) => {
            reject(err);
            Swal.fire({
                icon: "error",
                text: err.error,
            })
        })
    })
}








export {
    setData,
    saveData,
    saveApiData,
    resetReducer,
    searchInvoice,
    setCurrentStep,
    getPaymentInfo,
    uploadPaymentFile,
    recordTransaction,
    makePaymentEntry,
    getInvoicePayments
}


