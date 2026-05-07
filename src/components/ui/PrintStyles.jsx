import React from 'react';

const PrintStyles = () => (
    <style>{`
        @media print {
            /* Hide everything not meant for print */
            nav, aside, header, .no-print, button, .MuiButtonBase-root,
            [role="dialog"], [data-testid="toast-container"],
            .fixed, .sticky, .z-\[50\], .z-\[60\], .z-\[70\], .z-\[90\], .z-\[100\] {
                display: none !important;
            }

            /* Ensure main content is full width */
            main, .flex-1 {
                margin: 0 !important;
                padding: 0 !important;
                width: 100% !important;
                max-width: 100% !important;
            }

            /* Light theme for print regardless of dark mode */
            body, html {
                background: white !important;
                color: black !important;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }

            /* Force background colors to print */
            * {
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
            }

            /* Remove shadows and borders that waste ink */
            .shadow-lg, .shadow-xl, .shadow-2xl, .shadow-sm {
                box-shadow: none !important;
            }

            /* Ensure tables don't overflow */
            table {
                width: 100% !important;
                border-collapse: collapse;
            }
            th, td {
                border: 1px solid #ddd !important;
                padding: 8px !important;
            }

            /* Page breaks */
            .page-break {
                page-break-before: always;
            }
            .avoid-break {
                page-break-inside: avoid;
            }

            /* Typography cleanup */
            h1, h2, h3, h4, h5, h6 {
                color: black !important;
            }
            p, span, div {
                color: black !important;
            }

            /* Reset any rounded corners for clean print */
            .rounded-2xl, .rounded-3xl, .rounded-\[.*\] {
                border-radius: 0 !important;
            }
        }
    `}</style>
);

export default PrintStyles;
