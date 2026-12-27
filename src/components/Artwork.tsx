import type { GalleryPhoto, MusicTrack, WallpaperId } from '../types';

export function WallpaperArt({ id, dark }: { id: WallpaperId; dark?: boolean }) {
  if (id === 'sage_dunes') {
    return (
      <svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" className="w-full h-full block">
        <rect width="390" height="844" fill={dark ? '#23291f' : '#d6dec8'} />
        <path d="M-20 0 H240 C270 160, 120 260, 180 430 C235 585, 80 710, -20 844 Z" fill={dark ? '#384431' : '#8da078'} />
        <path d="M180 0 H410 V470 C300 410, 260 280, 180 0 Z" fill={dark ? '#2e3828' : '#b7c4a1'} />
        <path d="M390 220 C260 260, 230 460, 120 570 C35 655, 100 760, 210 860 H410 Z" fill={dark ? '#49543e' : '#a1af8b'} />
        <path d="M-20 450 C90 420, 190 520, 150 670 C120 775, 220 820, 290 860 H-20 Z" fill={dark ? '#5a4437' : '#d8b498'} opacity="0.88" />
        <path d="M230 560 C310 520, 360 610, 410 680 V860 H180 C160 740, 165 600, 230 560 Z" fill={dark ? '#4b3b30' : '#c69373'} opacity="0.72" />
      </svg>
    );
  }

  if (id === 'warm_horizon') {
    return (
      <svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" className="w-full h-full block">
        <defs>
          <linearGradient id="whSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={dark ? '#3c251d' : '#f4cfba'} />
            <stop offset="55%" stopColor={dark ? '#2b1e1a' : '#ecd6c3'} />
            <stop offset="100%" stopColor={dark ? '#1f1816' : '#c87354'} />
          </linearGradient>
        </defs>
        <rect width="390" height="844" fill="url(#whSky)" />
        <circle cx="245" cy="240" r="95" fill={dark ? '#7a412e' : '#fce4d2'} opacity="0.85" />
        <path d="M-10 470 Q110 390 220 455 T410 420 V860 H-10 Z" fill={dark ? '#593326' : '#d49573'} />
        <path d="M-10 560 Q140 500 260 570 T410 540 V860 H-10 Z" fill={dark ? '#3d4030' : '#b7b992'} />
        <path d="M-10 675 Q170 620 400 710 V860 H-10 Z" fill={dark ? '#4e2c21' : '#b96449'} />
      </svg>
    );
  }

  // Default: terracotta_waves matching reference image 1 exactly
  return (
    <svg viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" className="w-full h-full block">
      <rect width="390" height="844" fill={dark ? '#2a221f' : '#e6d3bd'} />
      {/* Top left terracotta sweep */}
      <path d="M-10 0 H210 C225 140, 145 270, 50 340 C15 365, -10 380, -10 380 Z" fill={dark ? '#7b4331' : '#cb7e62'} />
      {/* Right sage sweeping ribbon */}
      <path d="M210 0 H390 V844 H270 C300 710, 210 560, 260 400 C290 295, 215 160, 210 0 Z" fill={dark ? '#424735' : '#b1b596'} />
      {/* Far right darker sage */}
      <path d="M315 0 H400 V540 C340 430, 345 210, 315 0 Z" fill={dark ? '#353a2a' : '#9ca381'} />
      {/* Warm cream curve mid-right */}
      <path d="M205 0 C225 165, 285 270, 250 400 C200 580, 280 710, 240 844 H325 C340 680, 275 560, 325 405 C365 270, 300 130, 270 0 Z" fill={dark ? '#3a2c26' : '#f0dcc8'} opacity="0.55" />
      {/* Golden sand lower wave */}
      <path d="M-10 415 C110 390, 175 510, 235 615 C285 705, 340 760, 395 795 V850 H-10 Z" fill={dark ? '#5b4230' : '#d6b084'} />
      {/* Lower terracotta hero wave */}
      <path d="M-10 520 C115 515, 195 620, 255 725 C285 778, 300 815, 310 850 H-10 Z" fill={dark ? '#6d3929' : '#c77052'} />
    </svg>
  );
}

