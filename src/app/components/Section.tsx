import React from 'react';

interface SectionProps {
    title: string;
    children: React.ReactNode;
    className?: string;
}

const Section: React.FC<SectionProps> = ({ title, children, className }) => {
    return (
        <section className={`${className || ''}`}>
            <h2 className="text-2xl font-bold mb-6 gradient-text">{title}</h2>
            <div>{children}</div>
        </section>
    );
};

export default Section;