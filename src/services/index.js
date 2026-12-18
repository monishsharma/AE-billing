import baseApi from "./baseApi";
import billingApi from "./billing";
import asnAPI from "./asn";
import quotationApi from "./quotation";
import purchaseOrderApi from "./purchase-order";
import transactionApi from "./transaction"
import configApi from "./config";
import paymentApi from "./payment";

const billing = billingApi(baseApi);
const ASN = asnAPI(baseApi);
const Quotation = quotationApi(baseApi);
const PurchaseOrder = purchaseOrderApi(baseApi);
const Config = configApi(baseApi);
const Transaction = transactionApi(baseApi);
const Payment = paymentApi(baseApi);

export {
    baseApi,
    billing as BillingService,
    ASN as ASNService,
    Quotation as QuotationService,
    Config as ConfigService,
    PurchaseOrder as PurchaseOrderService,
    Transaction as TransactionService,
    Payment as PaymentService
};
