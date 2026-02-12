import React from 'react';

interface AlertProps {
    message: string;
}

const ExclamationIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.21 3.03-1.742 3.03H4.42c-1.532 0-2.492-1.696-1.742-3.03l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
);

export const Alert: React.FC<AlertProps> = ({ message }) => {
    return (
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-500/30 p-4 rounded-lg" role="alert">
            <div className="flex">
                <div className="flex-shrink-0">
                    <ExclamationIcon />
                </div>
                <div className="ml-3">
                    <p className="text-sm font-medium text-red-800 dark:text-red-200">
                        {message}
                    </p>
                </div>
            </div>
        </div>
    );
};