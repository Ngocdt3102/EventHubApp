import React, { PropsWithChildren, useLayoutEffect, useRef } from 'react';
import { useIsFocused } from '@react-navigation/native';

export default function ScreenFocus({ children }: PropsWithChildren) {
  const container = useRef<HTMLDivElement>(null);
  const isFocused = useIsFocused();

  useLayoutEffect(() => {
    const screen = container.current;
    if (isFocused && screen && !screen.contains(document.activeElement)) {
      screen.focus({ preventScroll: true });
    }
  }, [isFocused]);

  return (
    <div ref={container} tabIndex={-1} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, outline: 'none' }}>
      {children}
    </div>
  );
}
