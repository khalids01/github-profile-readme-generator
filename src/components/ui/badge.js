import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '../../lib/utils';
export function Badge({ className, ...props }) {
    return (_jsx("span", { className: cn('inline-flex items-center rounded-full border border-line bg-panel2 px-2.5 py-0.5 text-xs font-medium text-slate-200', className), ...props }));
}
