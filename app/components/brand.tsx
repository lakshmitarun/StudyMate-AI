import Image from "next/image";
import Link from "next/link";
export function Brand({
  iconOnly = false,
  linked = true,
}: {
  iconOnly?: boolean;
  linked?: boolean;
}) {
  const art = iconOnly ? (
    <Image
      src="/branding/logo-icon.svg"
      width={40}
      height={40}
      alt="StudyMate AI"
      className="official-brand-icon"
    />
  ) : (
    <>
      <Image
        src="/branding/logo-light.svg"
        width={176}
        height={48}
        alt="StudyMate AI"
        className="official-brand-light"
      />
      <Image
        src="/branding/logo-dark.svg"
        width={176}
        height={48}
        alt=""
        aria-hidden="true"
        className="official-brand-dark"
      />
      <Image
        src="/branding/logo-icon.svg"
        width={40}
        height={40}
        alt=""
        aria-hidden="true"
        className="official-brand-compact"
      />
    </>
  );
  return linked ? (
    <Link
      href="/"
      aria-label="StudyMate AI home"
      className={"official-brand" + (iconOnly ? " icon-only" : "")}
    >
      {art}
    </Link>
  ) : (
    <span
      className={"official-brand" + (iconOnly ? " icon-only" : "")}
      role="img"
      aria-label="StudyMate AI"
    >
      {art}
    </span>
  );
}
