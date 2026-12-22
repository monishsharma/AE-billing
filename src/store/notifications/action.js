import Types from "./actionTypes";
import { NotificationService } from "../../services";



const saveData = (data) => ({
    type: Types.SAVE_DATA,
    data
})


export const getNotifications = () => async (dispatch) => {
    try {
        dispatch(
            saveData({
                isLoading: true,
                error: null
            })
        );

        const res = await NotificationService.getNotifications();

        dispatch(
            saveData({
                notifications: res.data.notifications || [],
                total: res.data.total || 0,
                isLoading: false
            })
        );

        return res.data;

    } catch (error) {
        console.log(error)
        dispatch(
            saveData({
                isLoading: false,
                error: error.response?.data?.error || error.message
            })
        );

        return null;
    }
};