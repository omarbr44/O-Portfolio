"use client";

/**
 * @module src/components/primitives/Button
 * @purpose Renders luxury editorial buttons and links including the RTL edge-wipe variant.
 * @deps react, next/link, @phosphor-icons/react, @/src/lib/cn
 * @invariants Strictly rounded-none; animate only transform and opacity; never add letter-spacing to Arabic labels.
 */
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react";
import { cn } from "@/src/lib/cn";

type ButtonVariant = "primary" | "ghost" | "editorial-wipe";

const VARIANT_CLASSES: Record<Exclude<ButtonVariant, "editorial-wipe">, string> = {
  primary:
    "bg-white text-[#07080A] border border-white hover:bg-transparent hover:text-white font-medium",
  ghost:
    "bg-transparent text-white border border-white/35 hover:bg-white hover:text-[#07080A] font-light",
};

const BASE_CLASSES =
  "inline-flex items-center justify-center rounded-none px-9 py-2.5 text-xs md:text-[13px] tracking-normal [word-spacing:0.1em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]";

const EDITORIAL_WIPE_CLASSES =
  "group relative inline-flex items-center justify-between gap-5 overflow-hidden rounded-none bg-transparent ps-6 pe-7 py-3 text-xs md:text-[13px] font-light tracking-normal text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]";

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

function renderContent(variant: ButtonVariant, children: ReactNode) {
  if (variant !== "editorial-wipe") return children;

  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 start-0 w-[2px] bg-white transition-colors duration-300"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-white origin-right scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none group-hover:scale-x-100 group-focus-visible:scale-x-100"
      />
      <span className="relative z-10 inline-flex w-full items-center justify-between gap-5 text-white transition-colors duration-300 group-hover:text-[#07080A] group-focus-visible:text-[#07080A]">
        <span>{children}</span>
        <ArrowLeft
          size={16}
          weight="bold"
          aria-hidden="true"
          className="transition-transform duration-300 motion-reduce:transition-none group-hover:-translate-x-1 group-hover:motion-reduce:translate-x-0"
        />
      </span>
    </>
  );
}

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
    const classes =
      variant === "editorial-wipe"
        ? cn(EDITORIAL_WIPE_CLASSES, className)
        : cn(BASE_CLASSES, VARIANT_CLASSES[variant], className);
    const isInternalRoute = href.startsWith("/") && as !== "a";
    const content = renderContent(variant, children);

    if (isInternalRoute) {
      return (
        <Link href={href} className={classes} {...rest}>
          {content}
        </Link>
      );
    }

    return (
      <a href={href} className={classes} {...rest}>
        {content}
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
  const classes =
    variant === "editorial-wipe"
      ? cn(EDITORIAL_WIPE_CLASSES, className)
      : cn(BASE_CLASSES, VARIANT_CLASSES[variant], className);

  return (
    <button type={type} className={classes} {...rest}>
      {renderContent(variant, children)}
    </button>
  );
}
