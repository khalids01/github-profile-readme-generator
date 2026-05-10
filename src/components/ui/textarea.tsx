import * as React from 'react';
import { cn } from '../../lib/utils';

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<'textarea'>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        'flex min-h-[84px] w-full rounded-xl border border-line bg-panel px-3 py-2 text-sm text-fg placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        className,
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = 'Textarea';

export { Textarea };
