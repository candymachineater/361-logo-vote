import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="max-w-2xl mx-auto px-6 py-20 text-center">
        {/* Logo */}
        <div className="animate-fadeIn">
          <h1 className="text-7xl md:text-8xl font-extralight text-white tracking-tight mb-8">
            361°
          </h1>
          <div className="w-16 h-px bg-white/15 mx-auto mb-10" />
        </div>

        {/* About */}
        <div
          className="animate-fadeIn mb-16"
          style={{ animationDelay: "200ms" }}
        >
          <p className="text-base font-extralight text-white/50 leading-relaxed tracking-wide mb-6">
            We&apos;re <span className="text-white/70">3SixtyOne Degrees</span>{" "}
            — a software engineering company building bespoke solutions for the{" "}
            <span className="text-white/70">
              ANZ construction industry
            </span>
            .
          </p>
          <p className="text-base font-extralight text-white/35 leading-relaxed tracking-wide mb-6">
            From project management platforms to compliance tools, we&apos;re
            creating software that understands the unique challenges of
            construction in Australia and New Zealand.
          </p>
          <p className="text-base font-extralight text-white/35 leading-relaxed tracking-wide">
            We&apos;re getting ready to launch — but first, we need to settle on
            our identity. That&apos;s where you come in.
          </p>
        </div>

        {/* Divider */}
        <div
          className="animate-fadeIn mb-12"
          style={{ animationDelay: "400ms" }}
        >
          <div className="w-8 h-px bg-white/10 mx-auto" />
        </div>

        {/* Call to action */}
        <div
          className="animate-fadeIn"
          style={{ animationDelay: "500ms" }}
        >
          <p className="text-sm font-extralight text-white/30 tracking-wider mb-8">
            Help us choose our logo by ranking your top 3 favourites.
          </p>
          <Link
            href="/vote"
            className="inline-block px-10 py-3.5 bg-white text-black rounded-full font-light text-sm tracking-wide hover:bg-white/90 transition-all duration-300 hover:shadow-[0_0_30px_rgba(255,255,255,0.12)]"
          >
            Vote Now
          </Link>
        </div>
      </div>
    </main>
  );
}
