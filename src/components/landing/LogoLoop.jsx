import { useRef, useEffect, useState, useCallback } from 'react';

const LogoLoop = ({
  logos = [],
  speed = 50,
  direction = 'left',
  logoHeight = 28,
  gap = 32,
  hoverSpeed = 0,
  scaleOnHover = false,
  fadeOut = false,
  fadeOutColor = null,
  ariaLabel = 'Logo carousel',
  useCustomRender = false,
  customRender = null,
  className = ''
}) => {
  const trackRef = useRef(null);
  const animationRef = useRef(null);
  const positionRef = useRef(0);
  const [isHovered, setIsHovered] = useState(false);
  const [trackWidth, setTrackWidth] = useState(0);

  const isPaused = isHovered && hoverSpeed === 0;
  const isReverse = direction === 'right';

  // Measure track width after render
  useEffect(() => {
    if (trackRef.current) {
      // Get width of one set of logos (first half of duplicated track)
      const width = trackRef.current.scrollWidth / 2;
      setTrackWidth(width);
    }
  }, [logos]);

  const animate = useCallback(() => {
    if (!trackRef.current || isPaused || trackWidth === 0) return;

    let delta = speed / 60;
    if (isReverse) delta = -delta;

    positionRef.current += delta;

    // Reset position for seamless loop
    if (isReverse) {
      if (positionRef.current <= -trackWidth) {
        positionRef.current += trackWidth;
      }
    } else {
      if (positionRef.current >= trackWidth) {
        positionRef.current -= trackWidth;
      }
    }

    trackRef.current.style.transform = `translate3d(${-positionRef.current}px, 0, 0)`;
    animationRef.current = requestAnimationFrame(animate);
  }, [speed, isReverse, isPaused, trackWidth]);

  useEffect(() => {
    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [animate]);

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => setIsHovered(false);

  const renderLogo = (logo, index) => {
    if (useCustomRender && customRender) {
      return customRender(logo, index);
    }

    const content = logo.src ? (
      <img
        src={logo.src}
        alt={logo.alt || logo.title || `Logo ${index + 1}`}
        loading="lazy"
        decoding="async"
      />
    ) : (
      <span className="logoloop__node">{logo.node}</span>
    );

    if (logo.href) {
      return (
        <a
          href={logo.href}
          className="logoloop__link"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={logo.title || `Logo ${index + 1}`}
        >
          {content}
        </a>
      );
    }

    return content;
  };

  const containerClasses = [
    'logoloop',
    scaleOnHover && 'logoloop--scale-hover',
    fadeOut && 'logoloop--fade',
    className
  ].filter(Boolean).join(' ');

  const cssVariables = {
    '--logoloop-gap': `${gap}px`,
    '--logoloop-logoHeight': `${logoHeight}px`,
    ...(fadeOutColor && { '--logoloop-fadeColor': fadeOutColor })
  };

  // Duplicate logos for seamless loop
  const duplicatedLogos = [...logos, ...logos];

  return (
    <div
      className={containerClasses}
      style={cssVariables}
      role="region"
      aria-label={ariaLabel}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={trackRef}
        className="logoloop__track"
        style={{ willChange: 'transform' }}
      >
        {duplicatedLogos.map((logo, index) => (
          <div
            key={index}
            className="logoloop__item"
            style={{ fontSize: `${logoHeight}px` }}
          >
            {renderLogo(logo, index % logos.length)}
          </div>
        ))}
      </div>
    </div>
  );
};

export default LogoLoop;
