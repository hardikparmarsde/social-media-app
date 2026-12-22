import { createContext, useContext } from "react";

export const AuthPromptContext = createContext<(action: string) => void>(() => {});

/** Asks a signed-out visitor to sign in, naming what they tried to do. */
export const useAuthPrompt = () => useContext(AuthPromptContext);
