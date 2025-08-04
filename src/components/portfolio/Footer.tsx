'use client';

import React from 'react';
import { ArrowUp, Github, Linkedin, Twitter, Mail, Heart } from 'lucide-react';

const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          {/* Brand Section */}
          <div className="md:col-span-1">
            <div className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-4">
              Aaron Lin
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              Creative Developer & Animation Specialist crafting immersive digital experiences 
              through innovative web technologies.
            </p>
            <div className="flex space-x-3">
              <a
                href="https://github.com/aaronlin"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-gray-800 hover:bg-blue-600 rounded-lg flex items-center justify-center transition-colors duration-300"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                href="https://linkedin.com/in/aaronlin"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-gray-800 hover:bg-blue-600 rounded-lg flex items-center justify-center transition-colors duration-300"
              >
                <Linkedin className="w-5 h-5" />
              </a>
              <a
                href="https://twitter.com/aaronlin"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-gray-800 hover:bg-blue-600 rounded-lg flex items-center justify-center transition-colors duration-300"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href="mailto:aaron@example.com"
                className="w-10 h-10 bg-gray-800 hover:bg-blue-600 rounded-lg flex items-center justify-center transition-colors duration-300"
              >
                <Mail className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              {[
                { label: 'About', href: '#about' },
                { label: 'Projects', href: '#projects' },
                { label: 'Experience', href: '#experience' },
                { label: 'Services', href: '#services' },
                { label: 'Animations', href: '#animations' },
                { label: 'Contact', href: '#contact' }
              ].map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      const targetId = link.href.substring(1);
                      const element = document.getElementById(targetId);
                      if (element) {
                        const navHeight = 80;
                        const elementPosition = element.getBoundingClientRect().top;
                        const offsetPosition = elementPosition + window.pageYOffset - navHeight;
                        window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
                      }
                    }}
                    className="text-gray-400 hover:text-white transition-colors duration-300"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-semibold mb-4">Services</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>Web Development</li>
              <li>Animation Design</li>
              <li>UI/UX Design</li>
              <li>Full-Stack Development</li>
              <li>Technical Consulting</li>
              <li>Maintenance & Support</li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold mb-4">Get In Touch</h3>
            <div className="space-y-3 text-sm">
              <div>
                <div className="text-gray-400">Email</div>
                <a href="mailto:aaron@example.com" className="text-blue-400 hover:text-white transition-colors">
                  aaron@example.com
                </a>
              </div>
              <div>
                <div className="text-gray-400">Phone</div>
                <a href="tel:+1234567890" className="text-blue-400 hover:text-white transition-colors">
                  +1 (234) 567-8900
                </a>
              </div>
              <div>
                <div className="text-gray-400">Location</div>
                <div className="text-white">San Francisco, CA</div>
              </div>
              <div className="flex items-center mt-4">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                <span className="text-sm text-gray-400">Available for projects</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="pt-8 border-t border-gray-800">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center text-sm text-gray-400 mb-4 md:mb-0">
              <span>© {currentYear} Aaron Lin. Made with</span>
              <Heart className="w-4 h-4 text-red-500 mx-1 fill-current" />
              <span>and lots of coffee.</span>
            </div>

            <div className="flex items-center space-x-6 text-sm">
              <div className="text-gray-400">
                Built with Next.js, TypeScript & Tailwind CSS
              </div>
              
              <button
                onClick={scrollToTop}
                className="flex items-center text-blue-400 hover:text-white transition-colors duration-300"
              >
                <span className="mr-1">Back to top</span>
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Fun Stats */}
        <div className="mt-8 pt-8 border-t border-gray-800">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-400">50+</div>
              <div className="text-xs text-gray-500">Projects Completed</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-400">98%</div>
              <div className="text-xs text-gray-500">Client Satisfaction</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-400">10</div>
              <div className="text-xs text-gray-500">Animation Types</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-400">5+</div>
              <div className="text-xs text-gray-500">Years Experience</div>
            </div>
          </div>
        </div>

        {/* Legal Notice */}
        <div className="mt-8 pt-4 border-t border-gray-800 text-center">
          <p className="text-xs text-gray-500">
            This website showcases 10 unique text animations with parallax backgrounds. 
            All animations are optimized for performance and accessibility.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;