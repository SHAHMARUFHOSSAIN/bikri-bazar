"use client";

import { MotionConfig } from "framer-motion";
import { LanguageProvider } from "../context/LanguageContext";
import { CMSProvider } from "../context/CMSContext";
import { StoreProvider } from "../context/StoreContext";
import MetaPixelLoader from "./MetaPixelLoader";

export default function Providers({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <CMSProvider>
        <MetaPixelLoader />
        <LanguageProvider>
          <StoreProvider>
            {children}
          </StoreProvider>
        </LanguageProvider>
      </CMSProvider>
    </MotionConfig>
  );
}
