import { createContext } from "react";

// Lets legacy pages know they are rendered inside the app shell,
// so they can skip drawing their own header.
const LayoutContext = createContext({ inShell: false });

export default LayoutContext;
