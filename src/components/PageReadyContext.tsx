"use client";

import { createContext, useContext } from "react";

// True once the page has hydrated and its fonts are measured; it does not wait for the backdrop.
const PageReadyContext = createContext(false);

export const PageReadyProvider = PageReadyContext.Provider;

export const usePageReady = () => useContext(PageReadyContext);
