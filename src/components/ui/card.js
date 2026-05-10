import { jsx as _jsx } from "react/jsx-runtime";
import { cn } from '../../lib/utils';
function Card({ className, ...props }) {
    return (_jsx("div", { className: cn('rounded-2xl border border-line bg-panel/95 shadow-card', className), ...props }));
}
function CardHeader({ className, ...props }) {
    return _jsx("div", { className: cn('flex flex-col space-y-1.5 p-5', className), ...props });
}
function CardTitle({ className, ...props }) {
    return _jsx("h3", { className: cn('text-lg font-semibold tracking-tight', className), ...props });
}
function CardDescription({ className, ...props }) {
    return _jsx("p", { className: cn('text-sm text-slate-300', className), ...props });
}
function CardContent({ className, ...props }) {
    return _jsx("div", { className: cn('p-5 pt-0', className), ...props });
}
export { Card, CardHeader, CardTitle, CardDescription, CardContent };
