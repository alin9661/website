import React from 'react';

interface CardProps {
    title: string;
    description: string;
    children?: React.ReactNode;
    className?: string;
}

const Card: React.FC<CardProps> = ({ title, description, children, className }) => {
    return (
        <div className={`bg-white shadow-md rounded-lg p-6 ${className}`}>
            <h2 className="text-xl font-bold mb-2">{title}</h2>
            <p className="text-gray-600 mb-4">{description}</p>
            {children}
        </div>
    );
};

export default Card;