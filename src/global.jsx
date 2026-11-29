import { createContext, useContext, useState } from "react";

export const Provider = ({ children }) => {
  const [score, setScore] = useState(22);

  return (
    <Global.Provider
      value={{
        score,
        setScore,
      }}
    >
      {children}
    </Global.Provider>
  );
};

export const Global = createContext();
