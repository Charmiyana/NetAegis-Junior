import Hero from '../components/landing/Hero';
import Features from '../components/landing/Features';
import HowItWorks from '../components/landing/HowItWorks';
import Pricing from '../components/landing/Pricing';
import Testimonials from '../components/landing/Testimonials';
import SecurityOverview from '../components/landing/SecurityOverview';
import CTA from '../components/landing/CTA';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#050810]">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <Pricing />
      <Testimonials />
      <SecurityOverview />
      <CTA />
      <Footer />
    </div>
  );
}
