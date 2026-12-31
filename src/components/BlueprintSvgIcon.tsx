import type { ArchetypeId, ModelId } from '@/src/types/exploded';

interface BlueprintSvgIconProps {
  id: ModelId;
  archetype?: ArchetypeId;
  primaryColor?: number;
  accentColor?: number;
  className?: string;
}

function hex(num: number | undefined, fallback: string): string {
  if (typeof num !== 'number') return fallback;
  return `#${num.toString(16).padStart(6, '0')}`;
}

/**
 * Crisp isometric technical drafting SVG previews for hero models without raster
 * posters and all 1,000 extended catalog models grouped across 20 archetypes.
 */
export function BlueprintSvgIcon({
  id,
  archetype,
  primaryColor,
  accentColor,
  className = 'w-full h-full',
}: BlueprintSvgIconProps) {
  const p = hex(primaryColor, '#6C8099');
  const a = hex(accentColor, '#1A52B8');

  if (id === 'jet_engine') {
    return (
      <svg viewBox="0 0 320 240" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#1A52B8" strokeWidth="1" strokeDasharray="4 3" opacity="0.5">
          <line x1="36" y1="120" x2="284" y2="120" />
          <line x1="158" y1="36" x2="158" y2="204" />
        </g>
        <path d="M110 72 C110 58, 210 58, 210 72 L210 92 L110 92 Z" fill="#DCE4EF" stroke="#18202C" strokeWidth="1.4" />
        <path d="M110 168 C110 182, 210 182, 210 168 L210 148 L110 148 Z" fill="#DCE4EF" stroke="#18202C" strokeWidth="1.4" />
        <ellipse cx="64" cy="120" rx="12" ry="38" fill="#B8C4D4" stroke="#18202C" strokeWidth="1.4" />
        <ellipse cx="96" cy="120" rx="10" ry="34" fill="#8E9AAB" stroke="#18202C" strokeWidth="1.4" />
        <polygon points="40,120 62,108 62,132" fill="#39424F" stroke="#18202C" strokeWidth="1.2" />
        <rect x="122" y="99" width="26" height="42" rx="3" fill="#9AA4B2" stroke="#18202C" strokeWidth="1.4" />
        <rect x="156" y="102" width="28" height="36" rx="3" fill="#D95B2B" fillOpacity="0.8" stroke="#18202C" strokeWidth="1.4" />
        <rect x="192" y="98" width="26" height="44" rx="3" fill="#C26E3C" stroke="#18202C" strokeWidth="1.4" />
        <polygon points="236,96 276,112 276,128 236,144" fill="#B86D3B" stroke="#18202C" strokeWidth="1.4" />
      </svg>
    );
  }

  if (id === 'watch' || archetype === 'horology_mech') {
    return (
      <svg viewBox="0 0 320 240" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#1A52B8" strokeWidth="1" strokeDasharray="4 3" opacity="0.5">
          <line x1="160" y1="22" x2="160" y2="218" />
        </g>
        <ellipse cx="160" cy="48" rx="54" ry="17" fill="#CBE4FA" fillOpacity="0.55" stroke="#18202C" strokeWidth="1.3" />
        <ellipse cx="160" cy="78" rx="58" ry="19" fill="none" stroke={a} strokeWidth="6" />
        <ellipse cx="160" cy="108" rx="52" ry="17" fill="#F7F9FC" stroke="#18202C" strokeWidth="1.3" />
        <line x1="160" y1="108" x2="188" y2="100" stroke="#1A52B8" strokeWidth="2.2" />
        <line x1="160" y1="108" x2="136" y2="103" stroke="#1A52B8" strokeWidth="1.8" />
        <ellipse cx="160" cy="140" rx="58" ry="20" fill={p} fillOpacity="0.72" stroke="#18202C" strokeWidth="1.3" />
        <circle cx="144" cy="171" r="14" fill="#D4A64A" stroke="#18202C" strokeWidth="1.2" />
        <circle cx="176" cy="171" r="11" fill="#B8C4D4" stroke="#18202C" strokeWidth="1.2" />
        <ellipse cx="160" cy="198" rx="54" ry="15" fill="#DCE4EF" fillOpacity="0.7" stroke="#18202C" strokeWidth="1.3" />
      </svg>
    );
  }

  if (id === 'camera' || archetype === 'optical_instrument') {
    return (
      <svg viewBox="0 0 320 240" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#1A52B8" strokeWidth="1" strokeDasharray="4 3" opacity="0.5">
          <line x1="34" y1="130" x2="288" y2="104" />
        </g>
        <rect x="44" y="102" width="44" height="58" rx="3" fill="#2A4D70" stroke="#18202C" strokeWidth="1.3" />
        <rect x="98" y="108" width="20" height="46" rx="2" fill="#2E856E" stroke="#18202C" strokeWidth="1.3" />
        <path d="M132 94 L196 94 L196 164 L132 164 Z" fill={p} stroke="#18202C" strokeWidth="1.3" />
        <path d="M150 94 L158 76 L178 76 L184 94 Z" fill={a} stroke="#18202C" strokeWidth="1.3" />
        <ellipse cx="216" cy="122" rx="8" ry="26" fill="#CBD4E0" stroke="#18202C" strokeWidth="1.3" />
        <ellipse cx="240" cy="116" rx="7" ry="22" fill="#1E2228" stroke="#18202C" strokeWidth="1.2" />
        <ellipse cx="264" cy="110" rx="10" ry="28" fill="#9BC8EF" fillOpacity="0.65" stroke="#18202C" strokeWidth="1.3" />
      </svg>
    );
  }

  if (archetype === 'vehicle_sedan' || archetype === 'armor_defense') {
    return (
      <svg viewBox="0 0 320 240" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#1A52B8" strokeWidth="1" strokeDasharray="4 3" opacity="0.5">
          <line x1="160" y1="30" x2="160" y2="210" />
          <line x1="56" y1="158" x2="264" y2="158" />
        </g>
        <path d="M76 92 L112 58 L208 58 L244 92 L248 112 L72 112 Z" fill={p} stroke="#18202C" strokeWidth="1.4" />
        <polygon points="118,64 202,64 228,88 94,88" fill="#CBE4FA" fillOpacity="0.7" stroke="#18202C" strokeWidth="1.2" />
        <rect x="82" y="132" width="156" height="18" rx="3" fill="#323B47" stroke="#18202C" strokeWidth="1.3" />
        <rect x="134" y="114" width="52" height="16" rx="2" fill={a} stroke="#18202C" strokeWidth="1.2" />
        <circle cx="98" cy="182" r="22" fill="#222832" stroke="#18202C" strokeWidth="1.3" />
        <circle cx="98" cy="182" r="10" fill="#CBD4E0" stroke="#18202C" strokeWidth="1.2" />
        <circle cx="222" cy="182" r="22" fill="#222832" stroke="#18202C" strokeWidth="1.3" />
        <circle cx="222" cy="182" r="10" fill="#CBD4E0" stroke="#18202C" strokeWidth="1.2" />
      </svg>
    );
  }

  if (archetype === 'motorcycle') {
    return (
      <svg viewBox="0 0 320 240" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#1A52B8" strokeWidth="1" strokeDasharray="4 3" opacity="0.5">
          <line x1="60" y1="168" x2="260" y2="168" />
          <line x1="160" y1="44" x2="160" y2="178" />
        </g>
        <path d="M108 82 L176 72 L202 92 L126 98 Z" fill={p} stroke="#18202C" strokeWidth="1.4" />
        <rect x="128" y="114" width="66" height="34" rx="4" fill={a} stroke="#18202C" strokeWidth="1.3" />
        <line x1="200" y1="84" x2="240" y2="168" stroke="#39424F" strokeWidth="5" strokeLinecap="round" />
        <circle cx="84" cy="168" r="30" fill="none" stroke="#222832" strokeWidth="9" />
        <circle cx="236" cy="168" r="30" fill="none" stroke="#222832" strokeWidth="9" />
      </svg>
    );
  }

  if (archetype === 'aircraft_prop') {
    return (
      <svg viewBox="0 0 320 240" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#1A52B8" strokeWidth="1" strokeDasharray="4 3" opacity="0.5">
          <line x1="160" y1="24" x2="160" y2="210" />
          <line x1="36" y1="120" x2="284" y2="120" />
        </g>
        <rect x="52" y="54" width="216" height="12" rx="4" fill={a} stroke="#18202C" strokeWidth="1.3" />
        <ellipse cx="160" cy="122" rx="78" ry="22" fill={p} stroke="#18202C" strokeWidth="1.4" />
        <path d="M192 104 L230 120 L192 126 Z" fill="#CBE4FA" fillOpacity="0.8" stroke="#18202C" strokeWidth="1.2" />
        <polygon points="74,122 52,88 86,88 94,122" fill={p} stroke="#18202C" strokeWidth="1.2" />
        <line x1="112" y1="176" x2="208" y2="176" stroke="#323B47" strokeWidth="5" strokeLinecap="round" />
        <line x1="132" y1="144" x2="132" y2="176" stroke="#323B47" strokeWidth="3" />
        <line x1="188" y1="144" x2="188" y2="176" stroke="#323B47" strokeWidth="3" />
      </svg>
    );
  }

  if (archetype === 'spacecraft') {
    return (
      <svg viewBox="0 0 320 240" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#1A52B8" strokeWidth="1" strokeDasharray="4 3" opacity="0.5">
          <line x1="160" y1="18" x2="160" y2="222" />
          <line x1="30" y1="120" x2="290" y2="120" />
        </g>
        <polygon points="160,26 138,68 182,68" fill={p} stroke="#18202C" strokeWidth="1.4" />
        <rect x="136" y="84" width="48" height="72" rx="4" fill={p} stroke="#18202C" strokeWidth="1.4" />
        <rect x="36" y="98" width="76" height="44" rx="2" fill={a} stroke="#18202C" strokeWidth="1.3" />
        <rect x="208" y="98" width="76" height="44" rx="2" fill={a} stroke="#18202C" strokeWidth="1.3" />
        <polygon points="142,174 178,174 190,210 130,210" fill="#525D6D" stroke="#18202C" strokeWidth="1.4" />
      </svg>
    );
  }

  if (archetype === 'ship_vessel' || archetype === 'rail_car') {
    return (
      <svg viewBox="0 0 320 240" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#1A52B8" strokeWidth="1" strokeDasharray="4 3" opacity="0.5">
          <line x1="160" y1="28" x2="160" y2="206" />
        </g>
        <rect x="108" y="52" width="104" height="22" rx="3" fill={a} stroke="#18202C" strokeWidth="1.3" />
        <rect x="68" y="92" width="184" height="42" rx="4" fill={p} stroke="#18202C" strokeWidth="1.4" />
        <rect x="82" y="102" width="156" height="14" rx="2" fill="#CBE4FA" fillOpacity="0.7" stroke="#18202C" strokeWidth="1.1" />
        <polygon points="56,158 264,158 244,188 72,188" fill="#323B47" stroke="#18202C" strokeWidth="1.4" />
      </svg>
    );
  }

  if (archetype === 'electronic_screen' || archetype === 'computer_hardware') {
    return (
      <svg viewBox="0 0 320 240" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#1A52B8" strokeWidth="1" strokeDasharray="4 3" opacity="0.5">
          <line x1="40" y1="186" x2="280" y2="54" />
        </g>
        <rect x="52" y="108" width="90" height="72" rx="4" fill="#323B47" stroke="#18202C" strokeWidth="1.4" />
        <rect x="92" y="88" width="90" height="72" rx="4" fill={a} fillOpacity="0.88" stroke="#18202C" strokeWidth="1.4" />
        <rect x="132" y="68" width="90" height="72" rx="4" fill="#2E856E" fillOpacity="0.85" stroke="#18202C" strokeWidth="1.4" />
        <rect x="172" y="48" width="90" height="72" rx="4" fill={p} fillOpacity="0.78" stroke="#18202C" strokeWidth="1.4" />
      </svg>
    );
  }

  if (archetype === 'architecture_structure') {
    return (
      <svg viewBox="0 0 320 240" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#1A52B8" strokeWidth="1" strokeDasharray="4 3" opacity="0.5">
          <line x1="160" y1="16" x2="160" y2="220" />
        </g>
        <polygon points="160,24 128,60 192,60" fill={a} stroke="#18202C" strokeWidth="1.4" />
        <rect x="112" y="76" width="96" height="14" rx="2" fill={p} stroke="#18202C" strokeWidth="1.3" />
        <rect x="104" y="104" width="112" height="14" rx="2" fill="#CBE4FA" stroke="#18202C" strokeWidth="1.3" />
        <rect x="96" y="132" width="128" height="14" rx="2" fill={p} stroke="#18202C" strokeWidth="1.3" />
        <rect x="138" y="60" width="44" height="118" fill="none" stroke="#323B47" strokeWidth="1.6" />
        <rect x="78" y="182" width="164" height="24" rx="3" fill="#4B5563" stroke="#18202C" strokeWidth="1.4" />
      </svg>
    );
  }

  if (archetype === 'musical_instrument') {
    return (
      <svg viewBox="0 0 320 240" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <g stroke="#1A52B8" strokeWidth="1" strokeDasharray="4 3" opacity="0.5">
          <line x1="50" y1="185" x2="270" y2="55" />
        </g>
        <rect x="72" y="102" width="94" height="86" rx="18" fill={p} stroke="#18202C" strokeWidth="1.4" />
        <circle cx="119" cy="145" r="20" fill="#222832" stroke="#18202C" strokeWidth="1.3" />
        <rect x="166" y="112" width="104" height="16" rx="2" transform="rotate(-30 166 112)" fill={a} stroke="#18202C" strokeWidth="1.3" />
      </svg>
    );
  }

  // Fallback technical gear/machine isometric preview (heavy_machinery, power_engine, home_appliance, energy_grid, medical_lab, robotics, everyday_tool)
  return (
    <svg viewBox="0 0 320 240" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#1A52B8" strokeWidth="1" strokeDasharray="4 3" opacity="0.5">
        <line x1="160" y1="26" x2="160" y2="214" />
        <line x1="54" y1="120" x2="266" y2="120" />
      </g>
      <rect x="92" y="42" width="136" height="24" rx="4" fill={a} stroke="#18202C" strokeWidth="1.4" />
      <rect x="108" y="84" width="104" height="68" rx="6" fill={p} stroke="#18202C" strokeWidth="1.4" />
      <circle cx="160" cy="118" r="22" fill="#D4A64A" stroke="#18202C" strokeWidth="1.3" />
      <circle cx="160" cy="118" r="8" fill="#262D38" />
      <rect x="82" y="172" width="156" height="24" rx="4" fill="#3B4452" stroke="#18202C" strokeWidth="1.4" />
    </svg>
  );
}
