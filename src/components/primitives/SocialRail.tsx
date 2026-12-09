"use client";

/**
 * @module src/components/primitives/SocialRail
 * @purpose Renders minimal social icon links from SITE_CONTENT.socials in vertical or horizontal orientation.
 * @deps react, @phosphor-icons/react, @/src/content/site, @/src/lib/cn
 * @invariants Never hardcode social URLs or labels; use external link security attributes.
 */
import type { ComponentType } from "react";
import {
  GithubLogo,
  type IconProps,
  LinkedinLogo,
  WhatsappLogo,
} from "@phosphor-icons/react";
import { SITE_CONTENT, type SocialId } from "@/src/content/site";
import { cn } from "@/src/lib/cn";

const SOCIAL_ICONS: Record<SocialId, ComponentType<IconProps>> = {
  github: GithubLogo,
  linkedin: LinkedinLogo,
  whatsapp: WhatsappLogo,
};

interface SocialRailProps {
  readonly orientation?: "vertical" | "horizontal";
  readonly className?: string;
}

export function SocialRail({
  orientation = "vertical",
  className,
}: SocialRailProps) {
  const isVertical = orientation === "vertical";

  return (
    <div
      className={cn(
        isVertical
          ? "flex flex-col items-center"
          : "flex items-center gap-6",
        className
      )}
    >
      {isVertical && (
        <span aria-hidden="true" className="w-px h-10 bg-white/35 mb-2" />
      )}

      <div
        className={cn(
          isVertical
            ? "flex flex-col items-center gap-4"
            : "flex items-center gap-6"
        )}
      >
        {SITE_CONTENT.socials.map((social) => {
          const Icon = SOCIAL_ICONS[social.id];
          return (
            <a
              key={social.id}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.ariaLabel}
              className="w-9 h-9 inline-flex items-center justify-center text-white/70 hover:text-white hover:-translate-y-0.5 transition-[color,transform] duration-300 motion-reduce:transition-colors motion-reduce:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]"
            >
              <Icon size={20} weight="fill" aria-hidden="true" />
            </a>
          );
        })}
      </div>
    </div>
  );
}