export function AlbumArt({ artKey, className = 'w-full h-full' }: { artKey: MusicTrack['artKey']; className?: string }) {
  if (artKey === 'neon') {
    return (
      <svg viewBox="0 0 200 200" className={`${className} block`} preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="neonBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#261742" />
            <stop offset="55%" stopColor="#7a3279" />
            <stop offset="100%" stopColor="#e86f7c" />
          </linearGradient>
        </defs>
        <rect width="200" height="200" fill="url(#neonBg)" />
        <circle cx="100" cy="96" r="44" fill="#ffcf87" opacity="0.9" />
        <path d="M0 130 L40 95 L75 125 L125 88 L170 122 L200 102 V200 H0 Z" fill="#1e1336" />
        <path d="M0 148 H200 M0 165 H200 M0 184 H200 M50 138 L0 200 M100 138 L100 200 M150 138 L200 200" stroke="#ea7d9c" strokeWidth="1.5" opacity="0.45" />
      </svg>
    );
  }

  if (artKey === 'summer') {
    return (
      <svg viewBox="0 0 200 200" className={`${className} block`} preserveAspectRatio="xMidYMid slice">
        <rect width="200" height="200" fill="#d9e4dd" />
        <circle cx="62" cy="58" r="24" fill="#f7e2b2" />
        <path d="M0 112 Q60 88 120 116 T200 105 V200 H0 Z" fill="#89b0ae" />
        <path d="M0 142 Q75 118 145 144 T200 136 V200 H0 Z" fill="#e5b899" />
        <path d="M0 168 Q95 152 200 172 V200 H0 Z" fill="#c87d5e" />
      </svg>
    );
  }

  if (artKey === 'autumn') {
    return (
      <svg viewBox="0 0 200 200" className={`${className} block`} preserveAspectRatio="xMidYMid slice">
        <rect width="200" height="200" fill="#f7e5d2" />
        <circle cx="44" cy="48" r="24" fill="#c86d51" opacity="0.85" />
        <circle cx="152" cy="56" r="30" fill="#e0a96d" opacity="0.8" />
        <circle cx="102" cy="112" r="26" fill="#d8865f" opacity="0.85" />
        <circle cx="42" cy="156" r="32" fill="#b7b992" opacity="0.75" />
        <circle cx="164" cy="148" r="28" fill="#c86d51" opacity="0.7" />
        <path d="M35 32 Q62 24 72 60 Q45 68 35 32 Z" fill="#a14f35" />
        <path d="M132 82 Q168 72 174 106 Q142 114 132 82 Z" fill="#9c8a55" />
      </svg>
    );
  }

  // Default: dunes matching Midnight Drive in reference image 7
  return (
    <svg viewBox="0 0 200 200" className={`${className} block`} preserveAspectRatio="xMidYMid slice">
      <rect width="200" height="200" fill="#f4d8c4" />
      <circle cx="52" cy="44" r="18" fill="#d67d5f" />
      <circle cx="110" cy="86" r="38" fill="#e69e7e" opacity="0.78" />
      <path d="M0 78 C55 48, 95 100, 145 65 C175 45, 190 50, 200 44 V200 H0 Z" fill="#e5baa0" />
      <path d="M0 116 C65 82, 118 148, 200 84 V200 H0 Z" fill="#b6b995" />
      <path d="M0 144 C70 114, 130 172, 200 120 V200 H0 Z" fill="#cb7759" />
      <path d="M0 170 C50 145, 108 185, 200 152 V200 H0 Z" fill="#9f5139" />
    </svg>
  );
}

