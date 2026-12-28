import { useEffect, useState } from "react";
import { isCollegeClosed } from "../data/careerJobs";

const readClosed = () => ({
  SMC: isCollegeClosed("SMC"),
  MNSMC: isCollegeClosed("MNSMC"),
});

/** Which colleges are past their deadline; updates on pages left open past midnight. */
export default function useClosedColleges() {
  const [closed, setClosed] = useState(readClosed);

  useEffect(() => {
    const timer = setInterval(() => {
      setClosed((prev) => {
        const next = readClosed();
        return next.SMC === prev.SMC && next.MNSMC === prev.MNSMC ? prev : next;
      });
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  return closed;
}
