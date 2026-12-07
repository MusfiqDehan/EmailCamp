'use client';

/**
 * Editorial postal-themed SVG illustrations with calm CSS animations.
 * All animations respect `@media (prefers-reduced-motion: reduce)` globally in globals.css
 * and use semantic CSS variables so they adapt seamlessly to Light and Dark themes.
 */

export function PostalDeliveryFlowSvg() {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-border bg-card p-4 shadow-xs sm:p-6">
      <svg
        viewBox="0 0 880 184"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Animated postal diagram showing an email moving from your organization through SPF and DKIM verification into a subscriber inbox"
        className="h-auto w-full"
      >
        <defs>
          <clipPath id="pdf-mini-env">
            <rect x="0" y="0" width="38" height="26" rx="5" />
          </clipPath>
          <clipPath id="pdf-sender-logo">
            <rect x="44" y="54" width="36" height="26" rx="5" />
          </clipPath>
        </defs>

        {/* Subtle dotted baseline guide */}
        <path
          d="M254 92 C 330 42, 550 42, 626 92"
          stroke="hsl(var(--border))"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          fill="none"
        />
        {/* Animated flowing blue route */}
        <path
          d="M254 92 C 330 42, 550 42, 626 92"
          stroke="hsl(var(--primary))"
          strokeWidth="2.5"
          strokeDasharray="8 8"
          fill="none"
          className="ec-svg-dash"
        />

        {/* LEFT NODE: Your organization */}
        <g>
          <rect
            x="24"
            y="34"
            width="228"
            height="116"
            rx="10"
            fill="hsl(var(--background))"
            stroke="hsl(var(--border))"
            strokeWidth="1.5"
          />
          {/* Mini airmail logo */}
          <rect x="44" y="54" width="36" height="26" rx="5" fill="hsl(var(--primary))" />
          <g clipPath="url(#pdf-sender-logo)">
            <rect x="44" y="75" width="36" height="5" fill="#FFFFFF" />
            <path d="M44 80l4-5h4l-4 5zM56 80l4-5h4l-4 5zM68 80l4-5h4l-4 5z" fill="hsl(var(--airmail-red))" />
            <path d="M50 80l4-5h4l-4 5zM62 80l4-5h4l-4 5zM74 80l4-5h4l-4 5z" fill="hsl(var(--primary))" />
          </g>
          <path
            d="M50 60l8 7 15-10"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <text
            x="92"
            y="66"
            fill="hsl(var(--foreground))"
            fontSize="14"
            fontWeight="700"
            fontFamily="var(--font-atkinson), system-ui, sans-serif"
          >
            Your organization
          </text>
          <text
            x="92"
            y="84"
            fill="hsl(var(--muted-foreground))"
            fontSize="12"
            fontFamily="var(--font-atkinson-mono), monospace"
          >
            hello@yourorg.org
          </text>

          {/* Draft ready pill */}
          <rect
            x="44"
            y="104"
            width="188"
            height="28"
            rx="6"
            fill="hsl(var(--accent))"
          />
          <text
            x="138"
            y="122"
            textAnchor="middle"
            fill="hsl(var(--accent-foreground))"
            fontSize="12"
            fontWeight="600"
            fontFamily="var(--font-atkinson), system-ui, sans-serif"
          >
            Ready · 1,240 contacts
          </text>
        </g>

        {/* CENTER CHECKPOINT: Domain verification */}
        <g transform="translate(362, 108)">
          <rect
            x="0"
            y="0"
            width="156"
            height="56"
            rx="10"
            fill="hsl(var(--background))"
            stroke="hsl(var(--success))"
            strokeWidth="1.5"
          />
          <circle cx="24" cy="28" r="10" fill="hsl(var(--success) / 0.15)" />
          <path
            d="M19 28l3.5 3.5 6.5-7"
            stroke="hsl(var(--success))"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="42"
            y="25"
            fill="hsl(var(--foreground))"
            fontSize="13"
            fontWeight="700"
            fontFamily="var(--font-atkinson), system-ui, sans-serif"
          >
            Domain verified
          </text>
          <text
            x="42"
            y="42"
            fill="hsl(var(--muted-foreground))"
            fontSize="11.5"
            fontWeight="600"
            fontFamily="var(--font-atkinson), system-ui, sans-serif"
          >
            SPF · DKIM · DMARC
          </text>
        </g>

        {/* GLIDING AIRMAIL ENVELOPE along the arc */}
        <g transform="translate(306, 56)">
          <g className="ec-svg-glide">
            <rect
              x="0"
              y="0"
              width="38"
              height="26"
              rx="5"
              fill="hsl(var(--primary))"
            />
            <g clipPath="url(#pdf-mini-env)">
              <rect x="0" y="21" width="38" height="5" fill="#FFFFFF" />
              <path d="M0 26l4-5h4l-4 5zM12 26l4-5h4l-4 5zM24 26l4-5h4l-4 5z" fill="hsl(var(--airmail-red))" />
              <path d="M6 26l4-5h4l-4 5zM18 26l4-5h4l-4 5zM30 26l4-5h4l-4 5z" fill="hsl(var(--primary))" />
            </g>
            <path
              d="M6 6l10 8 16-10"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* RIGHT NODE: Subscriber primary inbox */}
        <g>
          <rect
            x="628"
            y="34"
            width="228"
            height="116"
            rx="10"
            fill="hsl(var(--background))"
            stroke="hsl(var(--border))"
            strokeWidth="1.5"
          />
          <text
            x="648"
            y="62"
            fill="hsl(var(--foreground))"
            fontSize="14"
            fontWeight="700"
            fontFamily="var(--font-atkinson), system-ui, sans-serif"
          >
            Primary inbox
          </text>
          {/* Delivered badge with gentle bob */}
          <g className="ec-svg-bob">
            <rect
              x="756"
              y="44"
              width="82"
              height="26"
              rx="6"
              fill="hsl(var(--success) / 0.14)"
              stroke="hsl(var(--success) / 0.4)"
            />
            <path
              d="M766 57l3 3 6-6"
              stroke="hsl(var(--success))"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text
              x="780"
              y="61"
              fill="hsl(var(--success))"
              fontSize="12"
              fontWeight="700"
              fontFamily="var(--font-atkinson), system-ui, sans-serif"
            >
              Delivered
            </text>
          </g>

          {/* Clean inbox rows */}
          <rect x="648" y="80" width="188" height="12" rx="4" fill="hsl(var(--primary) / 0.18)" />
          <rect x="648" y="100" width="150" height="10" rx="4" fill="hsl(var(--muted))" />
          <rect x="648" y="118" width="112" height="10" rx="4" fill="hsl(var(--muted))" />
        </g>
      </svg>
    </div>
  );
}

