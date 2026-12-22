import { createReducer } from "reduxsauce";
import  Types from "./actionTypes";


const INITIAL_STATE = {
    notifications: [],
    total: 0,
    isLoading: false,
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
};


export default createReducer(INITIAL_STATE, HANDLERS);
