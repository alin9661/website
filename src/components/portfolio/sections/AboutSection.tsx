'use client';

import React from 'react';
import { Code, Palette, Zap } from 'lucide-react';
import { AnimationWrapper } from '../../../shared/components';

interface SkillCategory {
  name: string;
  icon: React.ReactNode;
  items: string[];
  color: string;
}

const skillCategories: SkillCategory[] = [
  {
    name: 'Frontend',
    icon: <Code className="w-6 h-6" />,
    items: ['React', 'TypeScript', 'Three.js', 'WebGL', 'CSS3', 'Framer Motion'],
    color: 'from-blue-500 to-cyan-500'
  },
  {
    name: 'Backend',
    icon: <Zap className="w-6 h-6" />,
    items: ['Node.js', 'Python', 'PostgreSQL', 'Redis', 'GraphQL', 'Docker'],
    color: 'from-green-500 to-emerald-500'
  },
  {
    name: 'Tools',
    icon: <Palette className="w-6 h-6" />,
    items: ['Figma', 'Blender', 'After Effects', 'Git', 'Webpack', 'Vite'],
    color: 'from-purple-500 to-pink-500'
  }
];

const AboutSection: React.FC = () => {
  return (
    <section id="about" className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
            About Me
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            I'm a passionate developer who specializes in creating visually stunning and highly interactive web experiences. 
            With a keen eye for design and deep technical expertise, I bridge the gap between creativity and functionality.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Column - Description */}
          <div className="space-y-6">
            <div className="prose prose-lg text-gray-700">
              <p>
                With over 5 years of experience in web development, I've had the privilege of working on diverse projects 
                ranging from interactive data visualizations to immersive 3D experiences. My passion lies in pushing the 
                boundaries of what's possible on the web.
              </p>
              <p>
                I believe that great user experiences are born from the perfect marriage of thoughtful design and robust 
                technology. Whether it's crafting smooth animations, optimizing performance, or solving complex technical 
                challenges, I approach each project with curiosity and attention to detail.
              </p>
              <p>
                When I'm not coding, you can find me exploring new animation techniques, contributing to open-source projects, 
                or experimenting with emerging web technologies like WebXR and WebAssembly.
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                <div className="text-2xl font-bold text-blue-600">50+</div>
                <div className="text-sm text-gray-600">Projects Completed</div>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                <div className="text-2xl font-bold text-green-600">5+</div>
                <div className="text-sm text-gray-600">Years Experience</div>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                <div className="text-2xl font-bold text-purple-600">10</div>
                <div className="text-sm text-gray-600">Animation Techniques</div>
              </div>
            </div>
          </div>

          {/* Right Column - Skills with Neon Glow Animation */}
          <div className="space-y-8">
            <div className="text-center mb-8">
              <AnimationWrapper
                animationId="05"
                text="Technical Skills"
                className="text-3xl font-bold text-gray-900 mb-4"
                config={{
                  duration: 2500,
                  trigger: 'onScroll',
                  loop: true
                }}
              />
            </div>

            <div className="space-y-6">
              {skillCategories.map((category, index) => (
                <div
                  key={category.name}
                  className="bg-white rounded-xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="flex items-center mb-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-r ${category.color} text-white mr-4`}>
                      {category.icon}
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900">{category.name}</h3>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {category.items.map((skill, skillIndex) => (
                      <div
                        key={skill}
                        className="bg-gray-50 rounded-lg px-3 py-2 text-sm text-gray-700 text-center hover:bg-gray-100 transition-colors duration-200"
                        style={{
                          animationDelay: `${(index * 200) + (skillIndex * 100)}ms`
                        }}
                      >
                        {skill}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Philosophy Section */}
        <div className="mt-20 text-center">
          <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">My Philosophy</h3>
            <blockquote className="text-lg text-gray-600 italic leading-relaxed">
              "Great digital experiences don't just look beautiful—they feel intuitive, perform flawlessly, 
              and leave users with a sense of delight. Every animation, every interaction, and every line of code 
              should serve a purpose in creating that perfect moment of connection between human and technology."
            </blockquote>
            <div className="mt-4 text-gray-800 font-medium">— Aaron Lin</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;