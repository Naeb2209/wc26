// Lớp hoạ tiết nền cho hero của từng sự kiện.
//
// Toàn bộ là SVG + span tĩnh (server component), chuyển động do CSS ở globals.css
// lo — không JS, và tự tắt khi máy bật "giảm chuyển động".

function Sky({ stars = 26 }) {
  return (
    <>
      {Array.from({ length: stars }, (_, i) => {
        const left = (i * 37) % 100;
        const top = (i * 53) % 62;
        const size = 1 + ((i * 7) % 3) * 0.6;
        return (
          <span
            key={i}
            className="ev-star"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: `${size}px`,
              height: `${size}px`,
              animationDelay: `${(i % 9) * 0.4}s`,
            }}
          />
        );
      })}
    </>
  );
}

function Lantern({ left, top, scale, delay, hue }) {
  return (
    <div className="ev-lantern" style={{ left, top, "--ev-lantern-scale": scale, animationDelay: `${delay}s` }}>
      <svg width="46" height="96" viewBox="0 0 46 96" fill="none" aria-hidden="true">
        <line x1="23" y1="0" x2="23" y2="16" stroke="#e8a33d" strokeWidth="1.4" opacity="0.7" />
        <rect x="13" y="14" width="20" height="5" rx="2" fill="#8a5a1c" />
        <ellipse cx="23" cy="42" rx="16" ry="23" fill={hue} />
        <path d="M23 19v46" stroke="#fff3d6" strokeWidth="0.8" opacity="0.45" />
        <path d="M12 42h22" stroke="#fff3d6" strokeWidth="0.8" opacity="0.3" />
        <rect x="13" y="63" width="20" height="5" rx="2" fill="#8a5a1c" />
        <path d="M18 68l1 14M23 68v16M28 68l-1 14" stroke="#e8a33d" strokeWidth="1.2" opacity="0.75" />
      </svg>
    </div>
  );
}

function LanternScene() {
  return (
    <>
      <Sky stars={30} />
      {/* Trăng rằm */}
      <div className="ev-moon">
        <svg width="150" height="150" viewBox="0 0 150 150" fill="none" aria-hidden="true">
          <circle cx="75" cy="75" r="46" fill="#ffe9b0" />
          <circle cx="75" cy="75" r="46" fill="url(#moonGlow)" />
          <circle cx="62" cy="66" r="7" fill="#f0d79a" opacity="0.7" />
          <circle cx="88" cy="84" r="5" fill="#f0d79a" opacity="0.6" />
          <circle cx="83" cy="59" r="3.5" fill="#f0d79a" opacity="0.55" />
          <defs>
            <radialGradient id="moonGlow" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0.7" stopColor="#ffe9b0" stopOpacity="0" />
              <stop offset="1" stopColor="#ffd27a" stopOpacity="0.55" />
            </radialGradient>
          </defs>
        </svg>
      </div>
      <Lantern left="5%" top="-8%" scale={1} delay={0} hue="#d8442f" />
      <Lantern left="17%" top="-16%" scale={0.72} delay={1.1} hue="#e8622f" />
      <Lantern left="76%" top="-12%" scale={0.85} delay={0.6} hue="#d8442f" />
      <Lantern left="88%" top="-4%" scale={0.62} delay={1.6} hue="#e8a33d" />
      {/* Mái ngói cách điệu ở chân hero */}
      <svg className="ev-baseline" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M0 90V58c60-10 120-10 180 0s120 10 180 0 120-10 180 0 120 10 180 0 120-10 180 0 120 10 180 0v32z"
          fill="#0f0a1f"
          opacity="0.55"
        />
      </svg>
    </>
  );
}

// --- Giáng sinh: kiểu vẽ nét theo bộ minh hoạ "Christmas Dolty" (nền kem, đỏ, vàng kim,
// nét nâu). Dây châu treo mép trên, bông tuyết + dấu sao vẽ nét rơi chậm, đồi tuyết viền nâu.

const INK = "#3a2424";

// Bông tuyết vẽ nét: 3 trục + nhánh nhỏ ở đầu mỗi trục.
function DoodleFlake({ color }) {
  return (
    <svg viewBox="-12 -12 24 24" fill="none" aria-hidden="true">
      <g stroke={color} strokeWidth="1.6" strokeLinecap="round">
        {[0, 60, 120].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M0 -10V10M-3 -8l3 3 3-3M-3 8l3-3 3 3" />
          </g>
        ))}
      </g>
    </svg>
  );
}

