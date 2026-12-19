import { StepBack } from "lucide-react";
import { Button } from "./ui/button";
import history from "@/history";

interface BackBtnProps {
  /** When set, navigate to this path instead of history.back() */
  to?: string;
}

export default function BackBtn({ to }: BackBtnProps) {
  return (
    <>
      <Button
        variant={"secondary"}
        className="w-auto px-4"
        onClick={() => {
          if (to !== undefined) {
            history.push(to);
          } else {
            history.back();
          }
        }}
      >
        <StepBack className="mr-2 h-4 w-4" /> Back
      </Button>
    </>
  );
}
