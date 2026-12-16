export function Arrow({ down = false }: { down?: boolean }) {
  return (
    <svg
      aria-hidden
      width="1.12em"
      height="1.12em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={down ? "M12 3v17m-8-8 8 8 8-8" : "M5 19 19 5M6 5h13v13"} />
    </svg>
  );
}
export function Spark({ className = "" }) {
  return (
    <svg aria-hidden className={className} viewBox="0 0 70 76">
      <path
        d="M36 4Q41 33 66 38Q40 42 34 72Q30 44 4 38Q30 33 36 4Z"
        stroke="#080808"
        fill="var(--lime)"
        strokeWidth="6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function Rays() {
  return (
    <svg aria-hidden viewBox="0 0 62 64" className="rays">
      <path
        d="M6 32L38 30M25 6L44 18M30 57L46 42"
        stroke="var(--lime)"
        strokeLinecap="round"
        strokeWidth="9"
      />
    </svg>
  );
}
export function HeroArt() {
  return (
    <div aria-hidden="true" className="art">
      <svg className="splash" viewBox="0 0 280 320">
        <path
          fill="var(--lime)"
          d="M0 12C110 8 73 74 174 61S260 180 143 196S102 309 0 317Z"
        />
      </svg>
      <svg className="wave" viewBox="0 0 300 160">
        <path
          fill="var(--purple)"
          d="M300 8C222 122 178 5 36 70C-24 98 2 148 64 127C177 93 228 197 300 131Z"
        />
      </svg>
      <svg className="burst sticker" viewBox="0 0 240 205">
        <path
          id="burst"
          d="M16 96L45 78 29 50 67 50 67 19 96 36 118 9 134 38 169 16 165 47 204 39 192 69 230 79 202 101 221 125 185 129 185 161 152 151 134 185 113 161 81 189 78 155 39 166 51 133 13 130 39 108Z"
          stroke="#080808"
          strokeWidth="7"
          strokeLinejoin="round"
          fill="#080808"
        />
        <use
          href="#burst"
          transform="translate(-3 -5)"
          style={{ fill: "var(--lime)" }}
        />
        <path
          d="M13 91L42 73 26 45 64 45 64 14 93 31 115 4 131 33 166 11 162 42 201 34 189 64 227 74 199 96 218 120 182 124 182 156 149 146 131 180 110 156 78 184 75 150 36 161 48 128 10 125 36 103Z"
          stroke="black"
          strokeWidth="7"
          strokeLinejoin="round"
          fill="var(--lime)"
        />
        {[97, 141].map((x) => (
          <g key={x}>
            <ellipse
              cx={x}
              cy="94"
              rx="23"
              ry="28"
              transform={`rotate(25 ${x} 94)`}
              fill="white"
              stroke="black"
              strokeWidth="6"
            />
            <g className="pupil">
              <ellipse
                cx={x + 7}
                cy="94"
                rx="10"
                ry="13"
                transform={`rotate(20 ${x + 7} 94)`}
              />
              <circle cx={x + 10} cy="90" r="3" fill="white" />
            </g>
          </g>
        ))}
      </svg>
      <svg className="lines sticker" viewBox="0 0 90 75">
        <path
          d="M28 65L9 50M47 49L32 17M70 40L75 9"
          strokeWidth="17"
          strokeLinecap="round"
          stroke="black"
        />
        <path
          d="M28 65L9 50M47 49L32 17M70 40L75 9"
          strokeWidth="7"
          strokeLinecap="round"
          stroke="var(--lime)"
        />
      </svg>
      <Spark className="twinkle" />
      <svg className="checker" viewBox="0 0 326 129" preserveAspectRatio="none">
        <defs>
          <pattern
            id="squares"
            width="76"
            height="74"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(10) skewX(-3)"
          >
            <rect width="76" height="74" fill="white" />
            <path d="M0 0H38V37H0ZM38 37H76V74H38Z" />
          </pattern>
        </defs>
        <path
          d="M3 40C56 -37 115 24 137 55C184 132 254 32 320 124L57 125Q0 124 3 40"
          fill="url(#squares)"
          stroke="#080808"
          strokeWidth="4"
        />
      </svg>
      <svg
        className="bolt sticker"
        viewBox="0 0 112 146"
        stroke="black"
        strokeWidth="7"
        strokeLinejoin="round"
      >
        <path d="M46 17L94 11 72 54 105 53 24 139 40 83 11 82Z" />
        <path
          fill="var(--purple)"
          d="M40 12L88 6 64 48 98 47 17 133 33 76 5 75Z"
        />
      </svg>
      <div className="bubble sticker">
        <svg viewBox="0 0 218 200">
          <path
            id="bubble"
            d="M68 151C22 150 7 128 8 85C9 30 37 8 115 8C184 8 205 31 205 83C205 135 180 151 109 153Q89 177 48 184Q70 162 68 151Z"
            stroke="black"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <use href="#bubble" transform="translate(5 7)" />
          <path
            d="M68 151C22 150 7 128 8 85C9 30 37 8 115 8C184 8 205 31 205 83C205 135 180 151 109 153Q89 177 48 184Q70 162 68 151Z"
            fill="white"
            stroke="black"
            strokeWidth="5"
            strokeLinejoin="round"
          />
        </svg>
        <strong>
          Design
          <br />
          Build
          <br />
          Secure
        </strong>
      </div>
      <Rays />
    </div>
  );
}
export function Illustration({ i }: { i: number }) {
  return (
    <svg
      className="illustration sticker"
      aria-hidden
      viewBox="0 0 160 140"
      fill="white"
      stroke="black"
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {
        [
          <g key="design" transform="rotate(-9 80 70)">
            <rect x="22" y="19" width="113" height="98" rx="13" fill="black" />
            <rect
              x="18"
              y="14"
              width="113"
              height="98"
              rx="12"
              fill="var(--lime)"
            />
            <path d="M18 41H131M32 28h1m12 0h1m12 0h1" />
            <path
              d="M59 58L123 87 98 93 116 116 99 128 82 103 68 121Z"
              fill="black"
            />
            <path d="M56 54L120 83 95 89 113 112 96 124 79 99 65 117Z" />
          </g>,
          <g key="build" transform="rotate(4 80 70)">
            <path
              fill="black"
              d="M36 24H134Q145 24 142 39L130 111H15L25 37Q27 24 36 24Z"
            />
            <path
              fill="var(--purple)"
              d="M34 18H128Q140 18 136 33L124 101H14L24 31Q26 18 34 18Z"
            />
            <path d="M14 101H148Q148 123 130 123H30Q10 123 14 101Z" />
            <path
              fill="none"
              d="M58 47L43 60 55 73M95 47L108 60 92 73M84 39L67 80"
            />
          </g>,
          <g key="secure" transform="rotate(7 80 70)">
            <path
              d="M85 13Q111 30 139 33Q142 106 85 132Q29 112 31 33Q59 30 85 13Z"
              fill="black"
            />
            <path
              d="M79 8Q105 25 133 28Q136 101 79 127Q23 107 25 28Q53 25 79 8Z"
              fill="var(--lime)"
            />
            <path d="M54 64L71 82 105 47" fill="none" strokeWidth="12" />
          </g>,
          <g key="grow" transform="rotate(-7 80 70)">
            <path d="M58 99Q37 87 16 125Q52 132 58 99Z" fill="var(--lime)" />
            <path d="M62 54Q25 47 11 77Q38 76 49 91L66 105Q81 113 77 132Q110 122 103 82Z" />
            <path d="M40 77Q87 5 145 15Q146 72 74 111Z" fill="black" />
            <path d="M38 72Q85 0 143 10Q144 67 72 106Z" fill="var(--purple)" />
            <circle cx="104" cy="48" r="15" />
            <path d="M33 85L59 111" />
          </g>,
        ][i]
      }
    </svg>
  );
}
