import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium',
  {
    variants: {
      variant: {
        default:  'bg-brand/15 text-brand-light',
        success:  'bg-emerald-500/12 text-emerald-400',
        warn:     'bg-amber-500/12 text-amber-400',
        danger:   'bg-red-500/12 text-red-400',
        muted:    'bg-secondary text-muted-foreground',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

// ── Progress ────────────────────────────────────────────────────────────────

interface ProgressProps {
  value:     number;  // 0-100
  variant?:  'success' | 'warn' | 'danger' | 'default';
  className?: string;
}

export function Progress({ value, variant = 'default', className }: ProgressProps) {
  const colorMap = {
    success: 'bg-emerald-500',
    warn:    'bg-amber-500',
    danger:  'bg-red-500',
    default: 'bg-brand',
  };
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-muted/30', className)}>
      <div
        className={cn('h-full rounded-full transition-all duration-700', colorMap[variant])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function ScoreProgressRow({
  label, value,
}: { label: string; value: number }) {
  const variant =
    value >= 80 ? 'success' : value >= 60 ? 'warn' : 'danger';
  return (
    <div className="mb-2.5">
      <div className="flex justify-between text-xs text-muted-foreground mb-1">
        <span>{label}</span>
        <span className="font-medium">{value}%</span>
      </div>
      <Progress value={value} variant={variant} />
    </div>
  );
}
