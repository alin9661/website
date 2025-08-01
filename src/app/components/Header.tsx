'use client';

import React from 'react';

export default function Header() {
  const handleClick = () => {
    alert('Button clicked!');
  }

  return (
    <header className="bg-white text-black py-4 †op-0">
      <div className="container rounded-b-4xl mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold">My Portfolio</h1>
        <button onClick={() => handleClick()}>
          My Button
        </button>
        <nav>
          <ul className="flex space-x-4">
            <li>
              <a href="#about" className="hover:underline">
                About
              </a>
            </li>
            <li>
              <a href="#projects" className="hover:underline">
                Projects
              </a>
            </li>
            <li>
              <a href="#contact" className="hover:underline">
                Contact
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};
