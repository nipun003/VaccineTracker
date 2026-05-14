const steps = [
  {
    number: '1',
    title: 'Sign Up',
    description: 'Create an account as a parent or healthcare professional in minutes.',
  },
  {
    number: '2',
    title: 'Add Children',
    description: 'Register your children or patients with their basic health information.',
  },
  {
    number: '3',
    title: 'Track Vaccinations',
    description: 'Record vaccinations as they are administered with complete details.',
  },
  {
    number: '4',
    title: 'Get Reminders',
    description: 'Receive timely notifications about upcoming vaccination appointments.',
  },
  {
    number: '5',
    title: 'Download Certificates',
    description: 'Generate and download official vaccination certificates anytime.',
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-card">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
            How It Works
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Get started in five simple steps
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {steps.map((step, idx) => (
            <div key={idx} className="relative">
              <div className="mb-4">
                <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg">
                  {step.number}
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{step.title}</h3>
              <p className="text-muted-foreground text-sm">{step.description}</p>
              {idx < steps.length - 1 && (
                <div className="hidden md:block absolute top-6 -right-3 w-6 h-0.5 bg-border" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
