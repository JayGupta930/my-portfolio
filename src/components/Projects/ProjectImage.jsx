import { useState } from "react";

export default function ProjectImage({ src, alt, className = "", ...props }) {
  const [failedSource, setFailedSource] = useState(null);
  if (failedSource === src) {
    return (
      <div className={`project-image-missing ${className}`} role="img" aria-label={`${alt}: preview coming soon`}>
        <span>Preview coming soon</span>
      </div>
    );
  }
  return <img {...props} src={src} alt={alt} className={className} onError={() => setFailedSource(src)} />;
}
