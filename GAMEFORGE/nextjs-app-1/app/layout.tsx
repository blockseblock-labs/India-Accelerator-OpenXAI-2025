import React from 'react';
import './globals.css';

const RootLayout = ({ children }) => {
    return (
        <html lang="en">
            <head>
                <title>Game Forge</title>
                <meta name="description" content="A canvas-based game development template" />
            </head>
            <body>
                {children}
            </body>
        </html>
    );
};

export default RootLayout;