import { createReducer } from "reduxsauce";
import  Types from "./actionTypes";
import {STEPPER_NAME} from "../../constants/app-constant"
import { createInitialValue } from "../../components/steps/goods-description/selector";
import { addPAckagingcharge } from "../../helpers/round-off";


export const INITIAL_STATE = {
    [STEPPER_NAME.INVOICE_DETAILS]: {
        invoiceNO: "",
        invoiceDate: "",
        company: ""
    },
    [STEPPER_NAME.BUYER_DETAIL]: {
        customer: "",
        vendorCode: "",
        materialCode: ""
    },
    [STEPPER_NAME.GOODS_DESCRIPTION]: {
        po: "",
        serial: "",
        HSN: "",
        Total: 0,
        freight: 0,
        SGST: 0,
        CGST: 0,
        roundOff: 0,
        taxableValue: 0,
        items: [createInitialValue()]
    },
    [STEPPER_NAME.SHIPMENT_DETAIL]: {
        vehicleNo: "",
        eway: "",
        asn: ""
    },
    currentStep: 0
};


const generateSummary = (items, freight = 0) => {
    const totalValue = items.reduce(
        (total, item) => total + (Number(item.value) || 0),
        0
    );

    const freightValue = Number(freight) || 0;

    const taxableValue = totalValue + freightValue;

    const sgstAmount = Number((taxableValue * 0.09).toFixed(2));
    const cgstAmount = Number((taxableValue * 0.09).toFixed(2));

    const rawTotal = Number(
        (taxableValue + sgstAmount + cgstAmount).toFixed(2)
    );

    const roundOff = addPAckagingcharge(rawTotal);

    const billAmount = Number(
        (rawTotal + roundOff).toFixed(2)
    );

    return {
        taxableValue: taxableValue.toFixed(2),
        Total: billAmount.toFixed(2),
        SGST: sgstAmount.toFixed(2),
        CGST: cgstAmount.toFixed(2),
        roundOff: Number(roundOff).toFixed(2)
    };
};


const resettableValues = (state, data, stepName) => {
    const initialState = state[stepName];
    let isDataChanged = false;
    if (data.company || data.customer || data.orderType) {
        isDataChanged = Object.keys(data).some(key => {
            // if (key === "company") {
                if (key === "company" || key=== "customer") {
                    return data[key] !== initialState[key]
                }
            // }
        });
        // isDataChanged = Object.keys(data).some(
        //     key => data[key] !== initialState[key]
        // );
    }
    if (isDataChanged) {
        return {
            [STEPPER_NAME.GOODS_DESCRIPTION]: {
                ...INITIAL_STATE[STEPPER_NAME.GOODS_DESCRIPTION]
            },
            ...(data.company && {
                [STEPPER_NAME.BUYER_DETAIL]: {
                    ...INITIAL_STATE[STEPPER_NAME.BUYER_DETAIL]
                }
            }),
            [STEPPER_NAME.SHIPMENT_DETAIL]: {
                asn: "",
                vehicleNo: "",
                eway: ""
            }
        }
    }
}



export const getComputedValue = (data, state) => {
    const freight = data.freight !== undefined
        ? Number(data.freight) || 0
        : Number(state[STEPPER_NAME.GOODS_DESCRIPTION].freight) || 0;

    if (data.items) {
        const computedItems = data.items.map(item => ({
            ...item,
            value: (
                (parseFloat(item.qty) || 0) *
                (parseFloat(item.rate) || 0)
            ).toFixed(2)
        }));

        return {
            items: computedItems,
            freight,
            ...generateSummary(computedItems, freight)
        };
    }

    if (data.freight !== undefined && data.freight !== null) {
        const items = state[STEPPER_NAME.GOODS_DESCRIPTION].items;

        return {
            freight,
            ...generateSummary(items, freight)
        };
    }

    return data;
};



export const setData = (state = INITIAL_STATE, { data }) => {
    return {
        ...state,
        ...data,
    }
};

export const saveData = (state = INITIAL_STATE, { stepName, data }) => {
    return {
        ...state,
        ...resettableValues(state, data, stepName),
        [stepName]: {
            ...state[stepName],
            ...getComputedValue(data, state),
        },
    }
};

export const saveApiData = (state = INITIAL_STATE, { data }) => {
    return {
        ...state,
        ...data
    }
};

export const setCurrentStep = (state = INITIAL_STATE, { step }) => {
    return {
        ...state,
        currentStep: step,
    }
};

export const resetReducer = (state = INITIAL_STATE) => {
    return {
        ...INITIAL_STATE,
    }
};



export const HANDLERS = {
    [Types.SET_FORM]: setData,
    [Types.SAVE_DATA]: saveData,
    [Types.SET_ACTIVE_STEP]: setCurrentStep,
    [Types.RESET_REDUCER]: resetReducer,
    [Types.SAVE_API_dATA]: saveApiData

};


export default createReducer(INITIAL_STATE, HANDLERS);
