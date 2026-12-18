import { createReducer } from "reduxsauce";
import  Types from "./actionTypes";


export const INITIAL_STATE = {
    payments: [],
    uploadHistory: [],
    summary: {
        totalReceived: 0,
        totalTds: 0,
        totalSettled: 0,
        totalPdc: 0,
        totalDueForClearance: 0
    },
    isLoading: false,
    isSubmitting: false,
    error: null
};



export const saveData = (state = INITIAL_STATE, { data }) => {
    return {
        ...state,
        ...data
    }
};





export const HANDLERS = {
    [Types.SAVE_DATA]: saveData,
    // [Types.RESET_REDUCER]: resetReducer,
    // [Types.SET_API_DATA]: saveApiData,
};


export default createReducer(INITIAL_STATE, HANDLERS);
