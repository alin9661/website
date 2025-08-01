import React from 'react';

interface SectionProps {
    title: string;
    children: React.ReactNode;
    className?: string;
}

const Section: React.FC<SectionProps> = ({ title, children, className }) => {
    return (
        <section className={`p-4 border rounded-md shadow-sm ${className || ''}`}>
            <h2 className="text-xl font-bold mb-4">{title}</h2>
            <div>{children}</div>
        </section>
    );
};

export default Section;