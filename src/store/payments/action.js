import Swal from "sweetalert2";
import Types from "./actionTypes";
import { PaymentService } from "../../services";
import { getNotifications } from "../notifications/action";

const saveData = (data) => ({
    type: Types.SAVE_DATA,
    data
})



export const getPayment = ({
    company,
    month,
    year,
    financialYear,
    status,
    search,
    customerId
}) => (dispatch) => {

    dispatch(
        saveData({
            isLoading: true,
            error: null
        })
    );

    return new Promise((resolve, reject) => {
        PaymentService.getPayment({
            company,
            month,
            year,
            financialYear,
            status,
            search,
            customerId
        })
            .then((res) => {
                dispatch(
                    saveData({
                        payments: res.data.payments,
                        summary: res.data.summary,
                        isLoading: false
                    })
                );

                resolve(res.data);
            })
            .catch((err) => {
                dispatch(
                    saveData({
                        isLoading: false,
                        error: err.error
                    })
                );

                reject(err);

                Swal.fire({
                    icon: "error",
                    text: err.error,
                });
            });
    });
};

export const updatePaymentStatus = ({ paymentId, status }) => (dispatch) => {
    dispatch(saveData({
        isSubmitting: true,
        error: null
    }));

    return PaymentService.updatePaymentStatus({ paymentId, status })
        .then((res) => {
            dispatch(saveData({
                isSubmitting: false
            }));
            dispatch(getNotifications());

            return res.data;
        })
        .catch((err) => {
            dispatch(saveData({
                isSubmitting: false,
                error: err.error
            }));

            throw err;
        });
};


export const deletePaymentEntry = (payload, status) => () => {
    return new Promise((resolve, reject) => {
        PaymentService.deletePaymentEntry(payload, status)
            .then((res) => {
                dispatch(getNotifications());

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

export const getUploadHistory = (params) => (dispatch) => {
    dispatch(saveData({
        isLoading: true,
        error: null
    }));

    return PaymentService.getUploadHistory(params)
        .then((res) => {
            dispatch(saveData({
                uploadHistory: res.data.uploadHistory,
                isLoading: false
            }));

            return res.data;
        })
        .catch((err) => {
            dispatch(saveData({
                isLoading: false,
                error: err.error || err.message
            }));

            throw err;
        });
};


export const getImportDetails = (payload, status) => () => {
    return new Promise((resolve, reject) => {
        PaymentService.getImportDetails(payload, status)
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

export const deletePayment = (payload, status) => () => {
    return new Promise((resolve, reject) => {
        PaymentService.deletePayment(payload, status)
            .then((res) => {
                dispatch(getNotifications());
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

export const getDuePayments = (params) => async () => {
    try {
        const res = await PaymentService.getDuePayments(params);

        return res.data;
    } catch (error) {
        throw error;
    }
};