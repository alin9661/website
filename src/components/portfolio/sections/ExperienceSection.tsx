'use client';

import React from 'react';
import { Calendar, MapPin, Award } from 'lucide-react';
import { AnimationWrapper } from '../../../shared/components';

interface ExperienceItem {
  id: string;
  title: string;
  company: string;
  location: string;
  period: string;
  description: string;
  achievements: string[];
  technologies: string[];
  type: 'work' | 'education' | 'award';
}

const experiences: ExperienceItem[] = [
  {
    id: 'senior-dev',
    title: 'Senior Frontend Developer',
    company: 'TechCorp Solutions',
    location: 'San Francisco, CA',
    period: '2022 - Present',
    description: 'Leading the development of interactive web applications with focus on performance and user experience. Specialized in creating complex animations and 3D visualizations.',
    achievements: [
      'Increased user engagement by 40% through interactive animations',
      'Reduced bundle size by 60% through advanced code splitting',
      'Led team of 5 developers on major product redesign',
      'Implemented WebGL-based data visualization increasing performance by 3x'
    ],
    technologies: ['React', 'TypeScript', 'Three.js', 'WebGL', 'Node.js'],
    type: 'work'
  },
  {
    id: 'full-stack',
    title: 'Full Stack Developer',
    company: 'Innovation Labs',
    location: 'Austin, TX',
    period: '2020 - 2022',
    description: 'Developed end-to-end solutions for startup clients, focusing on rapid prototyping and scalable architectures. Gained expertise in modern web technologies and cloud platforms.',
    achievements: [
      'Built 15+ production applications from concept to deployment',
      'Implemented real-time collaboration features using WebRTC',
      'Reduced development time by 50% through reusable component library',
      'Mentored 3 junior developers'
    ],
    technologies: ['React', 'Python', 'PostgreSQL', 'AWS', 'Docker'],
    type: 'work'
  },
  {
    id: 'frontend-dev',
    title: 'Frontend Developer',
    company: 'Digital Creative Agency',
    location: 'Los Angeles, CA',
    period: '2019 - 2020',
    description: 'Created visually stunning websites and interactive experiences for high-profile clients. Specialized in animation and motion design for digital campaigns.',
    achievements: [
      'Delivered 25+ client projects with 98% satisfaction rate',
      'Pioneered use of CSS animations reducing external dependencies',
      'Improved website performance scores from 60 to 95+',
      'Won agency\'s "Innovation Award" for creative technical solutions'
    ],
    technologies: ['JavaScript', 'CSS3', 'GSAP', 'SVG', 'Webpack'],
    type: 'work'
  },
  {
    id: 'cs-degree',
    title: 'B.S. Computer Science',
    company: 'University of California, Berkeley',
    location: 'Berkeley, CA',
    period: '2015 - 2019',
    description: 'Focused on computer graphics, human-computer interaction, and web technologies. Graduated Magna Cum Laude with specialization in interactive media.',
    achievements: [
      'Magna Cum Laude, GPA: 3.8/4.0',
      'President of Web Development Club',
      'Research assistant in HCI Lab',
      'Dean\'s Honor List for 6 semesters'
    ],
    technologies: ['Java', 'Python', 'C++', 'OpenGL', 'Machine Learning'],
    type: 'education'
  },
  {
    id: 'best-portfolio',
    title: 'Best Portfolio Award',
    company: 'Web Developer Conference 2023',
    location: 'Las Vegas, NV',
    period: '2023',
    description: 'Recognized for outstanding portfolio design and innovative use of web technologies.',
    achievements: [
      'Selected from 500+ submissions',
      'Featured in conference keynote presentation',
      'Published in Web Design Magazine'
    ],
    technologies: [],
    type: 'award'
  }
];

const ExperienceCard: React.FC<{ experience: ExperienceItem; index: number }> = ({ 
  experience, 
  index 
}) => {
  const isEven = index % 2 === 0;
  
  return (
    <div className={`flex items-center mb-16 ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
      {/* Timeline dot */}
      <div className="flex-shrink-0 w-16 h-16 relative z-10">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center text-white ${
          experience.type === 'work' 
            ? 'bg-gradient-to-r from-blue-500 to-blue-600' 
            : experience.type === 'education'
            ? 'bg-gradient-to-r from-green-500 to-green-600'
            : 'bg-gradient-to-r from-purple-500 to-purple-600'
        }`}>
          {experience.type === 'work' && <Calendar className="w-6 h-6" />}
          {experience.type === 'education' && <MapPin className="w-6 h-6" />}
          {experience.type === 'award' && <Award className="w-6 h-6" />}
        </div>
      </div>

      {/* Content card */}
      <div className={`flex-1 ${isEven ? 'md:ml-8' : 'md:mr-8'}`}>
        <div className={`bg-white rounded-xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow duration-300 ${
          isEven ? 'md:text-left' : 'md:text-right'
        }`}>
          <div className="mb-4">
            <h3 className="text-xl font-bold text-gray-900 mb-1">
              {experience.title}
            </h3>
            <div className="text-lg font-medium text-blue-600 mb-1">
              {experience.company}
            </div>
            <div className="flex items-center text-sm text-gray-500 mb-2">
              <MapPin className="w-4 h-4 mr-1" />
              {experience.location}
              <span className="mx-2">•</span>
              <Calendar className="w-4 h-4 mr-1" />
              {experience.period}
            </div>
          </div>

          <p className="text-gray-700 mb-4 leading-relaxed">
            {experience.description}
          </p>

          {experience.achievements.length > 0 && (
            <div className="mb-4">
              <h4 className="font-semibold text-gray-900 mb-2">Key Achievements:</h4>
              <ul className="space-y-1">
                {experience.achievements.map((achievement, i) => (
                  <li key={i} className="text-sm text-gray-600 flex items-start">
                    <span className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                    {achievement}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {experience.technologies.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Technologies:</h4>
              <div className="flex flex-wrap gap-2">
                {experience.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ExperienceSection: React.FC = () => {
  return (
    <section id="experience" className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
            Professional Journey
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            A timeline of my career progression, education, and achievements in web development 
            and creative technology.
          </p>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 via-green-500 to-purple-500 hidden md:block"></div>
          
          {/* Experience items */}
          <div className="space-y-0">
            {experiences.map((experience, index) => (
              <ExperienceCard 
                key={experience.id} 
                experience={experience} 
                index={index} 
              />
            ))}
          </div>
        </div>

        {/* Stats Section */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">5+</div>
            <div className="text-gray-600">Years Experience</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">50+</div>
            <div className="text-gray-600">Projects Delivered</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">15+</div>
            <div className="text-gray-600">Technologies Mastered</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">98%</div>
            <div className="text-gray-600">Client Satisfaction</div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center mt-16">
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Ready to Add Your Project to My Journey?
            </h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              I'm always looking for exciting new challenges and opportunities to grow. 
              Let's discuss how we can work together to create something extraordinary.
            </p>
            <button
              onClick={() => {
                const contactSection = document.getElementById('contact');
                if (contactSection) {
                  const navHeight = 80;
                  const elementPosition = contactSection.getBoundingClientRect().top;
                  const offsetPosition = elementPosition + window.pageYOffset - navHeight;
                  window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
                }
              }}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-lg font-medium transition-all duration-300 transform hover:scale-105"
            >
              Get In Touch
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ExperienceSection;