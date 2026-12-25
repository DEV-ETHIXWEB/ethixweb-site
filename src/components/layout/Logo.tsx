import { Link } from "@tanstack/react-router";
import { SantaHat } from "@/components/snow/SantaHat";
import logo from "@/assets/ethixweb-logo-text.webp";

/** `festive` adds the seasonal Santa hat: the header logo only. */
export function Logo({
  className = "",
  festive = false,
}: {
  className?: string;
  festive?: boolean;
}) {
  return (
    <Link
      to="/"
      className={`flex items-center group ${className}`}
      onDoubleClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      {/* Scaled as one, so the hat stays on the letter it rests on. */}
      <span className="relative block transition-transform group-hover:scale-105">
        <img
          src={logo}
          alt="Ethixweb"
          width={214}
          height={32}
          className="logo-img h-8 w-auto object-contain"
        />
        {festive && <SantaHat />}
      </span>
    </Link>
  );
}