// Dấu sao 8 tia mảnh như trong hình.
function DoodleSpark({ color }) {
  return (
    <svg viewBox="-10 -10 20 20" fill="none" aria-hidden="true">
      <path d="M0-9V9M-9 0H9M-6-6l12 12M6-6L-6 6" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

// Dây châu võng ngang mép trên hero: dây nâu + quả châu đỏ/vàng viền nâu.
function OrnamentGarland() {
  const yAt = (x) => 6 + 26 * Math.sin((x / 1200) * Math.PI * 3) ** 2;
  let rope = `M0 ${yAt(0)}`;
  for (let x = 20; x <= 1200; x += 20) rope += `L${x} ${yAt(x).toFixed(1)}`;
  const balls = [];
  for (let x = 70, i = 0; x < 1200; x += 130, i++) {
    const y = yAt(x);
    const len = 10 + (i % 3) * 8;
    const fill = ["#c8102e", "#e0b25a", "#ffffff"][i % 3];
    const r = 9 + (i % 2) * 3;
    balls.push(
      <g key={x} className="ev-bauble" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${(i % 5) * -0.9}s` }}>
        <path d={`M${x} ${y}v${len}`} stroke={INK} strokeWidth="1.2" />
        <rect x={x - 3.5} y={y + len - 1} width="7" height="5" rx="1" fill="#e0b25a" stroke={INK} strokeWidth="1.1" />
        <circle cx={x} cy={y + len + 4 + r} r={r} fill={fill} stroke={INK} strokeWidth="1.4" />
        <path
          d={`M${x - r * 0.55} ${y + len + 4 + r * 0.7}q${r * 0.55} ${r * 0.5} ${r * 1.1} 0`}
          stroke={fill === "#ffffff" ? "#c8102e" : "#ffffff"}
          strokeWidth="1.2"
          fill="none"
          opacity="0.85"
        />
      </g>
    );
  }
  return (
    <svg className="ev-garland" viewBox="0 0 1200 90" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <path d={rope} stroke={INK} strokeWidth="1.4" fill="none" />
      {balls}
    </svg>
  );
}

function SnowScene() {
  return (
    <>
      <OrnamentGarland />
      {Array.from({ length: 22 }, (_, i) => {
        const size = 10 + ((i * 5) % 4) * 3;
        const spark = i % 3 === 1;
        return (
          <span
            key={i}
            className="ev-flake ev-flake--doodle"
            style={{
              left: `${(i * 29 + 4) % 100}%`,
              width: `${size}px`,
              height: `${size}px`,
              animationDelay: `${(i % 11) * -1.4}s`,
              animationDuration: `${13 + (i % 6) * 2}s`,
              opacity: 0.55 + (i % 3) * 0.15,
            }}
          >
            {spark ? <DoodleSpark color="#d9a441" /> : <DoodleFlake color="#c8102e" />}
          </span>
        );
      })}
      <svg className="ev-baseline ev-baseline--short" viewBox="0 0 1200 110" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 110V72c120-20 240-20 380 0s280 22 420 2 260-22 400-4v40z" fill="#ffffff" />
        <path d="M0 72c120-20 240-20 380 0s280 22 420 2 260-22 400-4" stroke={INK} strokeWidth="1.4" fill="none" vectorEffect="non-scaling-stroke" />
        <path d="M0 110V92c160-14 320-10 500 2s360 10 700-4v20z" fill="#f3e7d6" />
      </svg>
    </>
  );
}

function Cloud({ top, delay, scale }) {
  return (
    <span className="ev-cloud" style={{ top, animationDelay: `${delay}s`, "--ev-cloud-scale": scale }}>
      <svg width="150" height="46" viewBox="0 0 150 46" fill="none" aria-hidden="true">
        <path
          d="M22 44c-12 0-22-8-22-18S10 8 22 8c4-5 11-8 18-8 12 0 22 8 24 18 3-2 7-3 11-3 11 0 20 8 20 18s-9 11-20 11z"
          fill="#ffffff"
          opacity="0.4"
        />
      </svg>
    </span>
  );
}

function MountainScene() {
  return (
    <>
      <div className="ev-sun" />
      {[0, 1, 2].map((i) => (
        <Cloud key={i} top={`${14 + i * 16}%`} delay={i * -9} scale={1 - i * 0.2} />
      ))}
      <svg className="ev-baseline" viewBox="0 0 1200 190" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 190l260-140 150 82 190-116 210 128 190-84 200 130z" fill="#0b2b34" opacity="0.35" />
        <path d="M0 190l200-96 180 60 220-84 200 96 180-52 220 76z" fill="#0b2b34" opacity="0.55" />
        <path d="M0 190l300-70 260 44 300-58 340 84z" fill="#07202a" opacity="0.8" />
      </svg>
    </>
  );
}

function BeachScene() {
  return (
    <>
      <div className="ev-sun ev-sun--warm" />
      {[0, 1].map((i) => (
        <Cloud key={i} top={`${16 + i * 18}%`} delay={i * -11} scale={0.9 - i * 0.25} />
      ))}
      <div className="ev-waves" aria-hidden="true">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="M0 60c100 26 200 26 300 0s200-26 300 0 200 26 300 0 200-26 300 0v60H0z" fill="#8fd6e8" opacity="0.35" />
        </svg>
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none">
          <path d="M0 76c100 24 200 24 300 0s200-24 300 0 200 24 300 0 200-24 300 0v44H0z" fill="#f5e6c8" opacity="0.55" />
        </svg>
      </div>
    </>
  );
}

function PetalScene() {
  return (
    <>
      {Array.from({ length: 20 }, (_, i) => (
        <span
          key={i}
          className="ev-petal"
          style={{
            left: `${(i * 41) % 100}%`,
            animationDelay: `${(i % 8) * 1.3}s`,
            animationDuration: `${11 + (i % 5) * 2}s`,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M7 0c3 3.5 4.5 6 4.5 8.2A4.6 4.6 0 0 1 7 13a4.6 4.6 0 0 1-4.5-4.8C2.5 6 4 3.5 7 0z" fill="#e79ab5" opacity="0.85" />
          </svg>
        </span>
      ))}
      <svg className="ev-baseline" viewBox="0 0 1200 110" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 110V70c120 22 220-8 340 6s240 20 360-4 260-16 500 8v30z" fill="#b8436a" opacity="0.1" />
      </svg>
    </>
  );
}

function ConfettiScene() {
  const colors = ["#6b4a86", "#e8a33d", "#c8102e", "#2f8f7a", "#3b7dd8"];
  return (
    <>
      {Array.from({ length: 28 }, (_, i) => (
        <span
          key={i}
          className="ev-confetti"
          style={{
            left: `${(i * 31) % 100}%`,
            background: colors[i % colors.length],
            animationDelay: `${(i % 9) * 0.8}s`,
            animationDuration: `${7 + (i % 5) * 1.4}s`,
            width: i % 3 === 0 ? "5px" : "7px",
            height: i % 3 === 0 ? "9px" : "5px",
          }}
        />
      ))}
    </>
  );
}

// --- Hội thao TMA: đèn sân khấu + dụng cụ các bộ môn bay lơ lửng ---

// Mỗi bộ môn một hình nhỏ, vẽ tay cho nhẹ (không dùng icon font trong lớp nền).
const KIT = {
  shuttle: (
    <>
      <path d="M12 26c-4-3-5-8-4-13l8 5z" fill="#ffffff" opacity="0.92" />
      <path d="M20 18l-8-5c3-4 8-6 13-5z" fill="#ffffff" opacity="0.7" />
      <circle cx="21" cy="24" r="5" fill="#ffd400" />
    </>
  ),
  ball: (
    <>
      <circle cx="16" cy="16" r="10" fill="#ffd400" />
      <path d="M8 12c6 1 10 5 12 11M12 7c5 3 8 8 9 14" stroke="#e0a800" strokeWidth="1.2" fill="none" opacity="0.7" />
    </>
  ),
  dart: (
    <>
      <circle cx="16" cy="16" r="11" fill="#ffffff" opacity="0.9" />
      <circle cx="16" cy="16" r="7" fill="#12b34a" />
      <circle cx="16" cy="16" r="3" fill="#c8102e" />
    </>
  ),
  chess: (
    <>
      <path d="M11 26h10l-1.5-8h-7z" fill="#ffffff" opacity="0.92" />
      <circle cx="16" cy="13" r="5" fill="#ffffff" opacity="0.92" />
      <rect x="9" y="25" width="14" height="3" rx="1.5" fill="#29b3f0" />
    </>
  ),
  note: (
    <>
      <path d="M13 24V9l10-2v13" stroke="#ffffff" strokeWidth="2" fill="none" opacity="0.92" />
      <circle cx="11" cy="24" r="3.5" fill="#12b34a" />
      <circle cx="21" cy="21" r="3.5" fill="#12b34a" />
    </>
  ),
};

function Kit({ shape, left, top, scale, delay }) {
  return (
    <div className="ev-kit" style={{ left, top, "--ev-kit-scale": scale, animationDelay: `${delay}s` }}>
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        {KIT[shape]}
      </svg>
    </div>
  );
}

function FestivalScene() {
  const colors = ["#ffd400", "#12b34a", "#29b3f0", "#ffffff"];
  return (
    <>
      {/* Hai luồng đèn sân khấu quét chéo phía sau tiêu đề */}
      <div className="ev-beam ev-beam--left" />
      <div className="ev-beam ev-beam--right" />

      <Kit shape="shuttle" left="63%" top="14%" scale={1.1} delay={0} />
      <Kit shape="ball" left="88%" top="26%" scale={0.8} delay={1.4} />
      <Kit shape="dart" left="74%" top="52%" scale={1} delay={0.7} />
      <Kit shape="chess" left="93%" top="66%" scale={0.9} delay={2.1} />
      <Kit shape="note" left="64%" top="74%" scale={0.85} delay={1.1} />

      {Array.from({ length: 18 }, (_, i) => (
        <span
          key={i}
          className="ev-confetti"
          style={{
            left: `${(i * 43) % 100}%`,
            background: colors[i % colors.length],
            animationDelay: `${(i % 7) * 0.9}s`,
            animationDuration: `${8 + (i % 4) * 1.5}s`,
            width: i % 3 === 0 ? "4px" : "7px",
            height: i % 3 === 0 ? "10px" : "4px",
          }}
        />
      ))}

      {/* Chân hero: vạch sân xanh lá kiểu poster */}
      <svg className="ev-baseline" viewBox="0 0 1200 110" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 110V64c180 26 360 26 600 6s420-26 600-6v46z" fill="#12b34a" opacity="0.35" />
        <path d="M0 110V82c200 20 380 16 600 0s420-20 600-2v30z" fill="#0a8f3a" opacity="0.4" />
        <path d="M0 96c200 18 380 14 600 -2s420-18 600 0" stroke="#ffffff" strokeWidth="2" fill="none" opacity="0.35" />
      </svg>
    </>
  );
}

// --- Tết: cành mai vàng, đèn lồng đỏ, bao lì xì, pháo hoa, cánh mai rơi ---

// Một bông mai 5 cánh, vẽ quanh gốc (0,0) rồi dời tới (x,y).
function Blossom({ x, y, r, turn = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse
          key={a}
          cx="0"
          cy={-r * 0.55}
          rx={r * 0.42}
          ry={r * 0.56}
          transform={`rotate(${a})`}
          fill="#ffcf33"
          stroke="#3f2415"
          strokeWidth="1.1"
        />
      ))}
      {/* Viền nâu đậm cùng kiểu hoạt hình với mèo múa lân / đầu lân (bộ Vecteezy). */}
      <circle r={r * 0.24} fill="#e07b10" stroke="#3f2415" strokeWidth="0.9" />
      {[20, 92, 164, 236, 308].map((a) => (
        <circle key={a} cx={Math.cos((a * Math.PI) / 180) * r * 0.36} cy={Math.sin((a * Math.PI) / 180) * r * 0.36} r={r * 0.07} fill="#a64b06" />
      ))}
    </g>
  );
}

const MAI_BLOSSOMS = [
  [300, 30, 12, 10], [262, 50, 10, 40], [228, 72, 13, 5], [194, 90, 11, 30],
  [158, 106, 12, 15], [118, 122, 9, 50], [84, 134, 10, 20], [268, 86, 10, 60],
  [252, 118, 11, 25], [234, 150, 9, 45], [188, 44, 10, 35], [166, 132, 10, 12],
  [148, 164, 9, 55], [214, 168, 8, 18],
];
const MAI_BUDS = [[58, 146], [170, 30], [222, 172], [140, 176], [280, 64], [100, 126]];

function MaiBranch() {
  return (
    <div className="ev-mai">
      <svg viewBox="0 0 360 200" fill="none" aria-hidden="true">
        <g stroke="#4a2615" strokeLinecap="round">
          <path d="M360 16C318 26 282 40 246 60" strokeWidth="7" />
          <path d="M246 60C210 80 176 98 140 112" strokeWidth="5" />
          <path d="M140 112C112 122 86 132 58 146" strokeWidth="3" />
          <path d="M282 40C272 68 262 96 250 122" strokeWidth="3.5" />
          <path d="M250 122C244 140 236 156 222 170" strokeWidth="2" />
          <path d="M210 80C200 60 188 44 170 30" strokeWidth="3" />
          <path d="M176 98C170 126 160 150 142 174" strokeWidth="2.5" />
        </g>
        {MAI_BUDS.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3.6" fill="#f5b52a" stroke="#3f2415" strokeWidth="1.1" />
        ))}
        {MAI_BLOSSOMS.map(([x, y, r, t]) => (
          <Blossom key={`${x}-${y}`} x={x} y={y} r={r} turn={t} />
        ))}
      </svg>
    </div>
  );
}

function RedLantern({ left, top, scale, delay }) {
  return (
    <div className="ev-lantern ev-lantern--tet" style={{ left, top, "--ev-lantern-scale": scale, animationDelay: `${delay}s` }}>
      <svg width="52" height="104" viewBox="0 0 52 104" fill="none" aria-hidden="true">
        <line x1="26" y1="0" x2="26" y2="18" stroke="#f2c14e" strokeWidth="1.4" opacity="0.8" />
        <rect x="16" y="16" width="20" height="6" rx="2" fill="#f2c14e" />
        <ellipse cx="26" cy="44" rx="22" ry="22" fill="#e0262f" />
        <ellipse cx="26" cy="44" rx="11" ry="22" stroke="#ffd36b" strokeWidth="0.9" opacity="0.55" />
        <path d="M26 22v44" stroke="#ffd36b" strokeWidth="0.9" opacity="0.55" />
        <path d="M5 38h42M5 50h42" stroke="#ffd36b" strokeWidth="0.9" opacity="0.35" />
        <rect x="16" y="64" width="20" height="6" rx="2" fill="#f2c14e" />
        <circle cx="26" cy="74" r="2.4" fill="#f2c14e" />
        <path d="M21 76l1 22M26 76v26M31 76l-1 22" stroke="#e0262f" strokeWidth="1.6" />
      </svg>
    </div>
  );
}

function LiXi({ left, top, scale, delay, tilt }) {
  return (
    <div className="ev-kit ev-lixi" style={{ left, top, "--ev-kit-scale": scale, animationDelay: `${delay}s`, rotate: `${tilt}deg` }}>
      <svg width="30" height="40" viewBox="0 0 30 40" fill="none" aria-hidden="true">
        <rect x="1" y="1" width="28" height="38" rx="3" fill="#e0262f" stroke="#f2c14e" strokeWidth="1.4" />
        <path d="M1.5 4l13.5 11L28.5 4" stroke="#f2c14e" strokeWidth="1.2" opacity="0.8" />
        <circle cx="15" cy="24" r="6" fill="#f2c14e" />
        <rect x="12.5" y="21.5" width="5" height="5" rx="0.6" fill="#e0262f" transform="rotate(45 15 24)" />
      </svg>
    </div>
  );
}

function Firework({ left, top, size, delay, color }) {
  return (
    <div className="ev-firework" style={{ left, top, width: size, height: size, animationDelay: `${delay}s` }}>
      <svg viewBox="-50 -50 100 100" fill="none" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2;
          const c = Math.cos(a);
          const s = Math.sin(a);
          return (
            <g key={i}>
              <line x1={c * 14} y1={s * 14} x2={c * 38} y2={s * 38} stroke={color} strokeWidth="2.2" strokeLinecap="round" />
              <circle cx={c * 45} cy={s * 45} r="2.4" fill={color} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// Dải "mây" bán nguyệt nối nhau — hoa văn hay gặp trên thiệp/câu đối Tết.
function cloudRow(y, r, count) {
  let d = `M0 110V${y}`;
  for (let i = 0; i < count; i++) d += `a${r} ${r} 0 0 1 ${r * 2} 0`;
  return `${d}V110z`;
}

// Vị trí đèn lồng ảnh (theme.art.lanterns): treo từ mép trên, tránh cột chữ bên trái và
// hình minh hoạ lớn ở góc phải.
const LANTERN_SPOTS = [
  { left: "2.5%", height: 92, delay: 0.4 },
  { left: "54%", height: 118, delay: 0 },
  { left: "63%", height: 86, delay: 1.3 },
  { left: "46%", height: 74, delay: 2.1 },
];

// Hero căn giữa (TetLayout): chữ ở giữa nên đèn dạt ra hai mép.
const LANTERN_SPOTS_CENTER = [
  { left: "3%", height: 112, delay: 0.4 },
  { left: "12%", height: 84, delay: 1.6 },
  { left: "84%", height: 84, delay: 0.9 },
  { left: "92.5%", height: 112, delay: 0 },
];

function TetScene({ art, variant }) {
  const lanterns = art?.lanterns;
  const center = variant === "center";
  const spots = center ? LANTERN_SPOTS_CENTER : LANTERN_SPOTS;
  return (
    <>
      <Firework left={center ? "22%" : "62%"} top="2%" size="84px" delay={0} color="#ffd36b" />
      <Firework left="84%" top="40%" size="70px" delay={1.6} color="#ff9aa8" />
      <Firework left={center ? "70%" : "74%"} top="-6%" size="60px" delay={2.9} color="#fff0c2" />

      <MaiBranch />
      {center ? (
        <div className="ev-mai-mirror">
          <MaiBranch />
        </div>
      ) : null}

      {lanterns?.length ? (
        lanterns.slice(0, spots.length).map((src, i) => {
          const s = spots[i];
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src}
              alt=""
              className="ev-lantern-img"
              style={{ left: s.left, height: `${s.height}px`, animationDelay: `${s.delay}s` }}
            />
          );
        })
      ) : (
        <>
          <RedLantern left="4%" top="-12%" scale={0.8} delay={0.4} />
          <RedLantern left="72%" top="-10%" scale={0.95} delay={0} />
          <RedLantern left="86%" top="-4%" scale={0.7} delay={1.3} />
        </>
      )}

      {/* Có hình minh hoạ lớn (vd mèo tung lì xì) thì thôi bao lì xì SVG cho đỡ rối. */}
      {art?.hero ? null : (
        <>
          <LiXi left="76%" top="46%" scale={1} delay={0.5} tilt={-12} />
          <LiXi left="93%" top="34%" scale={0.85} delay={1.8} tilt={14} />
        </>
      )}

      {Array.from({ length: 16 }, (_, i) => (
        <span
          key={i}
          className="ev-petal"
          style={{
            left: `${(i * 37 + 11) % 100}%`,
            animationDelay: `${(i % 8) * 1.2}s`,
            animationDuration: `${10 + (i % 5) * 1.8}s`,
          }}
        >
          <svg width="12" height="12" viewBox="0 0 14 14" aria-hidden="true">
            <ellipse cx="7" cy="7" rx="4.2" ry="6" fill="#ffcf33" opacity="0.9" />
          </svg>
        </span>
      ))}

      <svg className="ev-baseline ev-baseline--short" viewBox="0 0 1200 110" preserveAspectRatio="none" aria-hidden="true">
        <path d={cloudRow(78, 30, 20)} fill="#f2c14e" opacity="0.16" />
        <path d={cloudRow(96, 20, 30)} fill="#3a0508" opacity="0.45" />
      </svg>
    </>
  );
}

// --- Tất niên: đốm sáng vàng bay lên, hai ly champagne cụng nhau, pháo vàng ---

function Bokeh({ count = 18, color = "255, 220, 140" }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const size = 10 + ((i * 7) % 5) * 7;
        return (
          <span
            key={i}
            className="ev-bokeh"
            style={{
              left: `${(i * 23 + 5) % 100}%`,
              width: `${size}px`,
              height: `${size}px`,
              background: `radial-gradient(circle, rgba(${color}, 0.7) 0%, rgba(${color}, 0) 70%)`,
              animationDelay: `${(i % 9) * -1.7}s`,
              animationDuration: `${12 + (i % 5) * 2.4}s`,
            }}
          />
        );
      })}
    </>
  );
}

function Flute({ x, tilt }) {
  return (
    <g transform={`rotate(${tilt} ${x} 100)`}>
      <path d={`M${x - 11} 8h22c0 24-4 36-11 38-7-2-11-14-11-38z`} fill="#fff3cf" opacity="0.18" stroke="#f3d58a" strokeWidth="1.4" />
      <path d={`M${x - 9.5} 18h19c-1 16-4 25-9.5 27-5.5-2-8.5-11-9.5-27z`} fill="#f2c14e" opacity="0.85" />
      <circle cx={x - 3} cy="28" r="1.3" fill="#fff6dc" />
      <circle cx={x + 2} cy="35" r="1" fill="#fff6dc" />
      <path d={`M${x} 46v46`} stroke="#f3d58a" strokeWidth="1.8" />
      <ellipse cx={x} cy="94" rx="12" ry="3" fill="#f3d58a" />
    </g>
  );
}

function GalaScene() {
  return (
    <>
      <Sky stars={22} />
      <Bokeh />
      <Firework left="60%" top="4%" size="80px" delay={0.3} color="#f3d58a" />
      <Firework left="88%" top="52%" size="60px" delay={2.2} color="#ffffff" />
      <div className="ev-glasses">
        <svg viewBox="0 0 120 110" fill="none" aria-hidden="true">
          <Flute x={44} tilt={-14} />
          <Flute x={76} tilt={14} />
          <path d="M60 2v8M54 6l-4-4M66 6l4-4" stroke="#fff3cf" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>
      <svg className="ev-baseline ev-baseline--short" viewBox="0 0 1200 110" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="galaGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c99a2e" stopOpacity="0" />
            <stop offset="1" stopColor="#c99a2e" stopOpacity="0.28" />
          </linearGradient>
        </defs>
        <rect width="1200" height="110" fill="url(#galaGlow)" />
        <path d="M0 100h1200" stroke="#e3cf9a" strokeWidth="1" opacity="0.4" strokeDasharray="2 10" />
      </svg>
    </>
  );
}

// --- Valentine: tim bay lên + bóng bay hình tim ---

const HEART = "M20 35C8 26 2 19 2 12a8.5 8.5 0 0 1 18-4 8.5 8.5 0 0 1 18 4c0 7-6 14-18 23z";

function HeartBalloon({ left, top, scale, delay, color }) {
  return (
    <div className="ev-kit" style={{ left, top, "--ev-kit-scale": scale, animationDelay: `${delay}s` }}>
      <svg width="40" height="84" viewBox="0 0 40 84" fill="none" aria-hidden="true">
        <path d={HEART} fill={color} />
        <path d="M9 12a6 6 0 0 1 6-5" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
        <path d="M20 35c-3 10 4 18-1 28s3 14 1 20" stroke="#ffd6e2" strokeWidth="1" opacity="0.7" />
      </svg>
    </div>
  );
}

function HeartScene() {
  const pinks = ["#ff8fb1", "#ff5c8a", "#ffc2d4", "#ffffff"];
  return (
    <>
      <Bokeh count={10} color="255, 170, 200" />
      {Array.from({ length: 18 }, (_, i) => {
        const size = 10 + ((i * 5) % 4) * 5;
        return (
          <span
            key={i}
            className="ev-heart"
            style={{
              left: `${(i * 31 + 7) % 100}%`,
              animationDelay: `${(i % 9) * -1.5}s`,
              animationDuration: `${9 + (i % 5) * 1.8}s`,
            }}
          >
            <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
              <path d={HEART} fill={pinks[i % pinks.length]} opacity="0.75" />
            </svg>
          </span>
        );
      })}
      <HeartBalloon left="72%" top="10%" scale={1.2} delay={0} color="#ff3d71" />
      <HeartBalloon left="84%" top="22%" scale={1} delay={1.2} color="#ff8fb1" />
      <HeartBalloon left="93%" top="6%" scale={0.85} delay={2.1} color="#ffffff" />
      <svg className="ev-baseline ev-baseline--short" viewBox="0 0 1200 110" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 110V70c160 28 320-12 480 4s340 26 480 0 180-14 240-4v40z" fill="#ff8fb1" opacity="0.18" />
      </svg>
    </>
  );
}

// --- 2/9: sao vàng lớn, cờ đuôi nheo, pháo hoa ---

function starPath(cx, cy, R, r) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? R : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)} ${(cy + Math.sin(a) * rad).toFixed(1)}`);
  }
  return `M${pts.join("L")}z`;
}

// Dây cờ võng xuống giữa: y = top + sag·(1 − ((x−600)/600)²)
function Bunting({ top, sag, offset, colors }) {
  const yAt = (x) => top + sag * (1 - ((x - 600) / 600) ** 2);
  let line = `M0 ${yAt(0)}`;
  for (let x = 40; x <= 1200; x += 40) line += `L${x} ${yAt(x).toFixed(1)}`;
  const flags = [];
  for (let x = offset, i = 0; x < 1200; x += 56, i++) {
    const y = yAt(x);
    flags.push(<path key={x} d={`M${x - 15} ${y.toFixed(1)}L${x + 15} ${yAt(x + 15).toFixed(1)}L${x} ${(y + 34).toFixed(1)}z`} fill={colors[i % colors.length]} />);
  }
  return (
    <>
      <path d={line} stroke="#ffe28a" strokeWidth="1.5" fill="none" opacity="0.8" />
      {flags}
    </>
  );
}

function FlagScene() {
  return (
    <>
      <Firework left="58%" top="20%" size="84px" delay={0} color="#ffe28a" />
      <Firework left="70%" top="56%" size="64px" delay={1.5} color="#ffffff" />
      <Firework left="94%" top="58%" size="56px" delay={2.8} color="#ffd400" />
      <div className="ev-bigstar">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <path d={starPath(50, 52, 48, 19)} fill="#ffd400" />
        </svg>
      </div>
      <svg className="ev-bunting" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true">
        <Bunting top={-4} sag={34} offset={20} colors={["#ffd400", "#ffffff", "#ffd400", "#7a0a06"]} />
      </svg>
      <svg className="ev-baseline ev-baseline--short" viewBox="0 0 1200 110" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 110V82c200 16 400 16 600 0s400-16 600 0v28z" fill="#6e0905" opacity="0.45" />
      </svg>
    </>
  );
}

// --- 20/10: hoa sen trên mặt nước + cánh hoa rơi ---

function Lotus({ left, width, flip }) {
  const petal = "M60 64C49 50 49 30 60 16c11 14 11 34 0 48z";
  return (
    <div className="ev-lotus" style={{ left, width, transform: flip ? "scaleX(-1)" : undefined }}>
      <svg viewBox="0 0 120 80" fill="none" aria-hidden="true">
        <ellipse cx="60" cy="70" rx="52" ry="9" fill="#7fb796" />
        <path d="M60 70l40-6" stroke="#5f9a78" strokeWidth="1.2" />
        {[-58, 58, -32, 32].map((a) => (
          <path key={a} d={petal} transform={`rotate(${a} 60 64)`} fill="#f6b6c2" stroke="#e1899b" strokeWidth="0.8" />
        ))}
        {[-14, 14, 0].map((a) => (
          <path key={a} d={petal} transform={`rotate(${a} 60 64)`} fill="#ee8ca0" stroke="#d2566b" strokeWidth="0.8" />
        ))}
        <ellipse cx="60" cy="52" rx="7" ry="4" fill="#f5c84c" />
      </svg>
    </div>
  );
}

function LotusScene() {
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => (
        <span
          key={i}
          className="ev-petal"
          style={{
            left: `${(i * 41 + 3) % 100}%`,
            animationDelay: `${(i % 8) * 1.3}s`,
            animationDuration: `${12 + (i % 5) * 2}s`,
          }}
        >
          <svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M7 0c3 3.5 4.5 6 4.5 8.2A4.6 4.6 0 0 1 7 13a4.6 4.6 0 0 1-4.5-4.8C2.5 6 4 3.5 7 0z" fill="#ee8ca0" opacity="0.8" />
          </svg>
        </span>
      ))}
      <svg className="ev-baseline ev-baseline--short" viewBox="0 0 1200 110" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 110V74c120 14 240 14 360 0s240-14 360 0 240 14 360 0 120-10 120-6v42z" fill="#9cc9b4" opacity="0.35" />
        <path d="M0 110V90c150 12 300 12 450 0s300-12 450 0 300 10 300 6v14z" fill="#7fb796" opacity="0.35" />
      </svg>
      <Lotus left="62%" width="clamp(70px, 9vw, 120px)" />
      <Lotus left="76%" width="clamp(50px, 6vw, 84px)" flip />
      <Lotus left="88%" width="clamp(60px, 8vw, 104px)" />
    </>
  );
}

