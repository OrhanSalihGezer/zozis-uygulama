
const Logo = ({ className = "w-10 h-10", showText = true }) => {
  return (
    <div className="flex items-center gap-3 select-none cursor-pointer">
      {/* Yeşil Gradyanlı & Katmanlı Not/Yol İkonu */}
      <div
        className={`relative flex items-center justify-center shrink-0 ${className}`}
      >
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-sm"
        >
          <defs>
            {/* Soft Ana Renk Geçişi */}
            <linearGradient id="zozisGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#059669" /> {/* emerald-600 */}
              <stop offset="100%" stopColor="#10b981" /> {/* emerald-500 */}
            </linearGradient>

            {/* Açık Yeşil Aksan Geçişi */}
            <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#34d399" /> {/* emerald-400 */}
              <stop offset="100%" stopColor="#a7f3d0" /> {/* emerald-200 */}
            </linearGradient>
          </defs>

          {/* Arka Beyaz Daire Zemin */}
          <circle
            cx="50"
            cy="50"
            r="48"
            fill="#FFFFFF"
            stroke="#a7f3d0"
            strokeWidth="3"
          />

          {/* Arka Not Sayfası (Kavisli Katman) */}
          <rect
            x="24"
            y="26"
            width="40"
            height="48"
            rx="8"
            fill="url(#accentGrad)"
            opacity="0.85"
            transform="rotate(-10 44 50)"
          />

          {/* Ön Not Sayfası / Harita Durak Sayfası */}
          <rect
            x="36"
            y="26"
            width="42"
            height="48"
            rx="8"
            fill="url(#zozisGrad)"
          />

          {/* Not Çizgileri & Kıvrımları */}
          <rect
            x="43"
            y="34"
            width="20"
            height="4"
            rx="2"
            fill="#FFFFFF"
            opacity="0.9"
          />
          <rect
            x="43"
            y="42"
            width="27"
            height="4"
            rx="2"
            fill="#FFFFFF"
            opacity="0.9"
          />
          <rect
            x="43"
            y="50"
            width="16"
            height="4"
            rx="2"
            fill="#FFFFFF"
            opacity="0.9"
          />

          {/* Not Yolu Durak Noktası (Sağ Alt Köşe Aksanı) */}
          <circle cx="64" cy="58" r="5" fill="#34d399" />
          <circle cx="64" cy="58" r="2.5" fill="#047857" />
        </svg>
      </div>

      {/* Logo Yazısı */}
      {showText && (
        <span className="font-extrabold text-emerald-800 text-2xl tracking-tight font-sans"></span>
      )}
    </div>
  );
};

export default Logo;
