import { createContext, useContext, useState, type ReactNode } from 'react';

interface ProgrammeContextValue {
  programme: string;
  setProgramme: (p: string) => void;
}

const ProgrammeContext = createContext<ProgrammeContextValue>({
  programme: 'YP',
  setProgramme: () => {},
});

export function ProgrammeProvider({ children }: { children: ReactNode }) {
  const [programme, setProgramme] = useState(() => {
    return localStorage.getItem('gsl-programme') || 'YP';
  });

  const handleSet = (p: string) => {
    setProgramme(p);
    localStorage.setItem('gsl-programme', p);
  };

  return (
    <ProgrammeContext.Provider value={{ programme, setProgramme: handleSet }}>
      {children}
    </ProgrammeContext.Provider>
  );
}

export function useProgramme() {
  return useContext(ProgrammeContext);
}