// --- Halloween: trăng cam, dơi bay ngang, nhện thả tơ, bí ngô phát sáng ---

const BAT =
  "M30 10C27 4 24 3 22 3l1 4C18 3 10 1 2 3c4 3 5 7 4 11 4-3 8-3 11 0 2-3 5-3 7 0 2-2 4-2 6 2 2-4 4-4 6-2 2-3 5-3 7 0 3-3 7-3 11 0-1-4 0-8 4-11-8-2-16 0-21 4l1-4c-2 0-5 1-8 7z";

function Pumpkin({ left, width }) {
  return (
    <div className="ev-pumpkin" style={{ left, width }}>
      <svg viewBox="0 0 80 64" fill="none" aria-hidden="true">
        <path d="M40 12c0-6 3-10 8-11" stroke="#3f6b2a" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="22" cy="38" rx="18" ry="22" fill="#d9600b" />
        <ellipse cx="58" cy="38" rx="18" ry="22" fill="#d9600b" />
        <ellipse cx="40" cy="38" rx="20" ry="24" fill="#f07a12" />
        <path d="M27 30l7 6h-10zM53 30l3 6H46z" fill="#ffd36b" />
        <path d="M24 46c6 6 26 6 32 0l-4 2-3-3-4 4-4-4-4 4-4-4-3 3z" fill="#ffd36b" />
      </svg>
    </div>
  );
}

