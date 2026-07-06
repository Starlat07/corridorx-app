import logo from "@/assets/logo.png";

export function Logo({ size = 32, showText = true }: { size?: number; showText?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <img src={logo} alt="CorridorX logo" width={size} height={size} className="rounded-md" />
      {showText && (
        <span
          className="font-semibold tracking-tight"
          style={{ fontFamily: "var(--font-display)", fontSize: size * 0.6 }}
        >
          Corridor<span className="text-gradient">X</span>
        </span>
      )}
    </div>
  );
}
