import { useLayoutEffect, useRef, useState } from 'react';
import styles from './Tooltip.module.css';

export function Tooltip({ target, text }) {
  const tipRef = useRef(null);
  const [pos, setPos] = useState({ left: 0, top: 0 });

  useLayoutEffect(() => {
    if (!target || !text || !tipRef.current) return;
    const rect = target.getBoundingClientRect();
    const tipRect = tipRef.current.getBoundingClientRect();
    const margin = 8;

    const left = Math.max(
      margin,
      Math.min(
        rect.left + rect.width / 2 - tipRect.width / 2,
        window.innerWidth - tipRect.width - margin
      )
    );
    const above = rect.top - tipRect.height - margin;
    const top = above < margin ? rect.bottom + margin : above;

    setPos({ left: Math.round(left), top: Math.round(top) });
  }, [target, text]);

  if (!target || !text) return null;

  return (
    <div
      ref={tipRef}
      className={styles.tooltip}
      role="tooltip"
      style={{ left: `${pos.left}px`, top: `${pos.top}px` }}
    >
      {text}
    </div>
  );
}
