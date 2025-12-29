'use client';

import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TimelineStep {
  id: string;
  title: string;
  description: string;
  completed: boolean;
}

interface TimelineProgressProps {
  steps: TimelineStep[];
}

export function TimelineProgress({ steps }: TimelineProgressProps) {
  const completedCount = steps.filter(s => s.completed).length;
  
  return (
    <div className="w-full py-12">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bricolage font-extrabold text-center mb-12">
          Your Onboarding Journey
        </h2>
        
        <div className="relative">
          {/* Progress line */}
          <div className="absolute top-6 left-0 right-0 h-1 bg-muted rounded-full overflow-hidden" />
          <div
            className="absolute top-6 left-0 h-1 bg-success transition-all duration-700 ease-out rounded-full"
            style={{
              width: `${(completedCount / steps.length) * 100}%`,
            }}
          />

          {/* Steps */}
          <div className="relative grid grid-cols-2 md:grid-cols-4 gap-4">
            {steps.map((step, index) => (
              <div 
                key={step.id} 
                className="flex flex-col items-center animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Step circle */}
                <div
                  className={cn(
                    'w-12 h-12 rounded-full border-4 flex items-center justify-center transition-all duration-500 mb-4 hover:scale-110',
                    step.completed
                      ? 'bg-success border-success text-success-foreground shadow-lg shadow-success/30'
                      : 'bg-background border-muted text-muted-foreground hover:border-primary/50'
                  )}
                >
                  {step.completed ? (
                    <Check className="w-6 h-6 animate-scale-in" />
                  ) : (
                    <span className="font-bricolage font-bold">{index + 1}</span>
                  )}
                </div>

                {/* Step content */}
                <div className="text-center">
                  <h3
                    className={cn(
                      'font-semibold text-sm mb-1 transition-colors duration-300',
                      step.completed ? 'text-foreground' : 'text-muted-foreground'
                    )}
                  >
                    {step.title}
                  </h3>
                  <p className="text-xs text-muted-foreground hidden md:block">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
