import { Tooltip, Zoom } from '@mui/material';
import React from 'react';

const CustomTooltip = ({
    title,
    text = ""
}) => {
    return (
        <Tooltip
            title={title}
            arrow
            placement="top"
            enterDelay={500}
            leaveDelay={150}
            disableInteractive
            slots={{
                transition: Zoom,
            }}
            slotProps={{
                tooltip: {
                    sx: {
                        bgcolor: "#202124",
                        color: "#fff",
                        fontSize: "12px",
                        lineHeight: 1.6,
                        px: 1.5,
                        py: 1,
                        borderRadius: "8px",
                        maxWidth: 320,
                        whiteSpace: "pre-line",
                        pointerEvents: "none",
                    },
                },
                arrow: {
                    sx: { color: "#202124" },
                },
            }}
        >
            <span
                style={{
                    display: "block",
                    minWidth: 0,
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    textOverflow: "ellipsis",
                }}
            >
                {text}
            </span>
        </Tooltip>
    )
}

export default CustomTooltip