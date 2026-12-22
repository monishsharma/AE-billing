export default (api) => {

   const getNotifications = () => {
        return api.get("/notifications");
    };

    return {
        getNotifications
    };

}