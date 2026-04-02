import Image from "next/image";

interface AvatarProps {
  src: string | null;
  name: string;
  size?: number;
  className?: string;
}

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function hue(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  return h;
}

export function Avatar({ src, name, size = 40, className = "" }: AvatarProps) {
  if (src) {
    return (
      <Image
        src={src}
        alt={name}
        width={size}
        height={size}
        className={`rounded-full object-cover ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  const h = hue(name);
  return (
    <div
      className={`rounded-full flex items-center justify-center font-semibold text-white select-none shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        background: `hsl(${h}, 65%, 55%)`,
        fontSize: size * 0.38,
      }}
    >
      {initials(name)}
    </div>
  );
}