function SpookyScene() {
  return (
    <>
      <Sky stars={24} />
      <div className="ev-moon">
        <svg width="150" height="150" viewBox="0 0 150 150" fill="none" aria-hidden="true">
          <circle cx="75" cy="75" r="50" fill="#f6a43a" opacity="0.25" />
          <circle cx="75" cy="75" r="44" fill="#ffc46b" />
          <circle cx="60" cy="64" r="7" fill="#f0a44a" opacity="0.6" />
          <circle cx="88" cy="86" r="5" fill="#f0a44a" opacity="0.55" />
        </svg>
      </div>
      {[0, 1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className="ev-bat"
          style={{ top: `${8 + ((i * 17) % 48)}%`, animationDelay: `${i * -3.4}s`, animationDuration: `${14 + (i % 3) * 3}s` }}
        >
          <svg width={58 - i * 6} height={25 - i * 2.6} viewBox="0 0 60 26" aria-hidden="true">
            <path d={BAT} fill="#0a0612" />
          </svg>
        </span>
      ))}
      <div className="ev-spider">
        <svg width="30" height="120" viewBox="0 0 30 120" fill="none" aria-hidden="true">
          <path d="M15 0v96" stroke="#e9dcff" strokeWidth="0.8" opacity="0.6" />
          <g stroke="#0a0612" strokeWidth="1.6" strokeLinecap="round">
            <path d="M15 102l-10-6-3 4M15 104l-11 1-2 4M15 106l-10 6-1 4M15 102l10-6 3 4M15 104l11 1 2 4M15 106l10 6 1 4" />
          </g>
          <ellipse cx="15" cy="104" rx="5.5" ry="7" fill="#0a0612" />
          <circle cx="13" cy="101" r="1" fill="#f07a12" />
          <circle cx="17" cy="101" r="1" fill="#f07a12" />
        </svg>
      </div>
      <svg className="ev-baseline ev-baseline--short" viewBox="0 0 1200 110" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 110V76c140-22 300-18 460 0s320 20 460 2 220-16 280-8v40z" fill="#0a0612" opacity="0.65" />
      </svg>
      <Pumpkin left="66%" width="clamp(54px, 6vw, 80px)" />
      <Pumpkin left="80%" width="clamp(40px, 4.5vw, 60px)" />
    </>
  );
}

const SCENES = {
  tet: TetScene,
  gala: GalaScene,
  heart: HeartScene,
  flag: FlagScene,
  lotus: LotusScene,
  spooky: SpookyScene,
  lantern: LanternScene,
  snow: SnowScene,
  mountain: MountainScene,
  beach: BeachScene,
  petal: PetalScene,
  confetti: ConfettiScene,
  festival: FestivalScene,
};

export default function EventDecor({ decor, art, variant }) {
  const Scene = SCENES[decor];
  if (!Scene) return null;
  return (
    <div className="ev-decor" aria-hidden="true">
      <Scene art={art} variant={variant} />
    </div>
  );
}
