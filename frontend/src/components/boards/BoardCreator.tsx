import MonopolyBoardCreator from "./board-creators/MonopolyBoardCreator";
import BackBtn from "../BackBtn";
import { Input } from "../ui/input";
import { useEffect, useState, memo } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { BACKEND_URL } from "@/constants";
import { getCurrentUser } from "@/firebase/firebase";
import { apiPut, isApiError } from "@/lib/api";
import { toast } from "sonner";
import { Loader2Icon } from "lucide-react";

// Reuse the same ambient gradient + particles background used on the main game page.
const BoardCreatorBackground = memo(() => (
  <>
    <div className="game-board-gradient" />
    <div className="game-board-glow" />
    <div className="game-board-grid" />
    <div className="game-board-orbs">
      <div className="orb" />
      <div className="orb" />
      <div className="orb" />
      <div className="orb" />
      <div className="orb" />
      <div className="orb" />
    </div>
    <div className="game-board-particles">
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
      <div className="particle" />
    </div>
    <div className="game-board-noise" />
  </>
));
BoardCreatorBackground.displayName = "BoardCreatorBackground";

export default function BoardCreator() {
  const [name, setName] = useState("Untitled Board");
  const [nameDiff, setNameDiff] = useState("Untitled Board");
  const [isLoading, setIsLoading] = useState(false);

  const params = useParams();
  const [searchParams] = useSearchParams();

  const newBoard = searchParams.get("new");

  useEffect(() => {
    if (!newBoard) {
      const boardId = params.boardId;
      console.log(boardId);
    }
  }, []);

  const handleBlur = async () => {
    if (name.length === 0 || name.trim() === "" || name == "Untitled Board") {
      return;
    }

    const user = await getCurrentUser();
    const token = await user?.getIdToken();
    const boardId = params.boardId;

    if (name != nameDiff) {
      try {
        setIsLoading(true);
        await apiPut(
          `${BACKEND_URL}/board/update/${boardId}`,
          { name: name },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Board name updated");
        setNameDiff(name);
        setIsLoading(false);
      } catch (error: unknown) {
        if (isApiError(error) && (error.response?.data as { error?: string })?.error) {
          toast.error((error.response.data as { error: string }).error);
        } else {
          toast.error("Something went wrong");
        }
      }
    }
  };

  useEffect(() => {
    if (name && name.length > 20) {
      setName(name.slice(0, 20));
    }
  }, [name]);

  return (
    <div className="relative min-h-screen w-full bg-background text-foreground">
      {/* Exact same gradient + glow + particles background as Monopoly game page */}
      <BoardCreatorBackground />

      <main className="relative z-10 flex-1">
        <section className="flex flex-col w-full h-fit gap-y-2 p-3">
          <div className="w-full flex justify-start gap-x-4 items-center">
            <BackBtn />

            <div className="flex items-center">
              <Input
                value={name || ""}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter name"
                className="max-w-[200px]"
                max={20}
                onBlur={handleBlur}
              />
              {isLoading && <Loader2Icon className="w-4 h-4 animate-spin" />}
            </div>
          </div>
          <br />
          <div className="flex flex-col w-full h-full gap-y-3">
            {/* BOARD CREATORS START*/}

            <div className="w-full h-full">
              <MonopolyBoardCreator
                boardNameDiff={nameDiff}
                setBoardName={setName}
                setBoardNameDiff={setNameDiff}
              />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
