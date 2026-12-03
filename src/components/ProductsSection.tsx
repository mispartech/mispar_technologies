import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { PRODUCTS } from '@/lib/products';

const ProductsSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="products" ref={sectionRef} className="section-darker py-16 md:py-20 lg:py-28" aria-labelledby="products-heading">
      <div className="container-custom relative z-10">
        <div
          className={`text-center max-w-2xl mx-auto mb-10 md:mb-14 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
        >
          <span className="inline-block px-3 md:px-4 py-1.5 rounded-full bg-cyan/10 border border-cyan/20 text-cyan text-xs md:text-sm font-medium mb-4">
            Our Products
          </span>
          <h2 id="products-heading" className="mb-3 md:mb-4 text-white">
            One company, products that solve real problems
          </h2>
          <p className="text-white/50 text-sm md:text-lg">
            Mispar Technologies builds software for organisations, teams and students across Africa.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((product, index) => {
            const Icon = product.icon;
            return (
              <article
                key={product.id}
                id={`product-${product.id}`}
                className={`glass-card card-lift flex flex-col p-6 md:p-8 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
                style={{ transitionDelay: `${150 + index * 100}ms` }}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${product.accent} flex items-center justify-center mb-5`}>
                  <Icon size={24} className="text-white" aria-hidden="true" />
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-white">{product.name}</h3>
                <p className="text-cyan-light text-sm font-medium mt-1 mb-4">{product.tagline}</p>
                <p className="text-white/50 text-sm leading-relaxed mb-5">{product.description}</p>

                <ul className="space-y-2 mb-6">
                  {product.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-white/70">
                      <CheckCircle2 size={16} className="text-cyan shrink-0 mt-0.5" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>

                {product.editions && (
                  <div className="flex flex-wrap gap-2 mb-6">
                    {product.editions.map((edition) =>
                      edition.url ? (
                        <a
                          key={edition.name}
                          href={edition.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={edition.description}
                          className="px-3 py-1 rounded-full text-xs font-medium bg-cyan/10 text-cyan border border-cyan/20 hover:bg-cyan/20 transition-colors"
                        >
                          {edition.name}
                        </a>
                      ) : (
                        <span
                          key={edition.name}
                          title={edition.description}
                          className="px-3 py-1 rounded-full text-xs font-medium bg-white/5 text-white/40 border border-white/10"
                        >
                          {edition.name} · Coming soon
                        </span>
                      ),
                    )}
                  </div>
                )}

                <a
                  href={product.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-cyan transition-colors group"
                >
                  {product.ctaLabel}
                  <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" aria-hidden="true" />
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;
