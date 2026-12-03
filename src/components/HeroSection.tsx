import React, { useState, useEffect } from 'react';
import { ArrowRight, ArrowUpRight, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import FaceScanVisualization from './FaceScanVisualization';
import { PRODUCTS } from '@/lib/products';

interface HeroSectionProps {
  onRequestDemo?: () => void;
}

// One line per product: Biometrics, Mailnitio, StudyBridge.
const rotatingWords = [
  'knows your team.',
  'answers emails.',
  'opens doors.',
];

const HeroSection = ({ onRequestDemo }: HeroSectionProps) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [showScrollCue, setShowScrollCue] = useState(false);
  const [currentWord, setCurrentWord] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    const scrollTimer = setTimeout(() => setShowScrollCue(true), 1500);
    return () => { clearTimeout(timer); clearTimeout(scrollTimer); };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWord((prev) => (prev + 1) % rotatingWords.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const scrollToProducts = () => {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative min-h-[100svh] flex items-center overflow-hidden">
      <FaceScanVisualization />

      <div className="container-custom relative z-20 pt-16 md:pt-20 pb-24 md:pb-0">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Left side - Content */}
          <div className="text-center lg:text-left">
            {/* Badge */}
            <div 
              className={`inline-flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full bg-cyan/10 backdrop-blur-sm border border-cyan/20 mb-6 md:mb-8 transition-all duration-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            >
              <Zap className="w-3 h-3 md:w-3.5 md:h-3.5 text-cyan" />
              <span className="text-xs md:text-sm font-medium text-cyan-light">AI-Powered Products</span>
            </div>

            {/* Brand tagline */}
            <div
              className={`mb-4 md:mb-5 transition-all duration-700 delay-100 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            >
              <p className="text-[11px] md:text-xs font-semibold tracking-[0.25em] md:tracking-[0.3em] text-white/70 uppercase flex items-center justify-center lg:justify-start gap-2 md:gap-3">
                <span>Identity</span>
                <span className="text-cyan/60">|</span>
                <span>Communication</span>
                <span className="text-cyan/60">|</span>
                <span>Education</span>
              </p>
            </div>

            {/* Headline with rotating text */}
            <h1 
              className={`font-black mb-4 md:mb-6 text-white transition-all duration-700 delay-150 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            >
              Technology that{' '}
              <span className="block h-[1.15em] overflow-hidden relative">
                {rotatingWords.map((word, index) => (
                  <span
                    key={word}
                    className={`block text-transparent bg-clip-text bg-gradient-to-r from-cyan to-cyan-light transition-all duration-500 absolute w-full ${
                      index === currentWord 
                        ? 'translate-y-0 opacity-100' 
                        : index < currentWord || (currentWord === 0 && index === rotatingWords.length - 1)
                          ? '-translate-y-full opacity-0'
                          : 'translate-y-full opacity-0'
                    }`}
                  >
                    {word}
                  </span>
                ))}
              </span>
            </h1>

            {/* Subheadline */}
            <p 
              className={`text-base md:text-lg lg:text-xl mb-8 md:mb-10 text-white/60 font-light max-w-lg mx-auto lg:mx-0 transition-all duration-700 delay-300 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            >
              Mispar Technologies builds AI products for Africa: face-recognition attendance, agentic email support and study-abroad matching.
            </p>

            {/* CTA Buttons - stacked on mobile */}
            <div 
              className={`flex flex-col sm:flex-row gap-3 sm:gap-4 transition-all duration-700 delay-500 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            >
              <Button 
                size="lg" 
                className="button-glow bg-gradient-to-r from-cyan to-cyan-dark text-navy-dark text-base font-semibold px-8 h-14 sm:h-13 group tap-target w-full sm:w-auto"
                onClick={scrollToProducts}
              >
                Explore Our Products
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="bg-transparent border-white/20 text-white hover:bg-white/5 hover:border-cyan/40 text-base px-8 h-14 sm:h-13 group transition-all duration-300 tap-target w-full sm:w-auto"
                onClick={() => {
                  document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Try the Face Recognition Demo
              </Button>
            </div>

            {/* Product quick links */}
            <div 
              className={`mt-10 md:mt-14 grid grid-cols-3 gap-3 md:gap-4 transition-all duration-700 delay-700 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
            >
              {PRODUCTS.map((product) => {
                const Icon = product.icon;
                return (
                  <a
                    key={product.id}
                    href={product.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-card p-3 md:p-4 text-center group hover:border-cyan/30 transition-colors"
                  >
                    <Icon className="w-5 h-5 md:w-6 md:h-6 text-cyan mx-auto" aria-hidden="true" />
                    <div className="text-xs md:text-sm font-semibold text-white mt-2 flex items-center justify-center gap-1">
                      {product.name.replace('Mispar ', '')}
                      <ArrowUpRight className="w-3 h-3 opacity-50 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
                    </div>
                    <div className="text-[10px] md:text-xs text-white/50 mt-1 hidden sm:block">{product.tagline}</div>
                  </a>
                );
              })}
            </div>
          </div>

          {/* Right side - 3D Face Mesh Visualization (handled by FaceScanVisualization) */}
          <div className="hidden lg:block" />
        </div>
      </div>

      {/* Scroll cue - hidden on mobile to avoid overlap with floating CTA */}
      <div 
        className={`absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 hidden md:block transition-all duration-700 ${showScrollCue ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
      >
        <button 
          onClick={scrollToProducts}
          className="group flex flex-col items-center text-white/40 hover:text-cyan transition-colors cursor-pointer"
          aria-label="Scroll to learn more"
        >
          <span className="text-xs mb-3 font-medium tracking-widest uppercase">Explore</span>
          <div className="w-5 h-8 rounded-full border border-current p-1">
            <div className="w-1 h-2 rounded-full bg-current mx-auto animate-bounce" />
          </div>
        </button>
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-24 md:h-32 bg-gradient-to-t from-background to-transparent z-10" />
    </section>
  );
};

export default HeroSection;
