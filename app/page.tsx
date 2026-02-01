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
          <p className="text-base font-light text-white/80 leading-relaxed tracking-wide mb-6">
            <span className="text-white">3SixtyOne Degrees</span> is a
            software engineering company delivering bespoke solutions for the{" "}
            <span className="text-white">
              ANZ construction industry
            </span>
            .
          </p>
          <p className="text-base font-extralight text-white/60 leading-relaxed tracking-wide mb-6">
            From project management platforms to compliance tooling, our
            software is purpose-built for the unique demands of construction
            across Australia and New Zealand.
          </p>
          <p className="text-base font-extralight text-white/60 leading-relaxed tracking-wide">
            The launch is approaching — but first, the identity needs to be
            right. That&apos;s where you come in.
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
          <p className="text-sm font-extralight text-white/50 tracking-wider mb-8">
            Rank your top 3 logo choices to help shape our brand.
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
