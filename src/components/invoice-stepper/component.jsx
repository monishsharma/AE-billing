
import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { STEPPER_NAME } from "../../constants/app-constant";
import InvoiceAmount from "./invoiceAmount";
import PageLoader from "../page-loader";
import Stepper from "../../shared/components/stepper";
import RenderHeader from "./renderHeader";


const InvoiceDetail = React.lazy(() => import("../steps/invoice-detail"));
const BuyerDetail = React.lazy(() => import("../steps/buyer-detail"));
const GoodsDescription = React.lazy(() => import("../steps/goods-description"));
const ShippingDetail = React.lazy(() => import("../steps/shipping-detail"));

const steps = [
  {
    id: STEPPER_NAME.INVOICE_DETAILS,
    label: "Invoice Details",
    shortLabel: "Invoice",
    component: InvoiceDetail,
  },
  {
    id: STEPPER_NAME.BUYER_DETAIL,
    label: "Buyer Details",
    shortLabel: "Buyer",
    component: BuyerDetail,
  },
  {
    id: STEPPER_NAME.GOODS_DESCRIPTION,
    label: "Goods Description",
    shortLabel: "Goods",
    component: GoodsDescription,
  },
  {
    id: STEPPER_NAME.SHIPMENT_DETAIL,
    label: "Shipping Details",
    shortLabel: "Shipping",
    component: ShippingDetail,
  },
];

const InvoiceStepper = ({
  invoiceForm,
  config,
  saveDataConnect,
  getConfigConnect,
  setCurrentStepConnect,
  getInvoiceListConnect,
  saveApiDataConnect,
  getHsnCodeListConnect,
}) => {
  const { id } = useParams();
  const theme = useTheme();
  const stepValidationRef = useRef(null);
  // const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const { vendorsList = [] } = config;


  const [isLoading, setIsLoading] = useState(false);

  const invoiceDetail = invoiceForm?.invoiceDetail;
  const buyerDetail = invoiceForm?.buyerDetail;
  const goodsDescription = invoiceForm?.goodsDescription;
  const shippingDetail = invoiceForm?.shippingDetail;

  const invoiceSteps = steps.map((step, index) => ({
    ...step,
    completed: [
      Boolean(invoiceDetail?.invoiceNO),
      Boolean(buyerDetail?.materialCode),
      Boolean(goodsDescription?.po.length),
      Boolean(shippingDetail?.vehicleNo),
    ][index],
  }));


  useEffect(() => {
    getConfigConnect?.();
    getHsnCodeListConnect?.();
  }, [getConfigConnect, getHsnCodeListConnect]);


  // Fetch existing invoice
  useEffect(() => {
    if (!id) return;

    const fetchInvoice = async () => {
      setIsLoading(true);
      getInvoiceListConnect({ id })
        .then((res) => {
          const resCopy = JSON.parse(JSON.stringify(res));
          const { buyerDetail = {} } = resCopy;
          if (buyerDetail) {
            const index = vendorsList.findIndex(option => option.label === buyerDetail.customer);
            const selectedCustomer = vendorsList[index];
            if (selectedCustomer && !selectedCustomer.customerName) {
              resCopy.buyerDetail.customerName = selectedCustomer.label;
              resCopy.buyerDetail.customer = selectedCustomer.id;
            }
          }
          saveApiDataConnect({
            data: {
              currentStep: 0,
              ...resCopy
            }
          });
          setIsLoading(false);

        })
        .catch((error) => {
          console.log(error)
          // setIsLoading(false);
        })
    };

    fetchInvoice();
  }, [id]);


  const getSubtitle = (stepName) => {

          switch (stepName) {
              case STEPPER_NAME.INVOICE_DETAILS:
                  return invoiceDetail?.invoiceNO;

              case STEPPER_NAME.BUYER_DETAIL:
                  return buyerDetail?.customerName || buyerDetail?.customer || "";

              case STEPPER_NAME.GOODS_DESCRIPTION: {
                  const po = goodsDescription?.poDisplay || goodsDescription?.po;
                  const totalQty = goodsDescription?.items?.reduce(
                      (total, item) => total + (parseFloat(item.qty) || 0),
                      0
                  );

                  if (po || totalQty) {
                      return `Po: ${!!  (po.length)? po : "-"}`
                  }

              }

              case STEPPER_NAME.SHIPMENT_DETAIL:
                  return shippingDetail?.vehicleNo || "-";

              default:
                  return "";
          }
      };



  if (isLoading) return <PageLoader />;


  return (
    <Stepper
      title="Create Invoice"
      description="Complete the details to create your invoice"
      steps={invoiceSteps}
      stepFormDetail={invoiceForm}
      initialStep={invoiceForm?.currentStep || 0}
      isLoading={isLoading}
      getSubtitle={getSubtitle}
      onStepChange={(step) => {
        setCurrentStepConnect?.({ step });
      }}
      renderHeader={(currentStep) => {
        return (
          <RenderHeader
            currentStep={currentStep}
            invoiceForm={invoiceForm}
            saveDataConnect={saveDataConnect}
          />
        );
      }}
      renderStep={(currentStep, registerValidation) => {

        const StepComponent = currentStep.component;

        return (
          <StepComponent
            invoiceForm={invoiceForm}
            config={config}
            steps={steps}
            registerValidation={registerValidation}
            saveDataConnect={saveDataConnect}
            getConfigConnect={getConfigConnect}
            setCurrentStepConnect={setCurrentStepConnect}
            getInvoiceListConnect={getInvoiceListConnect}
            saveApiDataConnect={saveApiDataConnect}
            getHsnCodeListConnect={getHsnCodeListConnect}
          />
        );
      }}
    />
  );

};

export default InvoiceStepper;
