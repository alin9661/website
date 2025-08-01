import React from 'react';

interface ProjectCardProps {
    title: string;
    description: string;
    image: string;
    link: string;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ title, description, image, link }) => {
    return (
        <div className="max-w-sm bg-white rounded-lg shadow-md overflow-hidden m-4">
            <img
                className="w-full h-36 object-cover"
                src={image}
                alt={`${title} image`}
            />
            <div className="p-4">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {title}
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                    {description}
                </p>
                <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium py-2 px-4 rounded transition-colors"
                >
                    View Project
                </a>
            </div>
        </div>
    );
};

export default ProjectCard;