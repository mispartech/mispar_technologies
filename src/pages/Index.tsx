import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import HeroSection from '@/components/HeroSection';
import FeaturesSection from '@/components/FeaturesSection';
import HowItWorksSection from '@/components/HowItWorksSection';
import SolutionsSection from '@/components/SolutionsSection';
import ProductsSection from '@/components/ProductsSection';
import RoadmapSection from '@/components/RoadmapSection';
import DemoSection from '@/components/DemoSection';
import TestimonialSection from '@/components/TestimonialSection';
import PrivacyTrustSection from '@/components/PrivacyTrustSection';
import PricingSection from '@/components/PricingSection';
import CTASection from '@/components/CTASection';
import Footer from '@/components/Footer';
import ScrollToTop from '@/components/ScrollToTop';
import DemoRequestModal from '@/components/DemoRequestModal';
import { useDjangoAuth } from '@/contexts/DjangoAuthContext';

const Index = () => {
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const navigate = useNavigate();
  const { isAuthenticated, user, isLoading } = useDjangoAuth();

  // If user lands on / with an auth hash (email confirmation redirect), 
  // or is already authenticated, redirect appropriately
  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.includes('access_token') && hash.includes('type=signup')) {
      // Email verification complete — redirect to welcome page
      navigate('/email-verified', { replace: true });
      return;
    }
  }, [navigate]);

  // Redirect authenticated users who land on home page
  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated && user) {
      const isOnboarded = user.is_onboarded === true;
      navigate(isOnboarded ? '/dashboard' : '/onboarding', { replace: true });
    }
  }, [isAuthenticated, user, isLoading, navigate]);

  // Handle hash scrolling when arriving from another page
  useEffect(() => {
    const hash = window.location.hash;
    if (hash && !hash.includes('access_token')) {
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    }
  }, []);

  useEffect(() => {
    // Update document title
    document.title = 'Mispar Technologies - AI Products for Africa';
    
    // Update meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Mispar Technologies builds AI products for Africa: Mispar Biometrics face-recognition attendance, Mailnitio agentic email customer service, and StudyBridge study-abroad matching.');
    }
  }, []);

  const openDemoModal = () => setIsDemoModalOpen(true);
  const closeDemoModal = () => setIsDemoModalOpen(false);

  return (
    <div className="min-h-screen">
      <Navbar onRequestDemo={openDemoModal} />
      <main>
        <HeroSection onRequestDemo={openDemoModal} />
        <ProductsSection />
        <FeaturesSection />
        <HowItWorksSection />
        <SolutionsSection />
        <TestimonialSection />
        <PrivacyTrustSection />
        <PricingSection />
        <RoadmapSection />
        <DemoSection />
        <CTASection onRequestDemo={openDemoModal} />
      </main>
      <Footer />
      <ScrollToTop />
      <DemoRequestModal isOpen={isDemoModalOpen} onClose={closeDemoModal} />
    </div>
  );
};

export default Index;
