import { useState } from 'react';
import { getSyndicatorLogo } from '../lib/syndicator-logos';

export function SyndicatorMark({
  companyName,
  logoUrl,
  className,
}: {
  companyName: string;
  logoUrl?: string | null;
  className: string;
}) {
  const src = getSyndicatorLogo(companyName, logoUrl);
  const [failed, setFailed] = useState(false);
  const initials = companyName.split(' ').map((word) => word[0]).join('').slice(0, 2).toUpperCase();

  if (!src || failed) {
    return (
      <div className={`${className} bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center`}>
        <span className="text-white font-bold text-lg">{initials}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${companyName} logo`}
      loading="lazy"
      decoding="async"
      className={`${className} object-contain bg-white`}
      onError={() => setFailed(true)}
    />
  );
}
