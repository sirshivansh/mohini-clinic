import { BookingSheet } from '@/components/BookingSheet';
import { FaqSection } from '@/components/FaqSection';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { InstallAppBanner } from '@/components/InstallAppBanner';
import { LocationSection } from '@/components/LocationSection';
import { MobileDock } from '@/components/MobileDock';
import { ServicesSection } from '@/components/ServicesSection';
import { TrustStrip } from '@/components/TrustStrip';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-paper">
      <Header />
      <main className="flex-1">
        <Hero />
        <TrustStrip />
        <ServicesSection />
        <LocationSection />
        <FaqSection />
      </main>
      <Footer />
      <InstallAppBanner />
      <MobileDock />
      <BookingSheet />
    </div>
  );
}
