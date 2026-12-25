import React from "react";

const DocumentPreview = ({
    showLetterhead = true,
    width = 52,
    height = 68
}) => {
    return (
        <svg
            width={width}
            height={height}
            viewBox="0 0 64 84"
            fill="none"
            aria-hidden="true"
        >
            <rect
                x="1"
                y="1"
                width="62"
                height="82"
                rx="4"
                fill="#FFFFFF"
                stroke="#CBD5E1"
            />

            {showLetterhead ? (
                <>
                    <rect
                        x="7"
                        y="7"
                        width="15"
                        height="13"
                        rx="2"
                        fill="#64748B"
                    />

                    <rect
                        x="26"
                        y="8"
                        width="30"
                        height="4"
                        rx="1"
                        fill="#334155"
                    />

                    <rect
                        x="26"
                        y="15"
                        width="24"
                        height="2"
                        rx="1"
                        fill="#94A3B8"
                    />
                </>
            ) : (
                <rect
                    x="7"
                    y="7"
                    width="50"
                    height="15"
                    rx="2"
                    fill="#F8FAFC"
                    stroke="#CBD5E1"
                    strokeDasharray="3 2"
                />
            )}

            <rect
                x="7"
                y="28"
                width="50"
                height="5"
                fill="#CBD5E1"
            />

            <rect
                x="7"
                y="33"
                width="50"
                height="33"
                stroke="#CBD5E1"
            />

            {[39, 46, 53, 60].map((y) => (
                <path
                    key={y}
                    d={`M7 ${y} H57`}
                    stroke="#CBD5E1"
                />
            ))}

            <path
                d="M22 33 V66 M40 33 V66"
                stroke="#CBD5E1"
            />

            <rect
                x="36"
                y="73"
                width="21"
                height="3"
                rx="1"
                fill="#94A3B8"
            />
        </svg>
    );
};

export default DocumentPreview;