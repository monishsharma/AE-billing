export function debounce(func, delay) {
    let timeout;

    function debounced(...args) {
        clearTimeout(timeout);

        timeout = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    }

    debounced.cancel = () => {
        clearTimeout(timeout);
        timeout = undefined;
    };

    return debounced;
}