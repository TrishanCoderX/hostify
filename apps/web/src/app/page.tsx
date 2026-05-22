import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { HeroSection } from '@/components/sections/HeroSection';
import { FoodGallerySection } from '@/components/sections/FoodGallerySection';
import { TestimonialsSection } from '@/components/sections/TestimonialsSection';
import { PricingSection } from '@/components/sections/PricingSection';
import { FAQSection } from '@/components/sections/FAQSection';

export default function HomePage() {
  return (
    <main className="relative bg-[#FAFAF8]">
      <Navbar />
      <HeroSection />
      <FoodGallerySection />
      <TestimonialsSection />
      <PricingSection />
      <FAQSection />
      <Footer />
    </main>
  );
}