export function StepContactsSvg() {
  return (
    <svg
      viewBox="0 0 260 108"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-auto w-full rounded-lg border border-border bg-card"
    >
      {/* Header bar */}
      <rect x="0" y="0" width="260" height="24" fill="hsl(var(--muted))" />
      <rect x="14" y="9" width="64" height="6" rx="3" fill="hsl(var(--muted-foreground) / 0.45)" />
      <rect x="200" y="9" width="46" height="6" rx="3" fill="hsl(var(--primary) / 0.45)" />

      {/* Contact row 1 */}
      <g className="ec-svg-highlight-1">
        <rect x="14" y="34" width="232" height="18" rx="4" fill="hsl(var(--background))" stroke="hsl(var(--border))" />
        <circle cx="26" cy="43" r="4.5" fill="hsl(var(--success))" />
        <rect x="38" y="40" width="84" height="6" rx="3" fill="hsl(var(--foreground) / 0.7)" />
        <rect x="176" y="40" width="58" height="6" rx="3" fill="hsl(var(--muted-foreground) / 0.4)" />
      </g>

      {/* Contact row 2 */}
      <g className="ec-svg-highlight-2">
        <rect x="14" y="58" width="232" height="18" rx="4" fill="hsl(var(--background))" stroke="hsl(var(--border))" />
        <circle cx="26" cy="67" r="4.5" fill="hsl(var(--success))" />
        <rect x="38" y="64" width="102" height="6" rx="3" fill="hsl(var(--foreground) / 0.7)" />
        <rect x="184" y="64" width="50" height="6" rx="3" fill="hsl(var(--muted-foreground) / 0.4)" />
      </g>

      {/* Contact row 3 */}
      <g className="ec-svg-highlight-3">
        <rect x="14" y="82" width="232" height="18" rx="4" fill="hsl(var(--background))" stroke="hsl(var(--border))" />
        <circle cx="26" cy="91" r="4.5" fill="hsl(var(--success))" />
        <rect x="38" y="88" width="76" height="6" rx="3" fill="hsl(var(--foreground) / 0.7)" />
        <rect x="172" y="88" width="62" height="6" rx="3" fill="hsl(var(--muted-foreground) / 0.4)" />
      </g>
    </svg>
  );
}

