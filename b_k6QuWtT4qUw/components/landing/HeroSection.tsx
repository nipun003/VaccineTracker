import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function HeroSection() {
  return (
    <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden bg-gradient-to-b from-accent/5 to-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="inline-block mb-6 px-4 py-2 rounded-full bg-accent/10 border border-accent/20">
          <span className="text-sm font-medium text-accent">Vaccine Management Made Simple</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-6 text-balance">
          Keep Your Children&apos;s Vaccinations on Track
        </h1>

        <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto text-balance">
          VaccineTrack makes it easy for parents to manage vaccinations and for healthcare professionals to maintain accurate records. Get reminders, track progress, and download certificates in one place.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" asChild>
            <Link href="/auth/register">Get Started</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="#features">Learn More</Link>
          </Button>
        </div>

        <div className="mt-12 grid grid-cols-3 gap-4 max-w-2xl mx-auto text-center">
          <div>
            <div className="text-2xl font-bold text-primary">100+</div>
            <div className="text-sm text-muted-foreground">Hospitals</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-primary">10K+</div>
            <div className="text-sm text-muted-foreground">Families</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-primary">99%</div>
            <div className="text-sm text-muted-foreground">Uptime</div>
          </div>
        </div>
      </div>
    </section>
  );
}
