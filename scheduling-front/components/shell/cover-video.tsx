import { COVER_VIDEO } from "@/constants/cover.constants";

export function CoverVideo() {
  return (
    <div
      aria-hidden
      className="relative h-full w-full overflow-hidden bg-brand-900"
    >
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={COVER_VIDEO.poster}
        className="absolute inset-0 h-full w-full object-cover object-bottom-left motion-reduce:hidden"
      >
        <source src={COVER_VIDEO.mp4} type="video/mp4" />
        <source src={COVER_VIDEO.webm} type="video/webm" />
      </video>
      <div
        className="absolute inset-0 hidden bg-cover bg-center motion-reduce:block"
        style={{ backgroundImage: `url(${COVER_VIDEO.poster})` }}
      />
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-24 bg-gradient-to-r from-transparent to-brand-900/40 lg:block" />
    </div>
  );
}
