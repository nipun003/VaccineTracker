import { CheckCircle, Calendar, FileText, BarChart3 } from 'lucide-react';

const features = [
  {
    icon: CheckCircle,
    title: 'Vaccination Tracking',
    description: 'Keep detailed records of all vaccinations with dates, locations, and healthcare provider information.',
  },
  {
    icon: Calendar,
    title: 'Smart Reminders',
    description: 'Receive automatic reminders for upcoming vaccinations so you never miss an important appointment.',
  },
  {
    icon: FileText,
    title: 'Digital Certificates',
    description: 'Download and share official vaccination certificates instantly for school or travel requirements.',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    description: 'Healthcare professionals gain insights into vaccination coverage and compliance rates.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Powerful Features for Everyone
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Designed for both parents and healthcare professionals to simplify vaccination management
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={idx}
                className="p-8 rounded-lg border border-border bg-card hover:border-primary/20 transition-colors"
              >
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