export function GalleryPhotoArt({ photo, className = 'w-full h-full' }: { photo: GalleryPhoto; className?: string }) {
  if (photo.dataUrl) {
    return (
      <img
        src={photo.dataUrl}
        alt={photo.title}
        referrerPolicy="no-referrer"
        className={`${className} object-cover`}
      />
    );
  }

  switch (photo.artKey) {
    case 'park':
      return (
        <svg viewBox="0 0 200 200" className={className} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="gpPark" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e8d0b9" />
              <stop offset="100%" stopColor="#b08962" />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill="url(#gpPark)" />
          <path d="M72 200 L96 122 H112 L140 200 Z" fill="#d9be9f" />
          <circle cx="38" cy="78" r="46" fill="#9c7246" />
          <circle cx="158" cy="68" r="54" fill="#c28b52" />
          <circle cx="112" cy="52" r="38" fill="#d6a76c" opacity="0.88" />
          <rect x="34" y="108" width="8" height="62" fill="#4f3928" />
          <rect x="156" y="102" width="10" height="72" fill="#4f3928" />
          <rect x="0" y="160" width="200" height="40" fill="#7d6142" opacity="0.35" />
        </svg>
      );
    case 'coffee':
      return (
        <svg viewBox="0 0 200 200" className={className} preserveAspectRatio="xMidYMid slice">
          <rect width="200" height="200" fill="#cbb7a4" />
          <circle cx="100" cy="108" r="68" fill="#efe7de" />
          <circle cx="100" cy="108" r="52" fill="#a8764c" />
          <path d="M100 84 C88 84, 76 96, 100 124 C124 96, 112 84, 100 84 Z" fill="#f5ede4" />
          <path d="M100 100 C92 98, 86 104, 100 116 C114 104, 108 98, 100 100 Z" fill="#a8764c" />
          <path d="M150 96 C174 96, 174 124, 150 124" fill="none" stroke="#efe7de" strokeWidth="10" strokeLinecap="round" />
        </svg>
      );
    case 'snow':
      return (
        <svg viewBox="0 0 200 260" className={className} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="gpSnow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d9b7a6" />
              <stop offset="100%" stopColor="#9c5944" />
            </linearGradient>
          </defs>
          <rect width="200" height="260" fill="url(#gpSnow)" />
          <circle cx="44" cy="40" r="3" fill="#fff" opacity="0.6" />
          <circle cx="132" cy="70" r="2.5" fill="#fff" opacity="0.5" />
          <circle cx="90" cy="110" r="3" fill="#fff" opacity="0.45" />
          <circle cx="164" cy="36" r="2" fill="#fff" opacity="0.7" />
          <path d="M0 175 Q60 155 120 175 T200 165 V260 H0 Z" fill="#c98972" opacity="0.6" />
        </svg>
      );
    case 'portrait':
      return (
        <svg viewBox="0 0 200 200" className={className} preserveAspectRatio="xMidYMid slice">
          <rect width="200" height="200" fill="#dfc49c" />
          <circle cx="150" cy="52" r="36" fill="#f3dfc0" opacity="0.6" />
          <circle cx="100" cy="84" r="32" fill="#8b5a3c" />
          <circle cx="100" cy="86" r="24" fill="#d9a57e" />
          <path d="M46 200 C48 142, 72 126, 100 126 C128 126, 152 142, 154 200 Z" fill="#9a6b48" />
          <path d="M74 128 L100 156 L126 128" fill="#f6e7d4" />
        </svg>
      );
    case 'phone':
      return (
        <svg viewBox="0 0 200 200" className={className} preserveAspectRatio="xMidYMid slice">
          <rect width="200" height="200" fill="#99877a" />
          <rect x="64" y="28" width="72" height="144" rx="14" fill="#2b211e" />
          <rect x="69" y="34" width="62" height="132" rx="10" fill="#fdf5ee" />
          <rect x="76" y="46" width="48" height="32" rx="6" fill="#f3ceba" />
          <rect x="76" y="86" width="22" height="24" rx="6" fill="#c86d51" />
          <rect x="102" y="86" width="22" height="24" rx="6" fill="#b7b992" />
          <rect x="76" y="118" width="48" height="20" rx="6" fill="#f5e5da" />
        </svg>
      );
    case 'river':
      return (
        <svg viewBox="0 0 200 200" className={className} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="gpRiver" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f2c9a2" />
              <stop offset="50%" stopColor="#cf8159" />
              <stop offset="100%" stopColor="#5d4c55" />
            </linearGradient>
          </defs>
          <rect width="200" height="200" fill="url(#gpRiver)" />
          <circle cx="104" cy="96" r="24" fill="#ffedd1" />
          <rect x="0" y="110" width="200" height="90" fill="#70616b" opacity="0.55" />
          <path d="M90 112 L68 200 H142 L116 112 Z" fill="#f5c898" opacity="0.65" />
        </svg>
      );
    case 'building':
      return (
        <svg viewBox="0 0 200 200" className={className} preserveAspectRatio="xMidYMid slice">
          <rect width="200" height="200" fill="#c9d9e0" />
          <polygon points="34,200 34,42 156,74 156,200" fill="#e6dccb" />
          <polygon points="156,74 200,92 200,200 156,200" fill="#c7bba8" />
          {[0, 1, 2].map((row) =>
            [0, 1, 2].map((col) => (
              <rect key={`${row}-${col}`} x={52 + col * 32} y={76 + row * 36} width="16" height="22" rx="2" fill="#72685a" />
            ))
          )}
        </svg>
      );
    case 'cat':
      return (
        <svg viewBox="0 0 200 200" className={className} preserveAspectRatio="xMidYMid slice">
          <rect width="200" height="200" fill="#d9cfc4" />
          <path d="M0 135 Q100 110 200 142 V200 H0 Z" fill="#b7a797" />
          <ellipse cx="102" cy="128" rx="64" ry="42" fill="#8f7a66" />
          <polygon points="62,102 74,72 92,98" fill="#8f7a66" />
          <polygon points="112,98 130,72 142,102" fill="#8f7a66" />
          <path d="M78 122 Q86 128 94 122 M110 122 Q118 128 126 122" stroke="#2b211e" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'cafe':
    default:
      return (
        <svg viewBox="0 0 200 200" className={className} preserveAspectRatio="xMidYMid slice">
          <rect width="200" height="200" fill="#e5d4bf" />
          <rect x="0" y="0" width="200" height="48" fill="#8f5c44" />
          <rect x="28" y="64" width="60" height="90" rx="8" fill="#6b5848" />
          <rect x="112" y="64" width="60" height="90" rx="8" fill="#6b5848" />
          <rect x="0" y="150" width="200" height="50" fill="#b79c7e" />
          <circle cx="56" cy="168" r="14" fill="#d6b493" />
          <circle cx="144" cy="168" r="14" fill="#d6b493" />
        </svg>
      );
  }
}

export function MusicFolderIllustration() {
  return (
    <svg viewBox="0 0 220 180" className="w-48 h-40 mx-auto">
      <circle cx="105" cy="92" r="68" fill="var(--os-surface-strong)" opacity="0.55" />
      {/* Folder back */}
      <path d="M40 58 C40 48, 48 42, 58 42 H92 L106 58 H164 C174 58, 182 66, 182 76 V136 C182 146, 174 154, 164 154 H58 C48 154, 40 146, 40 136 Z" fill="#e4b099" />
      {/* Folder front tilted */}
      <path d="M48 76 C48 68, 55 62, 63 62 H178 C186 62, 192 70, 190 78 L178 138 C176 146, 169 152, 160 152 H58 C51 152, 48 146, 48 139 Z" fill="#f6c7b2" stroke="#9e5a44" strokeWidth="2" />
      {/* Musical notes */}
      <g fill="#c86d51" stroke="#633324" strokeWidth="1.5" strokeLinejoin="round">
        <path d="M88 30 V58 C84 55, 76 58, 76 63 C76 68, 82 71, 88 68 C92 66, 94 62, 94 58 V38 L112 33 V51 C108 48, 100 51, 100 56 C100 61, 106 64, 112 61 C116 59, 118 55, 118 51 V24 Z" />
      </g>
      <g fill="#b7b992" stroke="#4f5438" strokeWidth="1.5" strokeLinejoin="round">
        <path d="M138 14 V38 C134 36, 128 38, 128 43 C128 47, 134 49, 139 47 C142 45, 144 42, 144 38 V18 L156 14 V10 Z" />
      </g>
      {/* Sound wave */}
      <g stroke="#c86d51" strokeWidth="3" strokeLinecap="round">
        <line x1="158" y1="54" x2="158" y2="58" />
        <line x1="166" y1="48" x2="166" y2="64" />
        <line x1="174" y1="42" x2="174" y2="70" />
        <line x1="182" y1="50" x2="182" y2="62" />
        <line x1="190" y1="54" x2="190" y2="58" />
      </g>
    </svg>
  );
}

export function UserAvatar({ name = 'А', size = 34 }: { name?: string; size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-full bg-[#e5bfa8] dark:bg-[#5e3b2e] border border-[var(--os-surface-border)] flex items-center justify-center shrink-0 overflow-hidden"
    >
      <svg viewBox="0 0 40 40" className="w-full h-full">
        <rect width="40" height="40" fill="#d9b29a" />
        <circle cx="20" cy="15" r="7" fill="#593a2b" />
        <circle cx="20" cy="16" r="5.5" fill="#e6b898" />
        <path d="M8 38 C9 28, 14 25, 20 25 C26 25, 31 28, 32 38 Z" fill="#6b5c49" />
      </svg>
      <span className="sr-only">{name}</span>
    </div>
  );
}

export function ScallopedClockWidget({ date }: { date: Date }) {
  const hours = date.getHours() % 12;
  const mins = date.getMinutes();
  const secs = date.getSeconds();
  const hourAngle = hours * 30 + mins * 0.5;
  const minAngle = mins * 6;
  const secAngle = secs * 6;

  // Build 12-petal scalloped path
  const petals = 12;
  const cx = 100;
  const cy = 100;
  const points: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const theta = (i / 120) * Math.PI * 2;
    const r = 82 + Math.cos(theta * petals) * 7.5;
    const x = cx + r * Math.cos(theta);
    const y = cy + r * Math.sin(theta);
    points.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  const scallopPath = `${points.join(' ')} Z`;

  return (
    <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-sm">
      <path d={scallopPath} fill="var(--os-icon-bg)" />
      {/* Hour hand */}
      <line
        x1="100"
        y1="100"
        x2="100"
        y2="60"
        stroke="var(--os-accent-deep)"
        strokeWidth="12"
        strokeLinecap="round"
        transform={`rotate(${hourAngle} 100 100)`}
      />
      {/* Minute hand */}
      <line
        x1="100"
        y1="100"
        x2="100"
        y2="46"
        stroke="var(--os-icon-fg)"
        strokeWidth="9"
        strokeLinecap="round"
        transform={`rotate(${minAngle} 100 100)`}
      />
      {/* Second hand */}
      <line
        x1="100"
        y1="112"
        x2="100"
        y2="38"
        stroke="var(--os-accent)"
        strokeWidth="3.5"
        strokeLinecap="round"
        transform={`rotate(${secAngle} 100 100)`}
      />
      <circle cx="100" cy="100" r="7" fill="var(--os-icon-bg)" stroke="var(--os-accent-deep)" strokeWidth="3.5" />
    </svg>
  );
}
