'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ActionCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  status: 'incomplete' | 'in-progress' | 'complete';
  onClick: () => void;
}

export function ActionCard({ title, description, icon: Icon, status, onClick }: ActionCardProps) {
  const statusConfig = {
    incomplete: { label: 'Not Started', color: 'bg-accent text-accent-foreground' },
    'in-progress': { label: 'In Progress', color: 'bg-primary text-primary-foreground animate-pulse-soft' },
    complete: { label: 'Complete', color: 'bg-success text-success-foreground' },
  };

  return (
    <Card
      className={cn(
        'cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-2 group',
        'border-2',
        status === 'complete' && 'border-success/50'
      )}
      onClick={onClick}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
            <Icon className="w-6 h-6 text-primary" />
          </div>
          <Badge className={cn(statusConfig[status].color, "transition-all duration-300")}>
            {statusConfig[status].label}
          </Badge>
        </div>
        <CardTitle className="font-bricolage">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center text-primary font-semibold text-sm group-hover:translate-x-2 transition-transform duration-300">
          <span>Manage</span>
          <ArrowRight className="w-4 h-4 ml-2 group-hover:ml-3 transition-all duration-300" />
        </div>
      </CardContent>
    </Card>
  );
}
