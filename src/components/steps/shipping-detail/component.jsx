import React, { useState } from "react";
import { getPayloadForASN, INPUTS } from "./selector";
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import StepperButton from '../stepper-button';
import { CG_URL, COMPANY, STEPPER_NAME } from "../../../constants/app-constant";
import { VENDOR_NAME } from "../../../constants/app-constant";
import PageLoader from "../../../components/page-loader";
import Swal from 'sweetalert2'
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";



const ShippingDetails = ({
    invoiceForm,
    updatePoConnect,
    registerValidation,
    saveDataConnect,
    checkASNExistConnect,
    generateASNConnect,
    resetReducerConnect,
    postInvoiceConnect,
    updateInvoiceConnect
}) => {

    const ASN_INPUT = {
        id: "asn",
        name: "ASN",
        placeholder: "ASN",
        type: "textField",
        key: "asn",
        component: TextField,
        description: true
    };

    const navigate = useNavigate();
    const { id } = useParams();
    const [isLoading, setIsLoading] = useState(false);
    const [dynamicInputs, setDynamicInputs] = useState(INPUTS || []);

    const {
        [STEPPER_NAME.SHIPMENT_DETAIL]: {
            vehicleNo,
            eway,
            asn = ""
        },
        [STEPPER_NAME.BUYER_DETAIL]: {
            customer,
            customerName = ""
        },
        [STEPPER_NAME.GOODS_DESCRIPTION]: {
            po,
            Total
        },
        [STEPPER_NAME.INVOICE_DETAILS]: {
            company
        }
    } = invoiceForm;

    const isCompanyAshok = [customer, customerName].includes(VENDOR_NAME.CROMPTON);

    const invoiceFormDetail = {
        vehicleNo: vehicleNo || "",
        eway: eway || "",
        ...((isCompanyAshok) && {
            asn: asn || ""
        })
    };

    const [invoiceFormValidation, setInvoiceFormValidation] = useState({
        vehicleNo: true,
        eway: true,
    });

    React.useEffect(() => {
        if (isCompanyAshok) {
            if (!dynamicInputs.find((item) => item.key === "asn"))
                setDynamicInputs([
                    ...dynamicInputs,
                    ASN_INPUT
                ]);
            setInvoiceFormValidation({
                ...invoiceFormValidation,
                asn: true
            })

        }
    }, [customer, dynamicInputs])

    React.useEffect(() => {
        registerValidation(handleNextHandler);
        return () => registerValidation(null);
    }, [registerValidation]);



    const performValidation = () => {
        const updatedValidation = Object.keys(invoiceFormDetail).reduce((acc, key) => {
            if (key === "eway" || key === "asn") {
                acc[key] = true;
            } else {
                acc[key] = !!invoiceFormDetail[key];
            }
            return acc;
        }, {});

        setInvoiceFormValidation(updatedValidation);

        return Object.values(updatedValidation).every(Boolean);
    };

    const handleNextHandler = async () => {
        // 1. Validate
        if (!performValidation()) return false;

        // Prevent duplicate submissions
        if (isLoading) return false;

        setIsLoading(true);

        try {
            // 2. Prepare payload
            const { config, ...rest } = invoiceForm;
            delete rest.currentStep;

            const payload = {
                ...rest,
                ...(!id && { paid: false })
            };

            const poNumber = payload.goodsDescription.po?.[0];

            const updatedItems = payload.goodsDescription.items.map(item => {
                if (!item.itemId && poNumber && item.sno) {
                    return {
                        ...item,
                        itemId: `${poNumber}_${Number(item.sno)}`,
                        poNumber
                    };
                }
                return item;
            });

            const payloadFinal = {
                ...payload,
                goodsDescription: {
                    ...payload.goodsDescription,
                    items: updatedItems
                }
            };

            // 3. Create / Update invoice
            const res = id
                ? await updateInvoiceConnect(id, payloadFinal)
                : await postInvoiceConnect(payloadFinal);

            // 4. Update PO
            const updatedPayload = {
                ...payload,
                _id: res.id || id
            };

            await updatePoConnect(updatedPayload).catch(error => {
                console.log(error);
            });

            // 5. Success
            await Swal.fire({
                icon: "success",
                title: `Invoice ${id ? "Updated" : "Created"} Successfully`
            });

            resetReducerConnect();

            navigate(`/invoice/${company}`);

            return true;

        } catch (error) {
            console.log(error);

            await Swal.fire({
                icon: "error",
                text: error?.err || "Something went wrong"
            });

            return false;

        } finally {
            setIsLoading(false);
        }
    };



    const onFieldChange = (event) => {
        const { value, name } = event.target;

        saveDataConnect({
            stepName: STEPPER_NAME.SHIPMENT_DETAIL,
            data: {
                [name]: value.toUpperCase()
            }
        })

        if (["asn", "eway"].includes(name)) return;

        setInvoiceFormValidation({
            ...invoiceFormValidation,
            [name]: !!value
        });
    };

    const downloadASN = (asnNumber) => {
        window.open(`${CG_URL}${asnNumber}`, '_blank')
        Swal.close();
    }

    const fireSWal = ({ asnNumber, title }) => (
        Swal.fire({
            icon: "success",
            title: title,
            html: `
                <p>ASN NO - ${asnNumber}</p>
                <div style="display:flex; gap:10px; justify-content:center; margin-top:15px;">
                    <button id="okBtn" class="swal2-confirm swal2-styled">OK</button>
                    <button id="downloadBtn" class="swal2-confirm swal2-styled">Download ASN</button>
                </div>
            `,
            showConfirmButton: false,   // we are using our own OK button
            didOpen: () => {
                document.getElementById("okBtn").onclick = () => Swal.close();
                document.getElementById("downloadBtn").onclick = () => downloadASN(asnNumber);
            }
        })
    )

    const generateASNHandler = () => {

        if (parseFloat(Total) > 50000 && (!eway || eway.trim() === "")) {
            Swal.fire({
                icon: "error",
                title: "Eway Bill Missing",
                text: `Eway bill is mandatory for invoice value above 50,000. Current value: ${Total}`,
            })
            return;
        }

        if (asn) {
            Swal.fire({
                icon: "error",
                title: "ASN Already Generated",
                text: `ASN Already Generated, ASN NO - ${asn}`,
            })
            return;
        }

        setIsLoading(true);
        const poNumber = po?.[0];
        checkASNExistConnect({ poNumber, payload: invoiceForm })
            .then((response) => {
                const asnNumber = response?.asnNumber || "0";
                if (response?.status === "Draft" || asnNumber === "0") {
                    const payload = getPayloadForASN({
                        invoiceDetail: invoiceForm,
                        asnNumber,
                        poNumber
                    });

                    const payloadBody = {
                        payload: payload,
                        invoiceDetail: invoiceForm
                    };

                    generateASNConnect({ poNumber, payloadBody })
                        .then((res) => {
                            const asnNumber = res?.generatedASN?.[0]?.ASN;
                            const isAsnGenerated = res?.generatedASN?.[0]?.ASNID;
                            if (!isAsnGenerated) {
                                setIsLoading(false);
                                Swal.fire({
                                    icon: "error",
                                    title: "ASN Generation Failed",
                                    text: `Failed to generate ASN`,
                                })
                                return;
                            }
                            saveDataConnect({
                                stepName: STEPPER_NAME.SHIPMENT_DETAIL,
                                data: {
                                    "asn": asnNumber
                                }
                            });
                            setIsLoading(false);
                            fireSWal({ asnNumber, title: "ASN Generated Successfully" });
                        })
                        .catch((err) => {
                            setIsLoading(false);
                            Swal.fire({
                                icon: "error",
                                title: "ASN Generation Failed",
                                text: err.error,
                            })
                        })

                } else {
                    setIsLoading(false);
                    saveDataConnect({
                        stepName: STEPPER_NAME.SHIPMENT_DETAIL,
                        data: {
                            "asn": asnNumber
                        }
                    });
                    fireSWal({ asnNumber, title: "ASN Already Generated" });

                }

            })
            .catch((error) => {
                setIsLoading(false);
                Swal.fire({
                    icon: "error",
                    title: "ASN Check Failed",
                    text: error.error,
                })
            })

    }

    if (isLoading) return <PageLoader />

    return (
        <>
            <Box
                component="form"
                sx={{
                    '& > :not(style)': { width: '100%' },
                }}
                noValidate
            >
                <Grid container spacing={2}>
                    {dynamicInputs.map((input, index) => {
                        const Component = input.component;
                        return (
                            <Grid key={index} item size={{ xs: 12, md: 4 }}>
                                {
                                    <Component
                                        {...input.extraProps}
                                        name={input.id}
                                        label={input.placeholder}
                                        variant='outlined'
                                        onChange={onFieldChange}
                                        value={invoiceFormDetail[input.key]}
                                        error={!invoiceFormValidation[input.key]}
                                        helperText={invoiceFormValidation[input.key] ? "" : `${input.placeholder} is required`}
                                        fullWidth
                                        autoComplete={input.name}
                                    />
                                }
                                {
                                    // input.description &&
                                    input.description && !asn &&
                                    <Typography
                                        variant="subtitle1"
                                        color="primary"
                                        sx={{
                                            fontSize: "14px",
                                            marginLeft: "5px",
                                        }}
                                        onClick={generateASNHandler}
                                    >
                                        Generate ASN
                                    </Typography>
                                }

                            </Grid>
                        );
                    })}
                </Grid>
                {/* <StepperButton
                index={index}
                steps={steps}
                handleNext={handleNextHandler}
                handleBack={handleBack}
            /> */}
            </Box>
        </>
    )
};

export default ShippingDetails;