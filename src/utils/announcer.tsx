import { ReactNode, createContext, useCallback, useContext, useState } from "react";
import styled from "styled-components";

/** Visually hidden but read by screen readers. */
export const VisuallyHidden = styled.span`
  border: 0;
  clip: rect(0 0 0 0);
  height: 1px;
  margin: -1px;
  overflow: hidden;
  padding: 0;
  position: absolute;
  white-space: nowrap;
  width: 1px;
`;

const AnnouncerContext = createContext<(message: string) => void>(() => {});

/** Lets any component announce a message to screen readers. */
export const AnnouncerProvider = ({ children }: { children: ReactNode }) => {
  const [message, setMessage] = useState("");

  const announce = useCallback((text: string) => {
    // Clear first so the same message twice in a row is still read out.
    setMessage("");
    window.setTimeout(() => setMessage(text), 50);
  }, []);

  return (
    <AnnouncerContext.Provider value={announce}>
      {children}
      <VisuallyHidden role="status" aria-live="polite">
        {message}
      </VisuallyHidden>
    </AnnouncerContext.Provider>
  );
};

export const useAnnounce = () => useContext(AnnouncerContext);
