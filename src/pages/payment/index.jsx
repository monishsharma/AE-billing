import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import Payment from "./component.jsx";
import { deletePaymentEntry, getImportDetails, getPayment, getUploadHistory, updatePaymentStatus } from "../../store/payments/action.js";
import { getInvoiceList, makePaymentEntry, uploadPaymentFile } from "../../store/invoice-form/action.js";

const mapStateToProps = ({
    config,
    payments
}) => ({
    config,
    payments
});

const mapDispatchToProps = (dispatch) => bindActionCreators({
    getPaymentConnect: getPayment,
    updatePaymentStatusConnect: updatePaymentStatus,
    deletePaymentEntryConnect: deletePaymentEntry,
    uploadPaymentFileConnect: uploadPaymentFile,
    getUploadHistoryConnect: getUploadHistory,
    getImportDetailsConnect: getImportDetails,
    getInvoiceListConnect: getInvoiceList,
    makePaymentEntryConnect: makePaymentEntry
}, dispatch);

export default connect(mapStateToProps, mapDispatchToProps)(Payment);
