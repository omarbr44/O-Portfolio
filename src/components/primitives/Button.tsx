/**
 * @module src/components/primitives/Button
 * @purpose Renders a sharp luxury editorial button or link with accessible focus states.
 * @deps react, next/link, @/src/lib/cn
 * @invariants Strictly rounded-none with fixed 1px border; never add letter-spacing to Arabic labels.
 */
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/src/lib/cn";

type ButtonVariant = "primary" | "ghost";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-white text-[#07080A] border border-white hover:bg-transparent hover:text-white font-medium",
  ghost:
    "bg-transparent text-white border border-white/35 hover:bg-white hover:text-[#07080A] font-light",
};

const BASE_CLASSES =
  "inline-flex items-center justify-center rounded-none px-9 py-2.5 text-xs md:text-[13px] tracking-normal [word-spacing:0.1em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]";

interface CommonProps {
  readonly variant?: ButtonVariant;
  readonly className?: string;
  readonly children: ReactNode;
}

type AnchorButtonProps = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps> & {
    readonly href: string;
    readonly as?: "a" | "link";
  };

type NativeButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & {
    readonly href?: never;
    readonly as?: "button";
  };

export type ButtonProps = AnchorButtonProps | NativeButtonProps;

export function Button(props: ButtonProps) {
  if (props.href !== undefined) {
    const {
      href,
      as,
      variant = "primary",
      className,
      children,
      ...rest
    } = props;
    const classes = cn(BASE_CLASSES, VARIANT_CLASSES[variant], className);
    const isInternalRoute = href.startsWith("/") && as !== "a";

    if (isInternalRoute) {
      return (
        <Link href={href} className={classes} {...rest}>
          {children}
        </Link>
      );
    }

    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }

  const {
    as,
    type = "button",
    variant = "primary",
    className,
    children,
    ...rest
  } = props;
  void as;
  const classes = cn(BASE_CLASSES, VARIANT_CLASSES[variant], className);

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
