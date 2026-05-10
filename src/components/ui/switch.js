import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '../../lib/utils';
export function Switch({ checked, onCheckedChange, ...props }) {
    return (_jsx("button", { type: "button", role: "switch", "aria-checked": checked, className: cn('relative h-6 w-11 rounded-full border transition', checked ? 'border-accent bg-accent' : 'border-line bg-panel2'), onClick: () => onCheckedChange(!checked), ...props, children: _jsx("span", { className: cn('absolute top-0.5 h-5 w-5 rounded-full bg-white transition', checked ? 'left-5' : 'left-0.5') }) }));
}