export function StepComposeSvg() {
  return (
    <svg
      viewBox="0 0 260 108"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-auto w-full rounded-lg border border-border bg-card"
    >
      {/* Top airmail accent line */}
      <rect x="0" y="0" width="260" height="4" fill="hsl(var(--primary))" />
      <rect x="18" y="0" width="16" height="4" fill="hsl(var(--airmail-red))" />
      <rect x="54" y="0" width="16" height="4" fill="hsl(var(--airmail-red))" />
      <rect x="90" y="0" width="16" height="4" fill="hsl(var(--airmail-red))" />

      {/* Subject heading */}
      <rect x="16" y="18" width="132" height="10" rx="4" fill="hsl(var(--foreground) / 0.8)" />
      {/* Postage stamp at top-right */}
      <g className="ec-svg-bob">
        <rect
          x="212"
          y="14"
          width="32"
          height="32"
          rx="5"
          fill="hsl(var(--accent))"
          stroke="hsl(var(--primary))"
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />
        <path
          d="M220 27l5 5 11-9"
          stroke="hsl(var(--primary))"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* Letter body lines */}
      <rect x="16" y="42" width="176" height="7" rx="3.5" fill="hsl(var(--muted-foreground) / 0.45)" className="ec-svg-highlight-1" />
      <rect x="16" y="56" width="224" height="7" rx="3.5" fill="hsl(var(--muted-foreground) / 0.35)" className="ec-svg-highlight-2" />
      <rect x="16" y="70" width="194" height="7" rx="3.5" fill="hsl(var(--muted-foreground) / 0.35)" className="ec-svg-highlight-3" />

      {/* CTA button inside letter */}
      <rect x="16" y="86" width="84" height="14" rx="4" fill="hsl(var(--primary))" />
    </svg>
  );
}

export function StepDeliverSvg() {
  return (
    <svg
      viewBox="0 0 260 108"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-auto w-full rounded-lg border border-border bg-card"
    >
      {/* Left side: clean delivery bars */}
      <line x1="16" y1="88" x2="152" y2="88" stroke="hsl(var(--border))" strokeWidth="1.5" />
      <rect x="26" y="34" width="26" height="54" rx="4" fill="hsl(var(--primary))" className="ec-svg-bar-1" />
      <rect x="66" y="48" width="26" height="40" rx="4" fill="hsl(var(--success))" className="ec-svg-bar-2" />
      <rect x="106" y="62" width="26" height="26" rx="4" fill="hsl(var(--info))" className="ec-svg-bar-3" />

      {/* Labels under bars */}
      <rect x="28" y="94" width="22" height="5" rx="2.5" fill="hsl(var(--muted-foreground) / 0.45)" />
      <rect x="68" y="94" width="22" height="5" rx="2.5" fill="hsl(var(--muted-foreground) / 0.45)" />
      <rect x="108" y="94" width="22" height="5" rx="2.5" fill="hsl(var(--muted-foreground) / 0.45)" />

      {/* Right side: verified outcome card */}
      <g className="ec-svg-bob">
        <rect
          x="166"
          y="22"
          width="78"
          height="64"
          rx="8"
          fill="hsl(var(--background))"
          stroke="hsl(var(--border))"
          strokeWidth="1.5"
        />
        <circle cx="205" cy="44" r="11" fill="hsl(var(--success) / 0.16)" />
        <path
          d="M199.5 44l3.5 3.5 7-7"
          stroke="hsl(var(--success))"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="182" y="64" width="46" height="7" rx="3.5" fill="hsl(var(--foreground) / 0.7)" />
      </g>
    </svg>
  );
}

export function ReadabilityPreviewSvg() {
  return (
    <svg
      viewBox="0 0 360 116"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustration showing Normal, Large, and Extra large text size options"
      className="h-auto w-full"
    >
      {/* Normal */}
      <g className="ec-svg-highlight-1">
        <rect x="4" y="10" width="108" height="96" rx="10" fill="hsl(var(--background))" stroke="hsl(var(--border))" strokeWidth="1.5" />
        <text x="58" y="58" textAnchor="middle" fill="hsl(var(--foreground))" fontSize="22" fontWeight="700" fontFamily="var(--font-atkinson), system-ui, sans-serif">
          Aa
        </text>
        <text x="58" y="86" textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="13" fontWeight="600" fontFamily="var(--font-atkinson), system-ui, sans-serif">
          Normal
        </text>
      </g>

      {/* Large */}
      <g className="ec-svg-highlight-2">
        <rect x="126" y="10" width="108" height="96" rx="10" fill="hsl(var(--background))" stroke="hsl(var(--border))" strokeWidth="1.5" />
        <text x="180" y="60" textAnchor="middle" fill="hsl(var(--foreground))" fontSize="28" fontWeight="700" fontFamily="var(--font-atkinson), system-ui, sans-serif">
          Aa
        </text>
        <text x="180" y="86" textAnchor="middle" fill="hsl(var(--muted-foreground))" fontSize="13" fontWeight="600" fontFamily="var(--font-atkinson), system-ui, sans-serif">
          Large
        </text>
      </g>

      {/* Extra large */}
      <g className="ec-svg-highlight-3">
        <rect x="248" y="10" width="108" height="96" rx="10" fill="hsl(var(--accent))" stroke="hsl(var(--primary))" strokeWidth="2" />
        <text x="302" y="62" textAnchor="middle" fill="hsl(var(--primary))" fontSize="34" fontWeight="700" fontFamily="var(--font-atkinson), system-ui, sans-serif">
          Aa
        </text>
        <text x="302" y="86" textAnchor="middle" fill="hsl(var(--accent-foreground))" fontSize="13" fontWeight="700" fontFamily="var(--font-atkinson), system-ui, sans-serif">
          Extra large
        </text>
      </g>
    </svg>
  );
}
