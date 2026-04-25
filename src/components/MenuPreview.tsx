'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const menuItems = [
  { id: 1, title: 'Truffle Butter Chicken', desc: 'Slow-cooked tomato gravy, fenugreek, winter black truffle shavings.', price: '$42' },
  { id: 2, title: 'Saffron Lobster Biryani', desc: 'Aged basmati rice, Maine lobster, Iranian saffron, edible gold leaf.', price: '$65' },
  { id: 3, title: 'Wagyu Beef Rogan Josh', desc: 'A9 Wagyu short rib, Kashmiri chilies, fennel, ginger.', price: '$58' },
  { id: 4, title: 'Smoked Dal Makhani', desc: 'Black lentils simmered for 48 hours, churned butter, charcoal smoke.', price: '$28' },
];

export default function MenuPreview() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      cardsRef.current.forEach((card, index) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 100, rotateX: -15 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom-=100',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-32 px-4 md:px-12 max-w-7xl mx-auto min-h-screen flex flex-col justify-center">
      <div className="text-center mb-20">
        <h2 className="text-4xl md:text-6xl font-bold font-outfit text-white mb-4">Culinary Masterpieces</h2>
        <p className="text-slate-400 font-inter max-w-2xl mx-auto">A modern interpretation of ancient recipes, crafted with the finest global ingredients.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {menuItems.map((item, i) => (
          <div
            key={item.id}
            ref={(el) => {
              cardsRef.current[i] = el;
            }}
            className="glass p-8 rounded-3xl relative overflow-hidden group hover:bg-white/10 transition-colors duration-500 cursor-pointer"
          >
            {/* Hover Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 via-amber-500/0 to-amber-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-2xl font-bold font-outfit text-white group-hover:text-amber-400 transition-colors">{item.title}</h3>
                <span className="text-xl font-semibold text-amber-500">{item.price}</span>
              </div>
              <p className="text-slate-400 font-inter leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
