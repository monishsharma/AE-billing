import React from "react";
import styles from "./style.module.css";
import { Box } from "@mui/material";

const Items = ({children, columns, style = {}, gridRepeat = "repeat(18, 1fr)"}) => {
    return (
        <>
            <div className={styles.flexContainer} style={style}>
                <div className={styles.gridContainer} style={{gridTemplateColumns: gridRepeat}}>
                    {
                        columns.map((col, index) => (
                            <span className={col.class ? styles.bigGrid : ""} key={index}>{col.label}</span>
                        ))
                    }
                </div>
                <Box mt={2}>
                    {children}
                </Box>
            </div>
        </>
    )
};

export default Items;