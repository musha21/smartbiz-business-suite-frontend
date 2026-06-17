import { useState, useEffect, useCallback, useRef } from 'react';

const TextType = ({
  texts = [],
  typingSpeed = 75,
  deletingSpeed = 50,
  pauseDuration = 1500,
  showCursor = true,
  cursorCharacter = '_',
  cursorBlinkDuration = 0.5,
  loop = true,
  className = '',
  style = {}
}) => {
  const [displayText, setDisplayText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [showCursorBlink, setShowCursorBlink] = useState(true);
  const [isFinished, setIsFinished] = useState(false);
  
  const timeoutRef = useRef(null);
  const blinkIntervalRef = useRef(null);

  const currentText = texts[currentIndex] || '';

  // Handle cursor blinking
  useEffect(() => {
    if (!showCursor || isFinished) return;
    
    blinkIntervalRef.current = setInterval(() => {
      setShowCursorBlink(prev => !prev);
    }, cursorBlinkDuration * 1000);

    return () => {
      if (blinkIntervalRef.current) {
        clearInterval(blinkIntervalRef.current);
      }
    };
  }, [showCursor, cursorBlinkDuration, isFinished]);

  // Handle typing/deleting animation
  const animate = useCallback(() => {
    if (isPaused || isFinished || !currentText) return;

    if (isDeleting) {
      // Deleting mode
      if (displayText.length > 0) {
        timeoutRef.current = setTimeout(() => {
          setDisplayText(prev => prev.slice(0, -1));
        }, deletingSpeed);
      } else {
        // Finished deleting
        if (loop) {
          // Move to next text and continue looping
          setIsDeleting(false);
          setCurrentIndex(prev => (prev + 1) % texts.length);
        }
        // If not looping, stay finished (do nothing)
      }
    } else {
      // Typing mode
      if (displayText.length < currentText.length) {
        timeoutRef.current = setTimeout(() => {
          setDisplayText(prev => currentText.slice(0, prev.length + 1));
        }, typingSpeed);
      } else {
        // Finished typing
        if (loop) {
          // Pause then delete for looping
          setIsPaused(true);
          timeoutRef.current = setTimeout(() => {
            setIsPaused(false);
            setIsDeleting(true);
          }, pauseDuration);
        } else {
          // Finished typing - pause briefly then hide cursor and stop
          timeoutRef.current = setTimeout(() => {
            setIsFinished(true);
          }, 800); // Brief pause with cursor blinking before hiding
        }
      }
    }
  }, [displayText, currentText, isDeleting, isPaused, typingSpeed, deletingSpeed, pauseDuration, texts.length, loop, isFinished]);

  useEffect(() => {
    animate();
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [animate]);

  // Start animation on mount and when texts change
  useEffect(() => {
    setDisplayText('');
    setCurrentIndex(0);
    setIsDeleting(false);
    setIsPaused(false);
    setIsFinished(false);
    
    // Small delay to ensure state is reset before starting
    const startTimeout = setTimeout(() => {
      // Animation will start via the animate useEffect
    }, 10);
    
    return () => clearTimeout(startTimeout);
  }, [texts]);

  const cursorVisible = showCursor && !isFinished && (isDeleting || isPaused || showCursorBlink);

  return (
    <span className={className} style={style}>
      {displayText}
      {cursorVisible && (
        <span className="texttype-cursor">{cursorCharacter}</span>
      )}
      <style>{`
        .texttype-cursor {
          animation: none;
        }
      `}</style>
    </span>
  );
};

export default TextType;
