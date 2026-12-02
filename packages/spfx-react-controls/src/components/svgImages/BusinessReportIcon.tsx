import * as React from 'react';

/**
 * Simple Business Report Icon SVG
 */
const BusinessReportIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => {
  const ariaLabel = props['aria-label'];

  return (
    <svg
      width="100"
      height="100"
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
      role={props.role ?? (ariaLabel ? 'img' : undefined)}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    >
      {ariaLabel ? <title>{ariaLabel}</title> : null}
      <rect x="20" y="30" width="60" height="50" fill="#0078D4" opacity="0.1" />
      <rect x="30" y="50" width="10" height="20" fill="#0078D4" />
      <rect x="45" y="40" width="10" height="30" fill="#0078D4" />
      <rect x="60" y="35" width="10" height="35" fill="#0078D4" />
    </svg>
  );
};

export default BusinessReportIcon;
