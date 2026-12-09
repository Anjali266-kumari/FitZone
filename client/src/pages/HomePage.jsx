import PublicLayout from '../layouts/PublicLayout';
import HeroSection from '../components/home/HeroSection';
import AboutSection from '../components/home/AboutSection';
import ServicesSection from '../components/home/ServicesSection';
import WhyChooseSection from '../components/home/WhyChooseSection';
import MembershipPlansSection from '../components/home/MembershipPlansSection';
import TestimonialsSection from '../components/home/TestimonialsSection';
import ContactSection from '../components/home/ContactSection';

export default function HomePage() {
  return (
    <PublicLayout>
      <HeroSection />
      <AboutSection />
      <ServicesSection />
      <WhyChooseSection />
      <MembershipPlansSection />
      <TestimonialsSection />
      <ContactSection />
    </PublicLayout>
  );
}
