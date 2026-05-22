import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { PricingSection } from '@/components/sections/PricingSection';
import { FAQSection } from '@/components/sections/FAQSection';

export const metadata = { title: 'Pricing — HOSTIFY' };

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#0A0A0B]">
      <Navbar />
      <div className="pt-24">
        <PricingSection />
        <FAQSection />
      </div>
      <Footer />
    </div>
  );
}
