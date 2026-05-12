import Link from "next/link";

import {cn} from "@/lib/utils/class-name";

type ButtonVariant = "ghost" | "primary" | "secondary" | "tertiary";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
};

type ButtonLinkProps = {
    children: React.ReactNode;
    className?: string;
    href: string;
    variant?: ButtonVariant;
};

const variantClassName: Record<ButtonVariant, string> = {
    ghost: "button-ghost",
    primary: "button-primary",
    secondary: "button-secondary",
    tertiary: "button-tertiary",
};

export function Button({
                           className,
                           variant = "secondary",
                           ...props
                       }: ButtonProps) {
    return (
        <button
            className={cn("button-base", variantClassName[variant], className)}
            {...props}
        />
    );
}

export function ButtonLink({
                               children,
                               className,
                               href,
                               variant = "secondary",
                           }: ButtonLinkProps) {
    return (
        <Link
            className={cn("button-base", variantClassName[variant], className)}
            href={href}
        >
            {children}
        </Link>
    );
}
