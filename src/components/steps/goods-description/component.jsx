import React, { useRef, useState } from "react";
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Autocomplete from '@mui/material/Autocomplete';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import MenuItem from '@mui/material/MenuItem';

import { createInitialValue, createInitialValueValidation, initialState, INPUTS, columns, ASN_INITIAL_STATE, normalizePOInput, formatPoDisplay, getPoType } from './selector';
import StepperButton from '../stepper-button';
import { COMPANY_TYPE, STEPPER_NAME, VENDOR_NAME } from '../../../constants/app-constant';
import Items from "../../items";
import styles from "./style.module.css";
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import Summary from "../../summary";
import { useParams } from "react-router-dom";
import { isMobileDevice } from "../../../helpers/is-mobile-device";
import FileCopyIcon from '@mui/icons-material/FileCopy';
import CustomAutocomplete from "../../../shared/components/autocomplete";
import { toast, Bounce } from "react-toastify";
import ClearIcon from '@mui/icons-material/Clear';
import PoSelection from "../../po-selection";
import Swal from "sweetalert2";


const GoodsDescription = ({
    config,
    purchaseOrder,
    invoiceForm,
    registerValidation,
    getPoListConnect,
    saveDataConnect,
    getPODetailConnect,
    postHsnCodeConnect,
    deleteHsnCodeConnect,
    getHsnCodeListConnect
}) => {

    const { data: purchaseOrderData = [] } = purchaseOrder || {};
    const {
        [STEPPER_NAME.INVOICE_DETAILS]: { company: selectedCompany },
        [STEPPER_NAME.BUYER_DETAIL]: { customer, customerName = "", orderType, branch= "" },
        [STEPPER_NAME.GOODS_DESCRIPTION]: { po, serial, HSN, items = [],type = "", poDisplay = "" },
    } = invoiceForm;
    const {vendorsList = [], hsn: HSNLIst = [], appConfig} = config;

    const {
        hsnCode: {
            values
        } = {},
        uqc: {
            values:
            uqcOptions
        } = {} ,
        materialType: {
            values: orderTypeOptions
        } = {}
    } = appConfig || {};

    const Options = {
        HSN: values || [],
        type: uqcOptions || []
    }

    const { id: invoiceId } = useParams();
    const isCompanyAshok = selectedCompany === COMPANY_TYPE.ASHOK;


    const showToast = ({ type, text, ...rest }) =>
            toast[type](text, {
                position: "bottom-center",
                autoClose: 1000,
                size: "small",
                hideProgressBar: true,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: false,
                progress: undefined,
                theme: "colored",
                transition: Bounce,
                ...rest,
    });

    const getValueByKey = (obj, value) => {
        return Object.keys(obj).find(key => obj[key] === value);
    };

    const list = vendorsList.filter(vendor => vendor.type === getValueByKey(COMPANY_TYPE, selectedCompany));
    const selectedVendor = list.filter(item => item.id === customer || item.label === customerName) || {};
    const OPTIONS = (selectedVendor?.[0]?.supplyRate || [])
    .filter(item => item.code?.toLowerCase() === getPoType(orderType, orderTypeOptions).toLowerCase?.() || "")
    .sort((a, b) => {
        // Only sort if ROLLER
        if (orderType.toLowerCase() === "roller") {
        return (a.size || 0) - (b.size || 0);
        }
        return 0;
    });

    const invoiceFormDetail = {
        po: poDisplay || po || "",
        serial: serial || "",
        HSN: HSN || "",
        type: type || ""
    };

    const [invoiceFormValidation, setInvoiceFormValidation] = useState({
        po: true,
        serial: true,
        HSN: true,
        type: true
    });

    const [itemsValidation, setItemsValidation] = useState([]);

    const [showModal, setShowModal] = useState(false);

    const [isFetchingPO, setIsFetchingPO] = useState(true);

    const [isFetchingASNDetail, setisFetchingASNDetail] = useState(true);

    const [totalItems, setTotalItems] = useState([]);

    const [localItems, setLocalItems] = useState([]);

    const originalItemsRef = useRef([]);

    const [poDetail, setPoDetail] = useState(null);

    const [asnQty, setAsnQty] = useState([ASN_INITIAL_STATE]);

    const inputRefs = useRef([]);

    const lastSavedItemsRef = React.useRef(localItems);

    React.useEffect(() => {
        setLocalItems(items);
    }, [items]);

    React.useEffect(() => {
        if (orderType && orderTypeOptions && orderTypeOptions.length > 0) {
            setIsFetchingPO(true)
            const filters = {
                company: selectedCompany,
                poStatus: "PENDING",
                ...(orderType && {
                        poType: getPoType(orderType, orderTypeOptions)
                }),
                ...(customer && !isCompanyAshok && {
                    vendorId: customer
                }),
                ...(branch && {
                    branchId: branch
                })
            }
            getPoListConnect(filters)
            .then((_) => {
                setIsFetchingPO(false);
            })
            .catch((_) => {
                setIsFetchingPO(false);
            })
        }

    }, [orderType, orderTypeOptions, selectedCompany, customer, branch, getPoListConnect]);

    React.useEffect(() => {
        // Capture original items only once (on invoice edit load).
        if (!invoiceId) return;
        if (originalItemsRef.current.length > 0) return;

        const hasRealQty = Array.isArray(items) && items.some((it) => Number(it?.qty) > 0);
        if (hasRealQty) {
            originalItemsRef.current = items;
        }
    }, [invoiceId, items]);

    React.useEffect(() => {
        if (po && po.length && po[0] && po[0].length === 10 && selectedCompany === COMPANY_TYPE.ASHOK) {
            setisFetchingASNDetail(true);
            // showToast({
            //     type: "info",
            //     text: "Fetching PO Detail...",
            // });
            getPODetailConnect({ poNumber: po[0] })
            .then((res) => {
                setPoDetail(res.poDetail);
                // showToast({
                //     type: "success",
                //     text: "PO Detail Fetched Successfully",
                // });
                setisFetchingASNDetail(false);

            })
            .catch((error) => {
                setPoDetail([]);
                // showToast({
                //     type: "error",
                //     text: error.error,
                // });
                setisFetchingASNDetail(false);
            });
        }
    }, [po]);

    React.useEffect(() => {
        const debounce = setTimeout(() => {
            const isEqual = JSON.stringify(lastSavedItemsRef.current) === JSON.stringify(localItems);
            if (!isEqual) {
                saveDataConnect({
                    stepName: STEPPER_NAME.GOODS_DESCRIPTION,
                    data: {
                        items: localItems
                     },
                });
                lastSavedItemsRef.current = localItems;
            }
        }, 300);

        return () => clearTimeout(debounce);
    }, [localItems]);

    React.useEffect(() => {
        if (selectedCompany === COMPANY_TYPE.ASHOK && po && po[0] && po[0].length === 10 && poDetail && poDetail.items) {
            const updatedAsnQty = items.map((item) => {
                const matchedPoItem = poDetail.items.find(poItem => poItem.itemNo == item.sno);
                if (matchedPoItem) {
                    return {
                        totalQty: matchedPoItem.totalQty,
                        qtyLeft: matchedPoItem.openQty,
                    };
                } else {
                    return {
                        totalQty: 0,
                        qtyLeft: 0,
                    };
                }

            });
            setAsnQty(updatedAsnQty);
        }

    }, [po, poDetail, selectedCompany, items.length]);

    React.useEffect(() => {
        registerValidation(handleNextHandler);
        return () => registerValidation(null);
    }, [registerValidation]);

    const toggleModal = () => setShowModal(!showModal);

    const onFieldChange = (event) => {
        const { value = "", name = "" } = event.target;
        const payload = name === "po" ? normalizePOInput(value) : { [name]: value.toUpperCase() };

        saveDataConnect({
            stepName: STEPPER_NAME.GOODS_DESCRIPTION,
            data: payload
        });

        setInvoiceFormValidation((prev) => ({
            ...prev,
            [name]: !!value,
        }));
    };

    const onAutocompleteChange = (event, valueOrInput, reasonOrUndefined) => {
        // Detect if this is from onInputChange (3 args) or onChange (2 args)
        let value;

        // If 3rd argument exists, this is onInputChange
        if (typeof reasonOrUndefined === 'string') {
            value = valueOrInput; // it's a string typed in
        } else {
            // It's from onChange
            const newValue = valueOrInput;
            if (newValue && typeof newValue === 'object' && newValue.label) {
                value = newValue.label;
            } else {
                value = newValue; // may be string if user entered manually
            }
        }

        // Now safe to use `value`
        saveDataConnect({
            stepName: STEPPER_NAME.GOODS_DESCRIPTION,
            data: {
                HSN: value,
            }
        });

        setInvoiceFormValidation(prev => ({
            ...prev,
            HSN: !!value
        }));
    };


    const onBlur = (event) => {
        const { value = ""} = event.target;
        const index = HSNLIst.findIndex(item => item.label === value);
        const payload = {
            label: value
        }
        if (index === -1 && value) {
            postHsnCodeConnect(payload)
            .then(async(res) => {
                await getHsnCodeListConnect()
                showToast({
                    type: "success",
                    text: `HSN ${value} Added`,
                });
            })
            .catch((err) => {
                console.error("Error saving HSN code:", err);
            });
        }
    }

    // const deleteHSN = (item) => {
    //     Swal.fire({
    //         title: "Are you sure?",
    //         text: "Do You  Want to Delete the HSN Code",
    //         icon: "question",
    //         showCancelButton: true,
    //     }).then((result) => {
    //         if (result.isConfirmed) {
    //             deleteHsnCodeConnect({
    //                 hsnId: item._id
    //             })
    //             .then(async() => {
    //                 await getHsnCodeListConnect();
    //                     Swal.fire({
    //                     title: "Successfuly Deleted",
    //                     icon: "success"
    //                 })
    //             })
    //             .catch(() => {
    //                 Swal.fire({
    //                     title: "Something Went Wrong",
    //                     icon: "error"
    //                 })
    //             })
    //         }
    //     })
    // }

    React.useEffect(() => {
        setTotalItems(items);
    }), [items]

    React.useEffect(() => {
        if (items.length !== itemsValidation.length) {
            setItemsValidation(items.map(() => createInitialValueValidation()));
        }
    }, [items.length]);

    const performValidation = () => {
        const updatedValidation = Object.keys(invoiceFormDetail).reduce((acc, key) => {
            acc[key] = !!invoiceFormDetail[key];
            return acc;
        }, {});

        setInvoiceFormValidation(updatedValidation);
        return Object.values(updatedValidation).every(Boolean);
    };

    const validateAllItems = (itemsValidation) => {
        const updatedValidation = itemsValidation.map((validationObj) => {
            return Object.keys(validationObj).reduce((acc, key) => {
                acc[key] = !!validationObj[key];
                return acc;
            }, {});
        });

        setItemsValidation(updatedValidation);
        return updatedValidation;
    };

    const handleNextHandler = () => {
        const isInvoiceValid = performValidation();
        const validationResult = validateAllItems(items);
        const isItemsValid = validationResult.every(validationObj =>
            Object.values(validationObj).every(Boolean)
        );
        return isInvoiceValid && isItemsValid;
    };

    const addItem = () => {
        saveDataConnect({
            stepName: STEPPER_NAME.GOODS_DESCRIPTION,
            data: {
                items: [...items, createInitialValue()]
            }
        });
        const updatedAsnQty = [...asnQty];
        updatedAsnQty.push(ASN_INITIAL_STATE);
        setAsnQty(updatedAsnQty);
    };

    const onItemChange = (event, index) => {
        const { value, name } = event.target;
        setLocalItems((prev) => {
            const updated = [...prev];
            updated[index] = {
                ...updated[index],
                [name]: value,
            };
            return updated;
        });
        if (name === "sno" && value.length >=2 && selectedCompany === COMPANY_TYPE.ASHOK) {
            const matchedPoItem = poDetail.items.find(poItem => poItem.itemNo === value);
            setAsnQty((prev) => {
                const updatedAsnQty = [...prev];
                if (matchedPoItem) {
                    updatedAsnQty[index] = {
                        ...updatedAsnQty[index],
                        totalQty: matchedPoItem.totalQty,
                        qtyLeft: matchedPoItem.openQty,
                    };
                } else {
                    updatedAsnQty[index] = {
                        totalQty: 0,
                        qtyLeft: 0,
                    };
                }
                return updatedAsnQty;
            });
        }
    };

    const onChangeAutoComplete = ({
        e: event,
        newValue: value,
        idx: index
    }) => {

        const copyOfItems = [...items];
        if (value === null) {
            copyOfItems[index] = {
                ...copyOfItems[index],
                rate: ""
            }
        } else {
            copyOfItems[index] = {
                ...copyOfItems[index],
                rate: value?.rate || "",
                description: value?.description || "",
                itemType: value?.frameType || "manual",
                wo: value?.drg || "",

                ...(value.code === "ROLLER" && {
                    size: value?.size || "",
                    sizeType: value?.sizeType || "",
                    edgeType: value?.edgeType || "",
                    rollerType: value?.rollerType || "",
                })
            };
        }

        saveDataConnect({
            stepName: STEPPER_NAME.GOODS_DESCRIPTION,
            data: {
                items: copyOfItems
            }
        });
    };

    const deleteItem = (index) => {
        const updatedItems = [...items];
        const updatedAsnQty = [...asnQty];
        updatedItems.splice(index, 1);
        updatedAsnQty.splice(index, 1);
        setAsnQty(updatedAsnQty);
        saveDataConnect({
            stepName: STEPPER_NAME.GOODS_DESCRIPTION,
            data: {
                items: updatedItems
            }
        });
    }

    const copyItem = (index) => {
        const updatedItems = [...items];
        const newItem = { ...updatedItems[index] };
        updatedItems.push(newItem);
        saveDataConnect({
            stepName: STEPPER_NAME.GOODS_DESCRIPTION,
            data: {
                items: updatedItems
            }
        });
    }

    const onSave = (selectedItem) => {
        const mappedItems = [];
        const poSet = new Set();
        const isCompanyAshok = selectedCompany === COMPANY_TYPE.ASHOK;
        const selectedItemCopy = [...selectedItem];
        selectedItemCopy.map((item, index) => {
            const rate = isCompanyAshok ? item.bdsRate : item.rate;
            poSet.add(item.poNumber);
            const selectedRate = OPTIONS.filter(option => Number(option.rate) === Number(rate));
            const resolvedRate = selectedRate?.[0]?.rate ? selectedRate[0].rate :  rate;
            const resolvedDescription = selectedRate?.[0]?.description ?? item.description ?? "";
            mappedItems.push({
                sno: isCompanyAshok ? item.itemNo : index + 1 ,
                description: resolvedDescription,
                wo: item.workOrder || selectedRate?.[0]?.drg || "-",
                qty: item.dispatchQty,
                rate: resolvedRate,
                value: Number(resolvedRate) * Number(item.dispatchQty),
                itemId: item.itemId,
                poNumber: item.poNumber,
                itemType: selectedRate?.[0]?.frameType || "manual",
               ...(selectedRate?.[0]?.code === "ROLLER" && {
                    size: selectedRate?.[0].size || "",
                    rollerType: selectedRate?.[0]?.rollerType || "",
                    sizeType: selectedRate?.[0]?.sizeType || "",
                    edgeType: selectedRate?.[0]?.edgeType || ""
               })
            });
        });
        const poArray = Array.from(poSet);
        const poDisplay = formatPoDisplay(poArray);

        saveDataConnect({
            stepName: STEPPER_NAME.GOODS_DESCRIPTION,
            data: {
                items: mappedItems
            }
        });
        saveDataConnect({
            stepName: STEPPER_NAME.GOODS_DESCRIPTION,
            data: {
                po: poArray,
                poDisplay
            }
        });
    };

    return (
        <>
            {/* //modal */}
            {showModal && <PoSelection
                open={showModal}
                items={items}
                company={selectedCompany}
                toggleModal={toggleModal}
                orderType={orderType}
                customer={customer}
                branch={branch}
                onSave={onSave}
                invoiceId={invoiceId}
                preselectedItems={localItems}
                originalItems={originalItemsRef.current.length ? originalItemsRef.current : localItems}
                selectedPoNumbers={Array.isArray(po) ? po : (po ? [po] : [])}
            />}
            <Box
                component="form"
                sx={{ '& > :not(style)': { width: '100%',height: "100%", mt:2 } }}
                noValidate
                autoComplete="off"

            >
                <Grid container spacing={2}>
                    {INPUTS.map((input, index) => {
                        const Component = input.component;
                        return (
                            <Grid key={index} item size={{xs:12, md: 3}}>
                                {
                                    input.type === "select" &&
                                    <FormControl fullWidth error={!invoiceFormValidation[input.key]}>
                                        <InputLabel id={`${input.id}-label`}>{input.placeholder}</InputLabel>
                                        <Select
                                            labelId={`${input.id}-label`}
                                            id={input.id}
                                            name={input.id}
                                            label={input.placeholder}
                                            value={invoiceFormDetail[input.key]}
                                            onChange={onFieldChange}
                                        >
                                            {
                                                Options[input.key].map((opt) =>
                                                    <MenuItem  value={opt[input.valueKey]}>
                                                        {
                                                            input.combineKey ?
                                                            `${opt[input.valueKey]} - ${opt[input.combineKey]}`
                                                            :
                                                            opt[input.valueKey]
                                                        }
                                                    </MenuItem>
                                                )
                                            }
                                        </Select>
                                        {!invoiceFormValidation[input.key] && (
                                            <p style={{ color: 'red', fontSize: '12px', margin: "3px 0 0 14px" }}>
                                                {input.placeholder} is required
                                            </p>
                                        )}
                                    </FormControl>
                                }
                                {
                                    input.type === "autocomplete" &&
                                            <>
                                                <CustomAutocomplete
                                                    freeSolo
                                                    id={input.id}
                                                    name={input.id}
                                                    disableClearable={false}
                                                    value={invoiceFormDetail[input.key]}
                                                    onChange={(e, value) => onAutocompleteChange(e, value)}
                                                    onInputChange={(e, value, reason) => onAutocompleteChange(e, value, reason)}
                                                    options={HSNLIst || []}
                                                    textFieldLabel={input.placeholder}
                                                    onBlur={onBlur}
                                                    error={!invoiceFormValidation[input.key]}
                                                    renderOption={(props, option) => {
                                                        const {key, ...rest} = props;
                                                        return (
                                                        <li {...rest}>
                                                            <Box display="flex" justifyContent="space-between" width="100%" alignItems="center">
                                                                <span>{`${option.label} - ${option.desc || ""}`}</span>
                                                                {/* <ClearIcon
                                                                    onClick={(e) => {
                                                                        e.stopPropagation(); // ⛔ prevent option selection
                                                                        deleteHSN(option)
                                                                    }}
                                                                /> */}
                                                            </Box>
                                                        </li>
                                                    )}}
                                                />
                                            </>
                                }
                                {
                                    input.type === "textField" &&
                                    <>
                                        <Component
                                            {...input.extraProps}
                                            name={input.id}
                                            label={input.placeholder}
                                            variant="outlined"
                                            onChange={onFieldChange}
                                            value={invoiceFormDetail[input.key]}
                                            error={!invoiceFormValidation[input.key]}
                                            helperText={invoiceFormValidation[input.key] ? "" : `${input.placeholder} is required`}
                                            fullWidth
                                        />
                                        {
                                            input?.span?.show && purchaseOrderData.length > 0 && isFetchingPO ?
                                            <Skeleton variant="text"  animation="wave" />
                                            :
                                            <Typography variant="caption" fontWeight={500}   display="flex" onClick={toggleModal}>
                                                {input?.span?.text}
                                            </Typography>
                                        }
                                    </>
                                }

                            </Grid>
                        );
                    })}
                </Grid>
                <div >
                    <Items columns={columns}>
                        {localItems.map((item, idx) => (
                            <div className={styles.itemsContainer}  key={idx}>
                                {initialState.map((row, index) => (
                                    <span key={index}>
                                        {row.dropdown ? (
                                            <Autocomplete
                                                freeSolo
                                                id={row.key}
                                                name={row.key}
                                                fullWidth
                                                options={OPTIONS}
                                                value={item}
                                                onInputChange={(event, newInputValue, reason) => {

                                                    // user typing manually
                                                    if (reason === "input") {

                                                        const copyOfItems = [...items];

                                                        copyOfItems[idx] = {
                                                            ...copyOfItems[idx],
                                                            rate: newInputValue,
                                                            itemType: "manual",
                                                        };

                                                        saveDataConnect({
                                                            stepName: STEPPER_NAME.GOODS_DESCRIPTION,
                                                            data: {
                                                                items: copyOfItems
                                                            }
                                                        });
                                                    }
                                                }}
                                                onChange={(e, newValue) =>
                                                    onChangeAutoComplete({
                                                        e,
                                                        newValue,
                                                        idx
                                                    })
                                                }
                                                getOptionLabel={(option) => {
                                                    return String(option?.rate) || "";
                                                }}
                                                isOptionEqualToValue={(option, value) =>
                                                    option?.type === value?.type
                                                }
                                                renderOption={(props, option) => {
                                                    const { key, ...restProps } = props;

                                                    return (
                                                        <li
                                                            key={`${key}_${props.id}`}
                                                            {...restProps}
                                                            style={{ fontSize: "12px" }}
                                                        >
                                                            {option.type}
                                                        </li>
                                                    );
                                                }}
                                                renderInput={(params) => (
                                                    <TextField
                                                        {...params}
                                                        label="Rate"
                                                        variant="standard"
                                                        id={row.key}
                                                        placeholder={row.label}
                                                        name={row.key}
                                                        error={!itemsValidation[idx][row.key]}
                                                        inputProps={{
                                                            ...params.inputProps,
                                                            style: {
                                                                textAlign: "left",
                                                            }
                                                        }}
                                                    />
                                                )}
                                            />
                                        ) : (
                                            <>
                                                <TextField
                                                    fullWidth
                                                    id={row.label}
                                                    label={row.label}
                                                    inputRef={(el) => (inputRefs.current[idx] = el)}
                                                    name={row.key}
                                                    value={item[row.key] || ''}
                                                    variant="standard"
                                                    error={!itemsValidation[idx][row.key]}
                                                    onChange={(e) => onItemChange(e, idx)}
                                                    inputProps={{
                                                        style: {
                                                            textAlign: 'left',
                                                            // padding: '8px 0',
                                                            whiteSpace: 'pre-wrap',
                                                            wordBreak: 'break-word'
                                                        }
                                                    }}
                                                    {...row.extraProps}
                                                />
                                                {
                                                    row.span && item["sno"].toString().length >= 2 && selectedCompany === COMPANY_TYPE.ASHOK  &&
                                                    <Typography variant="caption" display="block" color="#6c5ce7" style={{fontSize: "10px", marginTop: "5px", }} >
                                                        {
                                                            isFetchingASNDetail ? <Skeleton variant="text"  animation="wave" /> :
                                                            `ASN Qty: ${asnQty?.[idx]?.totalQty??0} | Left: ${asnQty?.[idx]?.qtyLeft??0}`
                                                        }
                                                    </Typography>
                                                }
                                            </>
                                        )}
                                    </span>
                                ))}

                                {
                                    isMobileDevice()?
                                    <Button fullWidth color="error" variant="outlined"  onClick={() => deleteItem(idx)}>
                                            Delete
                                    </Button>
                                    :
                                    <Box display="flex" justifyContent="space-around" alignItems="center" width="100%" height="100%" mt={-1}>
                                        {items.length <= 9 && <FileCopyIcon onClick={() => copyItem(idx)} sx={{fontSize: "1.25rem", color: "#6c5ce7"}} />}
                                        {items.length > 1 && <DeleteOutlinedIcon onClick={() => deleteItem(idx)} sx={{fontSize: "1.25rem"}} color="error" />}
                                    </Box>
                                }

                            </div>
                        ))}
                    </Items>
                </div>
                {
                    items.length <= 9 && (
                        <Box display="flex" justifyContent="center" alignItems="center">
                            <Button color="primary"  onClick={addItem} className="outlinedCustomBtn">
                                Add More Item
                            </Button>
                        </Box>
                    )
                }
                {/* <div className="mt-4">
                    <Summary invoiceForm={invoiceForm} saveDataConnect={saveDataConnect}/>
                </div> */}

            </Box>
        </>
    );
};

export default GoodsDescription;
