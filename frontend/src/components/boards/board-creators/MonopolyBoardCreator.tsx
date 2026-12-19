import MonopolyCard, { type CardData as Card } from "@/components/boards/board-components/monopoly/MonopolyCard";
import CornerCard from "../board-components/CornerCard";
import JailCornerCard from "../board-components/monopoly/JailCornerCard";
import JailBarsOverlay from "../board-components/monopoly/JailBarsOverlay";
import SpaceBoardBackground from "../board-components/monopoly/SpaceBoardBackground";
import { useState, useRef, useId, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { DicesIcon, PlusIcon, Loader2Icon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";

import SelectCountry from "./SelectCountry";
import SelectCity from "./SelectCity";
import { MobileNumberInput } from "@/components/ui/mobile-number-input";
import {
  useDrag,
  useDrop,
  type DragSourceMonitor,
  type DropTargetMonitor,
} from "react-dnd";
import type { Identifier, XYCoord } from "dnd-core";
import { toast } from "sonner";
import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";
import { getCityPrice } from "./countryData";
import { getCurrentUser } from "@/firebase/firebase";
import { getMonopolyTheme } from "@/components/boards/board-components/monopoly/themes";
import { useMonopolyStore } from "@/stores/monopolyStore";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { BACKEND_URL } from "@/constants";
import { apiGet, apiPost, apiPut, isApiError } from "@/lib/api";
countries.registerLocale(en);

/** Top 10 airports by passenger traffic (IATA 3-letter codes). Used for unique airport names in board creator (max 4). */
const TOP_10_AIRPORT_IATA_CODES = ["ATL", "DXB", "LAX", "LHR", "HND", "ORD", "CDG", "PEK", "AMS", "DFW"];

/** Board creator limits — enforced in InsertionValidator and in UI (disabled state). */
const BOARD_CREATOR_LIMITS = {
  MAX_AIRPORTS: 4,
  MAX_PER_UTILITY: 1, // Water Company, Gas Company, Electric Company (legacy) — 1 each
  MAX_PER_SPECIAL_NAME: 3, // Treasure, Surprise, each tax — 3 each
  MAX_PER_ROW: 9,
  MAX_PER_COUNTRY: 5,
} as const;

function getUsedAirportCodes(cards: Card[]): Set<string> {
  const used = new Set<string>();
  for (const c of cards) {
    if (c.subtype === "port" && c.name && c.name.endsWith(" Airport")) {
      const code = c.name.replace(" Airport", "").trim().toUpperCase();
      if (/^[A-Z]{3}$/.test(code)) used.add(code);
    }
  }
  return used;
}

function nextUnusedAirportCode(cards: Card[]): string | null {
  const used = getUsedAirportCodes(cards);
  for (const code of TOP_10_AIRPORT_IATA_CODES) {
    if (!used.has(code)) return code;
  }
  return null;
}

/** Result of full-board validation before save. Disqualifies boards that violate creator limits. */
type BoardValidationResult =
  | { valid: true }
  | { valid: false; errorTitle: string; errorMessage: string };

function validateBoardForSave(board: {
  topCards: Card[];
  rightCards: Card[];
  bottomCards: Card[];
  leftCards: Card[];
}): BoardValidationResult {
  const { topCards, rightCards, bottomCards, leftCards } = board;
  const allCards = [...topCards, ...rightCards, ...bottomCards, ...leftCards];

  if (topCards.length > BOARD_CREATOR_LIMITS.MAX_PER_ROW) {
    return {
      valid: false,
      errorTitle: "Board invalid",
      errorMessage: `Top row has ${topCards.length} cards. Maximum is ${BOARD_CREATOR_LIMITS.MAX_PER_ROW} per row.`,
    };
  }
  if (bottomCards.length > BOARD_CREATOR_LIMITS.MAX_PER_ROW) {
    return {
      valid: false,
      errorTitle: "Board invalid",
      errorMessage: `Bottom row has ${bottomCards.length} cards. Maximum is ${BOARD_CREATOR_LIMITS.MAX_PER_ROW} per row.`,
    };
  }
  if (leftCards.length > BOARD_CREATOR_LIMITS.MAX_PER_ROW) {
    return {
      valid: false,
      errorTitle: "Board invalid",
      errorMessage: `Left row has ${leftCards.length} cards. Maximum is ${BOARD_CREATOR_LIMITS.MAX_PER_ROW} per row.`,
    };
  }
  if (rightCards.length > BOARD_CREATOR_LIMITS.MAX_PER_ROW) {
    return {
      valid: false,
      errorTitle: "Board invalid",
      errorMessage: `Right row has ${rightCards.length} cards. Maximum is ${BOARD_CREATOR_LIMITS.MAX_PER_ROW} per row.`,
    };
  }

  const portCards = allCards.filter((c) => c.subtype === "port");
  if (portCards.length > BOARD_CREATOR_LIMITS.MAX_AIRPORTS) {
    return {
      valid: false,
      errorTitle: "Board invalid",
      errorMessage: `Board has ${portCards.length} airports. Maximum is ${BOARD_CREATOR_LIMITS.MAX_AIRPORTS}.`,
    };
  }
  const airportCodes = getUsedAirportCodes(portCards);
  const airportNames = portCards.map((c) => c.name?.replace(" Airport", "").trim().toUpperCase() ?? "");
  const invalidAirport = airportNames.find((n) => n && !/^[A-Z]{3}$/.test(n));
  if (invalidAirport) {
    return {
      valid: false,
      errorTitle: "Board invalid",
      errorMessage: `Airport name must be a 3-letter IATA code (e.g. "ATL Airport"). Invalid: "${invalidAirport}".`,
    };
  }
  if (airportCodes.size !== portCards.length) {
    return {
      valid: false,
      errorTitle: "Board invalid",
      errorMessage: "Each airport must have a unique 3-letter IATA code.",
    };
  }
  for (const code of airportCodes) {
    if (!TOP_10_AIRPORT_IATA_CODES.includes(code)) {
      return {
        valid: false,
        errorTitle: "Board invalid",
        errorMessage: `Airport code "${code}" is not allowed. Use one of: ${TOP_10_AIRPORT_IATA_CODES.join(", ")}.`,
      };
    }
  }

  const waterCount = allCards.filter((c) => c.name === "Water Company").length;
  const gasCount = allCards.filter((c) => c.name === "Gas Company").length;
  const electricCount = allCards.filter((c) => c.name === "Electric Company").length;
  if (waterCount > BOARD_CREATOR_LIMITS.MAX_PER_UTILITY) {
    return { valid: false, errorTitle: "Board invalid", errorMessage: "Only 1 Water Company card is allowed." };
  }
  if (gasCount > BOARD_CREATOR_LIMITS.MAX_PER_UTILITY) {
    return { valid: false, errorTitle: "Board invalid", errorMessage: "Only 1 Gas Company card is allowed." };
  }
  if (electricCount > BOARD_CREATOR_LIMITS.MAX_PER_UTILITY) {
    return { valid: false, errorTitle: "Board invalid", errorMessage: "Only 1 Electric Company card is allowed." };
  }

  const specialNames = ["Treasure", "Surprise", "Luxury Tax", "Income Tax"] as const;
  for (const name of specialNames) {
    const count = allCards.filter((c) => c.icon === "special" && c.name === name).length;
    if (count > BOARD_CREATOR_LIMITS.MAX_PER_SPECIAL_NAME) {
      return {
        valid: false,
        errorTitle: "Board invalid",
        errorMessage: `Maximum ${BOARD_CREATOR_LIMITS.MAX_PER_SPECIAL_NAME} ${name} cards allowed. Board has ${count}.`,
      };
    }
  }

  const countryCards = allCards.filter((c) => c.icon !== "special" && c.icon !== "property");
  const countByCountry = new Map<string, number>();
  for (const c of countryCards) {
    const icon = c.icon ?? "";
    countByCountry.set(icon, (countByCountry.get(icon) ?? 0) + 1);
  }
  for (const [countryCode, count] of countByCountry) {
    if (count > BOARD_CREATOR_LIMITS.MAX_PER_COUNTRY) {
      const countryName = countries.getName(countryCode, "en") || countryCode;
      return {
        valid: false,
        errorTitle: "Board invalid",
        errorMessage: `Maximum ${BOARD_CREATOR_LIMITS.MAX_PER_COUNTRY} ${countryName} cards allowed. Board has ${count}.`,
      };
    }
  }

  return { valid: true };
}

interface MonopolyBoardCreatorProps {
  boardNameDiff: string;
  setBoardName: (name: string) => void;
  setBoardNameDiff: (name: string) => void;
}

interface CityInsertionProps {
  dirn: string;
  data: { country: string; city: string; price: number };
  setData: (data: { country: string; city: string; price: number }) => void;
  onInsert: (card: Card, dirn: string) => void;
}
function CityInsertion({ dirn, data, setData, onInsert }: CityInsertionProps) {
  const { country, city, price } = data;
  const countryId = useId();
  const cityId = useId();
  const priceId = useId();

  const setCountry = (newCountry: string) => {
    setData({ country: newCountry, city: "", price: 0 });
  };

  const setCity = (newCity: string) => {
    setData({ ...data, city: newCity, price: getCityPrice(newCity) });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);
    setData({ ...data, price: value });
  };

  return (
    <div className="max-h-[50vh] w-full overflow-y-scroll">
      <div className="w-full flex flex-col-reverse md:flex-row justify-center gap-x-4 items-center p-4">
        <div className="insertion-left">
          <div className="flex flex-col gap-y-2">
            <Label htmlFor={countryId}>Country</Label>

            <div className="flex items-center gap-x-3">
              <SelectCountry
                id={countryId}
                value={country}
                onChange={setCountry}
              />
            </div>
            <Label htmlFor={cityId}>City</Label>
            <SelectCity
              id={cityId}
              countryCode={country}
              value={city}
              onChange={setCity}
              disabled={!country}
            />
            <Label htmlFor={priceId}>Price</Label>
            <MobileNumberInput
              id={priceId}
              min={60}
              max={700}
              className="w-[100px] mb-2"
              value={price || ""}
              onChange={handleChange}
            />
          </div>
        </div>
        <div className="insertion-right">
          <div className="flex flex-col w-[90px] h-[150px]">
            <MonopolyCard
              direction="top"
              card={{
                name: city == "" ? "City Name" : city,
                icon: country,
                price: price || 0,
              }}
            />
          </div>
        </div>
      </div>
      <div className="flex w-full justify-end items-center px-4 pb-6">
        <Button
          className="mt-3"
          disabled={city == "" || country == ""}
          onClick={() => {
            onInsert(
              {
                name: city == "" ? "City Name" : city,
                icon: country,
                price: price || 0,
              },
              dirn
            );
          }}
        >
          Insert
        </Button>
      </div>
    </div>
  );
}

const ItemTypes = {
  CARD: "card",
};

interface DraggableMonopolyCardProps {
  card: Card;
  index: number;
  direction: string;
  dirClass?: string;
  moves: any;
  moveCard: (
    dragIndex: number,
    hoverIndex: number,
    sourceDirection: string,
    targetDirection: string
  ) => void;
  removeCard: (index: number, direction: string) => void;
}

interface DragItem {
  index: number;
  id: string;
  type: string;
  direction: string;
  card: Card;
}

const DraggableMonopolyCard = ({
  card,
  index,
  direction,
  dirClass,
  moveCard,
  removeCard,
}: DraggableMonopolyCardProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [{ handlerId }, drop] = useDrop<
    DragItem,
    void,
    { handlerId: Identifier | null }
  >({
    accept: ItemTypes.CARD,
    collect(monitor: DropTargetMonitor) {
      return {
        handlerId: monitor.getHandlerId(),
      };
    },
    hover(item: DragItem, monitor: DropTargetMonitor) {
      if (!ref.current) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;
      const sourceDirection = item.direction;

      if (dragIndex === hoverIndex && sourceDirection === direction) {
        return;
      }

      const hoverBoundingRect = ref.current?.getBoundingClientRect();
      const clientOffset = monitor.getClientOffset();

      if (direction === "top" || direction === "bottom") {
        const hoverMiddleX =
          (hoverBoundingRect.right - hoverBoundingRect.left) / 2;
        const hoverClientX =
          (clientOffset as XYCoord).x - hoverBoundingRect.left;
        if (dragIndex < hoverIndex && hoverClientX < hoverMiddleX) {
          return;
        }
        if (dragIndex > hoverIndex && hoverClientX > hoverMiddleX) {
          return;
        }
      } else {
        const hoverMiddleY =
          (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
        const hoverClientY =
          (clientOffset as XYCoord).y - hoverBoundingRect.top;
        if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
          return;
        }
        if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
          return;
        }
      }

      moveCard(dragIndex, hoverIndex, sourceDirection, direction);

      item.index = hoverIndex;
      item.direction = direction;
    },
  });

  const [{ isDragging }, drag] = useDrag({
    type: ItemTypes.CARD,
    item: () => {
      return { card, index, direction, type: ItemTypes.CARD };
    },
    collect: (monitor: DragSourceMonitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const opacity = isDragging ? 0 : 1;
  drag(drop(ref));

  return (
    <div className="h-full flex-1 relative">
      <div
        ref={ref}
        style={{ opacity }}
        data-handler-id={handlerId}
        className="h-full"
      >
        <MonopolyCard
          card={card}
          direction={direction}
          dirClass={dirClass}
        />
      </div>
      <Button
        variant={"destructive"}
        className="absolute -top-1 -right-0 z-50 p-1 h-4 w-4 rounded-full"
        onClick={() => removeCard(index, direction)}
      >
        <div className="size-3 flex justify-center items-center">
          <h1>×</h1>
        </div>
      </Button>
    </div>
  );
};

export default function MonopolyBoardCreator({
  boardNameDiff,
  setBoardName,
  setBoardNameDiff,
}: MonopolyBoardCreatorProps) {
  const params = useParams();
  const [topCards, setTopCards] = useState<Card[]>([]);
  const [leftCards, setLeftCards] = useState<Card[]>([]);
  const [bottomCards, setBottomCards] = useState<Card[]>([]);
  const [rightCards, setRightCards] = useState<Card[]>([]);
  const [insertionData, setInsertionData] = useState<
    Record<string, { country: string; city: string; price: number }>
  >({});
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  // Use the same background styling as the live Monopoly board for a consistent look.
  const activeThemeId =
    useMonopolyStore((state) => state.theme) ?? "default";
  const themeConfig = useMemo(
    () => getMonopolyTheme(activeThemeId),
    [activeThemeId]
  );
  const boardBackgroundStyle = useMemo(() => {
    if (themeConfig.board?.containerBackground) {
      return { background: themeConfig.board.containerBackground };
    }
    // Fallback: subtle dark vignette similar to the classic board container.
    return {
      background:
        "radial-gradient(ellipse 120% 120% at 50% 50%, rgba(15,23,42,0.35) 0%, transparent 55%), linear-gradient(180deg, #020617 0%, #020617 40%, #000000 100%)",
    };
  }, [themeConfig.board]);

  const getCards = (dirn: string) => {
    if (dirn === "top") return topCards;
    if (dirn === "left") return leftCards;
    if (dirn === "bottom") return bottomCards;
    if (dirn === "right") return rightCards;
    if (dirn === "all")
      return [...topCards, ...rightCards, ...bottomCards, ...leftCards];
    return [];
  };

  const setCards = (dirn: string, cards: Card[]) => {
    if (dirn === "top") setTopCards(cards);
    else if (dirn === "left") setLeftCards(cards);
    else if (dirn === "bottom") setBottomCards(cards);
    else if (dirn === "right") setRightCards(cards);
  };

  const moveCard = (
    dragIndex: number,
    hoverIndex: number,
    sourceDirection: string,
    targetDirection: string
  ) => {
    if (sourceDirection === targetDirection) {
      const cards = [...getCards(sourceDirection)];
      const [draggedCard] = cards.splice(dragIndex, 1);
      cards.splice(hoverIndex, 0, draggedCard);
      setCards(sourceDirection, cards);
    } else {
      const sourceCards = [...getCards(sourceDirection)];
      const [draggedCard] = sourceCards.splice(dragIndex, 1);
      const targetCards = [...getCards(targetDirection)];
      targetCards.splice(hoverIndex, 0, draggedCard);
      setCards(sourceDirection, sourceCards);
      setCards(targetDirection, targetCards);
    }
  };

  const removeCard = (index: number, direction: string) => {
    const cards = [...getCards(direction)];
    cards.splice(index, 1);
    setCards(direction, cards);
  };

  const InsertHandler = (card: Card, dirn: string) => {
    let cardToInsert = card;
    if (card.subtype === "port") {
      const allCards = getCards("all");
      const code = nextUnusedAirportCode(allCards);
      if (!code) {
        toast.error("Limit reached", { description: "No more unique airport codes available (max 4 airports)." });
        return;
      }
      cardToInsert = { ...card, name: `${code} Airport` };
    }

    const validator = InsertionValidator(cardToInsert, dirn);
    if (validator === true) {
      dirn == "top"
        ? setTopCards([...topCards, cardToInsert])
        : dirn == "left"
        ? setLeftCards([...leftCards, cardToInsert])
        : dirn == "bottom"
        ? setBottomCards([...bottomCards, cardToInsert])
        : setRightCards([...rightCards, cardToInsert]);

      toast.success(`${cardToInsert.name} inserted successfully`);
    } else {
      if (
        validator &&
        "errorTitle" in validator &&
        "errorMessage" in validator
      ) {
        toast.error(validator.errorTitle, {
          description: validator.errorMessage,
        });
      }
    }
  };

  // Clip top row so it never draws into the right 15% (jail corner). Prevents jail/card overlap in preview.
  const rowClasses: Record<string, string> = {
    top: "w-full h-[15%] flex justify-center items-center absolute top-0 left-0 overflow-hidden [clip-path:inset(0_15%_0_0)]",
    left: "h-[15%] w-full -rotate-90 origin-bottom-left translate-x-[15%] absolute bottom-0 right-0 flex flex-col justify-center items-center",
    right:
      "h-[15%] w-full rotate-90 origin-bottom-right -translate-x-[15%] absolute bottom-0 right-0 flex flex-col justify-center items-center",
    bottom:
      "w-full h-[15%] absolute bottom-0 left-0 flex justify-center items-center",
  };

  const buttonPositions = [
    // Row buttons
    { key: "top-row", styles: "top-[15%] left-1/2 -translate-x-1/2" },
    { key: "bottom-row", styles: "bottom-[15%] left-1/2 -translate-x-1/2" },
    { key: "left-row", styles: "left-[15%] top-1/2 -translate-y-1/2" },
    { key: "right-row", styles: "right-[15%] top-1/2 -translate-y-1/2" },
    // Corner buttons
    {
      key: "top-left-corner",
      styles: "top-[7.5%] left-[7.5%] -translate-x-1/2 -translate-y-1/2",
    },
    {
      key: "top-right-corner",
      styles: "top-[7.5%] right-[7.5%] translate-x-1/2 -translate-y-1/2",
    },
    {
      key: "bottom-left-corner",
      styles: "bottom-[7.5%] left-[7.5%] -translate-x-1/2 translate-y-1/2",
    },
    {
      key: "bottom-right-corner",
      styles: "bottom-[7.5%] right-[7.5%] translate-x-1/2 translate-y-1/2",
    },
  ];

  function PropertyInsertion({ dirn }: { dirn: string }) {
    const allCards = getCards("all");
    const portCount = allCards.filter((c) => c.subtype === "port").length;
    const waterCount = allCards.filter((c) => c.name === "Water Company").length;
    const gasCount = allCards.filter((c) => c.name === "Gas Company").length;

    const airportAtLimit = portCount >= BOARD_CREATOR_LIMITS.MAX_AIRPORTS;
    const waterAtLimit = waterCount >= BOARD_CREATOR_LIMITS.MAX_PER_UTILITY;
    const gasAtLimit = gasCount >= BOARD_CREATOR_LIMITS.MAX_PER_UTILITY;

    const insertProperty = (card: Card) => {
      InsertHandler(card, dirn);
    };

    return (
      <>
        <div className="w-full flex flex-wrap gap-3">
          <div className="w-[90px] h-[150px] relative">
            <div className="transition cursor-pointer absolute top-0 left-0 w-full h-full z-10 flex flex-col justify-center items-center gap-1">
              <Button
                size="icon"
                className="rounded-full !h-7 !w-7 !p-0"
                disabled={airportAtLimit}
                onClick={() =>
                  insertProperty({
                    name: "Airport",
                    icon: "property",
                    price: 200,
                    subtype: "port",
                  })
                }
              >
                <PlusIcon />
              </Button>
              {airportAtLimit && (
                <span className="text-[10px] text-muted-foreground">Max {BOARD_CREATOR_LIMITS.MAX_AIRPORTS}</span>
              )}
            </div>
            <MonopolyCard
              card={{ name: "Airport", icon: "property", price: 200, subtype: "port" }}
              direction={dirn}
            />
          </div>
          <div className="w-[90px] h-[150px] relative">
            <div className="transition cursor-pointer absolute top-0 left-0 w-full h-full z-10 flex flex-col justify-center items-center gap-1">
              <Button
                size="icon"
                className="rounded-full !h-7 !w-7 !p-0"
                disabled={waterAtLimit}
                onClick={() =>
                  insertProperty({
                    name: "Water Company",
                    icon: "property",
                    price: 150,
                    subtype: "company",
                  })
                }
              >
                <PlusIcon />
              </Button>
              {waterAtLimit && (
                <span className="text-[10px] text-muted-foreground">Max {BOARD_CREATOR_LIMITS.MAX_PER_UTILITY}</span>
              )}
            </div>
            <MonopolyCard
              card={{ name: "Water Company", icon: "property", price: 150, subtype: "company" }}
              direction={dirn}
            />
          </div>
          <div className="w-[90px] h-[150px] relative">
            <div className="transition cursor-pointer absolute top-0 left-0 w-full h-full z-10 flex flex-col justify-center items-center gap-1">
              <Button
                size="icon"
                className="rounded-full !h-7 !w-7 !p-0"
                disabled={gasAtLimit}
                onClick={() =>
                  insertProperty({
                    name: "Gas Company",
                    icon: "property",
                    price: 150,
                    subtype: "company",
                  })
                }
              >
                <PlusIcon />
              </Button>
              {gasAtLimit && (
                <span className="text-[10px] text-muted-foreground">Max {BOARD_CREATOR_LIMITS.MAX_PER_UTILITY}</span>
              )}
            </div>
            <MonopolyCard
              card={{ name: "Gas Company", icon: "property", price: 150, subtype: "company" }}
              direction={dirn}
            />
          </div>
        </div>
      </>
    );
  }

  function SpecialInsertion({ dirn }: { dirn: string }) {
    const allCards = getCards("all");
    const treasureCount = allCards.filter((c) => c.icon === "special" && c.name === "Treasure").length;
    const surpriseCount = allCards.filter((c) => c.icon === "special" && c.name === "Surprise").length;
    const luxuryTaxCount = allCards.filter((c) => c.icon === "special" && c.name === "Luxury Tax").length;
    const incomeTaxCount = allCards.filter((c) => c.icon === "special" && c.name === "Income Tax").length;

    const treasureAtLimit = treasureCount >= BOARD_CREATOR_LIMITS.MAX_PER_SPECIAL_NAME;
    const surpriseAtLimit = surpriseCount >= BOARD_CREATOR_LIMITS.MAX_PER_SPECIAL_NAME;
    const luxuryTaxAtLimit = luxuryTaxCount >= BOARD_CREATOR_LIMITS.MAX_PER_SPECIAL_NAME;
    const incomeTaxAtLimit = incomeTaxCount >= BOARD_CREATOR_LIMITS.MAX_PER_SPECIAL_NAME;

    return (
      <>
        <div className="w-full flex flex-wrap gap-3">
          <div className="w-[90px] h-[150px] relative">
            <div className="transition cursor-pointer absolute top-0 left-0 w-full h-full z-10 flex flex-col justify-center items-center gap-1">
              <Button
                size="icon"
                className="rounded-full !h-7 !w-7 !p-0"
                disabled={treasureAtLimit}
                onClick={() =>
                  InsertHandler(
                    { name: "Treasure", icon: "special", price: 0, subtype: "special" },
                    dirn
                  )
                }
              >
                <PlusIcon />
              </Button>
              {treasureAtLimit && (
                <span className="text-[10px] text-muted-foreground">Max {BOARD_CREATOR_LIMITS.MAX_PER_SPECIAL_NAME}</span>
              )}
            </div>
            <MonopolyCard
              card={{ name: "Treasure", icon: "special", price: 0, subtype: "special" }}
              direction={dirn}
            />
          </div>
          <div className="w-[90px] h-[150px] relative">
            <div className="transition cursor-pointer absolute top-0 left-0 w-full h-full z-10 flex flex-col justify-center items-center gap-1">
              <Button
                size="icon"
                className="rounded-full !h-7 !w-7 !p-0"
                disabled={surpriseAtLimit}
                onClick={() =>
                  InsertHandler(
                    { name: "Surprise", icon: "special", price: 0, subtype: "special" },
                    dirn
                  )
                }
              >
                <PlusIcon />
              </Button>
              {surpriseAtLimit && (
                <span className="text-[10px] text-muted-foreground">Max {BOARD_CREATOR_LIMITS.MAX_PER_SPECIAL_NAME}</span>
              )}
            </div>
            <MonopolyCard
              card={{ name: "Surprise", icon: "special", price: 0, subtype: "special" }}
              direction={dirn}
            />
          </div>
          <div className="w-[90px] h-[150px] relative">
            <div className="transition cursor-pointer absolute top-0 left-0 w-full h-full z-10 flex flex-col justify-center items-center gap-1">
              <Button
                size="icon"
                className="rounded-full !h-7 !w-7 !p-0"
                disabled={luxuryTaxAtLimit}
                onClick={() =>
                  InsertHandler(
                    { name: "Luxury Tax", icon: "special", price: 0, subtype: "tax" },
                    dirn
                  )
                }
              >
                <PlusIcon />
              </Button>
              {luxuryTaxAtLimit && (
                <span className="text-[10px] text-muted-foreground">Max {BOARD_CREATOR_LIMITS.MAX_PER_SPECIAL_NAME}</span>
              )}
            </div>
            <MonopolyCard
              card={{ name: "Luxury Tax", icon: "special", price: 0, subtype: "tax" }}
              direction={dirn}
            />
          </div>
          <div className="w-[90px] h-[150px] relative">
            <div className="transition cursor-pointer absolute top-0 left-0 w-full h-full z-10 flex flex-col justify-center items-center gap-1">
              <Button
                size="icon"
                className="rounded-full !h-7 !w-7 !p-0"
                disabled={incomeTaxAtLimit}
                onClick={() =>
                  InsertHandler(
                    { name: "Income Tax", icon: "special", price: 0, subtype: "tax" },
                    dirn
                  )
                }
              >
                <PlusIcon />
              </Button>
              {incomeTaxAtLimit && (
                <span className="text-[10px] text-muted-foreground">Max {BOARD_CREATOR_LIMITS.MAX_PER_SPECIAL_NAME}</span>
              )}
            </div>
            <MonopolyCard
              card={{ name: "Income Tax", icon: "special", price: 0, subtype: "tax" }}
              direction={dirn}
            />
          </div>
        </div>
      </>
    );
  }

  function InsertionValidator(
    newCard: Card,
    dirn: string
  ): boolean | { errorTitle: string; errorMessage: string } {
    const cards = getCards("all");

    //Check if the card is already in the board

    if (dirn == "top") {
      if (topCards.length >= BOARD_CREATOR_LIMITS.MAX_PER_ROW) {
        return {
          errorTitle: "Limit reached",
          errorMessage: `You can only have ${BOARD_CREATOR_LIMITS.MAX_PER_ROW} cards in the top row`,
        };
      }
    } else if (dirn == "left") {
      if (leftCards.length >= BOARD_CREATOR_LIMITS.MAX_PER_ROW) {
        return {
          errorTitle: "Limit reached",
          errorMessage: `You can only have ${BOARD_CREATOR_LIMITS.MAX_PER_ROW} cards in the left row`,
        };
      }
    } else if (dirn == "bottom") {
      if (bottomCards.length >= BOARD_CREATOR_LIMITS.MAX_PER_ROW) {
        return {
          errorTitle: "Limit reached",
          errorMessage: `You can only have ${BOARD_CREATOR_LIMITS.MAX_PER_ROW} cards in the bottom row`,
        };
      }
    } else if (dirn == "right") {
      if (rightCards.length >= BOARD_CREATOR_LIMITS.MAX_PER_ROW) {
        return {
          errorTitle: "Limit reached",
          errorMessage: `You can only have ${BOARD_CREATOR_LIMITS.MAX_PER_ROW} cards in the right row`,
        };
      }
    }

    for (const card of cards) {
      if (
        card.name === newCard.name &&
        card.icon != "special" &&
        card.icon != "property"
      ) {
        return {
          errorTitle: "Card already exists",
          errorMessage:
            "The card you are trying to insert already exists in the board",
        };
      }
    }
    // Special cards: max 3 per name (Treasure, Surprise, each tax)
    if (newCard.icon == "special") {
      const sameNameCount = cards.filter(
        (c) => c.icon === "special" && c.name === newCard.name
      ).length;
      if (sameNameCount >= BOARD_CREATOR_LIMITS.MAX_PER_SPECIAL_NAME) {
        return {
          errorTitle: "Limit reached",
          errorMessage: `You can only have ${BOARD_CREATOR_LIMITS.MAX_PER_SPECIAL_NAME} ${newCard.name} cards in the board`,
        };
      }
    }

    // Airport (port) limit: max 4 total, each with unique IATA code
    if (newCard.subtype === "port") {
      const portCount = cards.filter((c) => c.subtype === "port").length;
      if (portCount >= BOARD_CREATOR_LIMITS.MAX_AIRPORTS) {
        return {
          errorTitle: "Limit reached",
          errorMessage: `You can have at most ${BOARD_CREATOR_LIMITS.MAX_AIRPORTS} airports on the board.`,
        };
      }
    }

    // Utility company limit: 1 each for Water, Gas, Electric (legacy)
    if (newCard.icon == "property" && newCard.subtype === "company") {
      const nameLower = newCard.name.toLowerCase();
      const isUtility =
        nameLower.includes("gas") ||
        nameLower.includes("water") ||
        nameLower.includes("electric");
      if (isUtility) {
        const sameUtilityCount = cards.filter(
          (c) => c.subtype === "company" && c.name === newCard.name
        ).length;
        if (sameUtilityCount >= BOARD_CREATOR_LIMITS.MAX_PER_UTILITY) {
          return {
            errorTitle: "Limit reached",
            errorMessage: `You can only have ${BOARD_CREATOR_LIMITS.MAX_PER_UTILITY} ${newCard.name} card in the board`,
          };
        }
      }
    }

    // City/country card limit: max 5 per country (icon = country code)
    if (newCard.icon != "special" && newCard.icon != "property") {
      const sameCountryCount = cards.filter(
        (c) => c.icon !== "special" && c.icon !== "property" && c.icon === newCard.icon
      ).length;
      if (sameCountryCount >= BOARD_CREATOR_LIMITS.MAX_PER_COUNTRY) {
        return {
          errorTitle: "Limit reached",
          errorMessage: `You can only have ${BOARD_CREATOR_LIMITS.MAX_PER_COUNTRY} ${countries.getName(
            newCard.icon,
            "en"
          )} cards in the board`,
        };
      }
    }

    return true;
  }

  // Build a MonopolyTheme-like payload from the current board creator state.
  function buildThemePayload(themeId: string, name: string) {
    return {
      themeId,
      name,
      isPublic: false,
      directions: [
        {
          direction: "top",
          cards: topCards ?? [],
        },
        {
          direction: "right",
          cards: rightCards ?? [],
        },
        {
          direction: "bottom",
          cards: bottomCards ?? [],
        },
        {
          direction: "left",
          cards: leftCards ?? [],
        },
        {
          direction: "corner",
          cards: [
            { name: "GO", icon: "corner", price: 0, subtype: "corner" },
            { name: "Jail", icon: "corner", price: 0, subtype: "corner" },
            { name: "Vacation", icon: "corner", price: 0, subtype: "corner" },
            { name: "Go to jail", icon: "corner", price: 0, subtype: "corner" },
          ],
        },
      ],
    };
  }

  //SAVE BOARD LOGIC (board layout + custom Monopoly theme)

  async function handleSave() {
    const validation = validateBoardForSave({
      topCards: topCards ?? [],
      rightCards: rightCards ?? [],
      bottomCards: bottomCards ?? [],
      leftCards: leftCards ?? [],
    });
    if (!validation.valid) {
      toast.error(validation.errorTitle, { description: validation.errorMessage });
      return;
    }

    const user = await getCurrentUser();
    if (!user) {
      toast.error("You must be logged in to save a board");
      return;
    }
    if (user.isAnonymous) {
      toast.error("Sign in with Google or email to save custom boards");
      return;
    }
    const token = await user.getIdToken();
    const boardId = params.boardId;

    // 1) Save the raw board layout for the creator.
    await apiPut(
      `${BACKEND_URL}/board/save/${boardId}`,
      {
        topCards: topCards,
        leftCards: leftCards,
        bottomCards: bottomCards,
        rightCards: rightCards,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    // 2) Also save a Monopoly theme that mirrors this layout so it can be
    //    used in the Monopoly theme selector / gameplay.
    try {
      const themeId = boardId || crypto.randomUUID();
      const themeName = boardNameDiff || "Custom Board";
      const payload = buildThemePayload(themeId, themeName);

      await apiPost(`${BACKEND_URL}/board/monopoly/themes`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      toast.success("Successfully saved board");
    } catch (err: unknown) {
      // Board was saved, but theme failed — keep this as a non-fatal warning.
      console.error(err);
      toast.success("Successfully saved board"); // Suppress theme error as requested
      return;
    }
  }

  const fetchBoard = async () => {
    setIsLoading(true);
    const user = await getCurrentUser();
    const token = await user?.getIdToken();
    try {
      const data = await apiGet<{ board: { name?: string; topCards?: Card[]; leftCards?: Card[]; bottomCards?: Card[]; rightCards?: Card[] } }>(`${BACKEND_URL}/board/${params.boardId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("[MonopolyBoardCreator] fetchBoard response:", data);

      const boardName = data?.board?.name || "Untitled Board";
      setBoardName(boardName);
      setBoardNameDiff(boardName);

      setTopCards(data?.board?.topCards || []);
      setLeftCards(data?.board?.leftCards || []);
      setBottomCards(data?.board?.bottomCards || []);
      setRightCards(data?.board?.rightCards || []);
      
      // Successfully fetched -> Remove 'new' param to avoid confusion on refresh
      if (searchParams.get("new")) {
         searchParams.delete("new");
         navigate({
            pathname: location.pathname,
            search: searchParams.toString(),
         }, { replace: true });
      }

    } catch (error: unknown) {
      // If 404, implies it really is a new board or doesn't exist.
      // If "new=true" was set, we can respect the empty state.
      console.error("[MonopolyBoardCreator] fetchBoard error:", error);
      if (isApiError(error) && error.response?.status === 404) {
          if (!searchParams.get("new")) {
             // If not explicitly new, maybe redirect to home or show error
             // For now, treat as empty new board (which is what the user might expect if they just created it)
             setTopCards([]);
             setLeftCards([]);
             setBottomCards([]);
             setRightCards([]);
          }
          // Don't return here, let finally block run
      } else {
          toast.error("Something went wrong loading the board");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // If boardId exists in the URL, try to fetch it first.
    // The "new=true" param might be leftover from creation or user intent, 
    // but if the board actually exists in backend, we should respect the saved data.
    if (params.boardId) {
       fetchBoard();
    } else if (searchParams.get("new")) {
      setTopCards([]);
      setLeftCards([]);
      setBottomCards([]);
      setRightCards([]);
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }, []); // Only run once on mount, or when params.boardId changes if needed (but params is usually stable)

  return (
      <section className="flex flex-col gap-y-3 h-full w-full items-center justify-center">
        <div className="flex w-full items-center justify-center pb-4">
          <Button
            className="ml-3"
            onClick={() => {
              handleSave();
            }}
          >
            Save Board <DicesIcon />
          </Button>
        </div>
        <div
          className="monopoly-board monopoly-board-container w-full max-w-[calc(100vh)] md:h-full aspect-square game-container relative flex justify-center items-center overflow-hidden"
          style={boardBackgroundStyle}
        >
          {isLoading ? (
            <div className="flex flex-col items-center justify-center gap-4 text-white">
              <Loader2Icon className="h-12 w-12 animate-spin text-primary" />
              <p className="text-lg font-medium">Loading board...</p>
            </div>
          ) : (
            <>
          {/* Themed full-board background layers to match live Monopoly board */}
          {themeConfig.board?.hasCustomBackgroundLayer && activeThemeId === "space" && (
            <div className="absolute inset-0 rounded-[24px] z-0 pointer-events-none">
              <SpaceBoardBackground />
            </div>
          )}
          {themeConfig.board?.hasCustomBackgroundLayer && activeThemeId === "ancient" && (
            <div
              className="absolute rounded-[24px] z-0 pointer-events-none"
              style={{
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                width: "100%",
                height: "100%",
                backgroundImage: "url(/themes/monopoly/ancient_background.webp)",
                backgroundSize: "100% 100%",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                opacity: 0.12,
              }}
            />
          )}
          {themeConfig.board?.hasCustomBackgroundLayer && activeThemeId === "nature" && (
            <div
              className="absolute rounded-[24px] z-0 pointer-events-none"
              style={{
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                width: "100%",
                height: "100%",
                backgroundImage: "url(/themes/monopoly/nature/nature_background.webp)",
                backgroundSize: "100% 100%",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                opacity: 0.55,
              }}
            />
          )}

          {/* Top Row */}
          <div className={rowClasses.top}>
            <div className="h-full w-[70%] flex justify-center items-center">
              {topCards && topCards.length > 0 ? (
                topCards.map((card, index) => (
                  <DraggableMonopolyCard
                    key={`top-${index}`}
                    index={index}
                    card={card}
                    direction="top"
                    dirClass={`card-top-${index + 1}`}
                    moves={{}}
                    moveCard={moveCard}
                    removeCard={removeCard}
                  />
                ))
              ) : (
                <span className="text-muted-foreground text-xs sm:text-sm text-center whitespace-nowrap">
                  Tap + to add cards
                </span>
              )}
            </div>
          </div>

          {/* Left Row */}
          <div className={rowClasses.left}>
            <div className="h-full w-[70%] flex justify-center items-center">
              {leftCards && leftCards.length > 0 ? (
                leftCards.map((card, index) => (
                  <DraggableMonopolyCard
                    key={`left-${index}`}
                    index={index}
                    card={card}
                    direction="left"
                    dirClass={`card-left-${index + 1}`}
                    moves={{}}
                    moveCard={moveCard}
                    removeCard={removeCard}
                  />
                ))
              ) : (
                <span className="text-muted-foreground text-xs sm:text-sm text-center whitespace-nowrap">
                  Tap + to add cards
                </span>
              )}
            </div>
          </div>

          {/* Bottom Row */}
          <div className={rowClasses.bottom}>
            <div className="h-full w-[70%] flex justify-center items-center">
              {bottomCards && bottomCards.length > 0 ? (
                bottomCards.map((card, index) => (
                  <DraggableMonopolyCard
                    key={`bottom-${index}`}
                    index={index}
                    card={card}
                    direction="bottom"
                    dirClass={`card-bottom-${index + 1}`}
                    moves={{}}
                    moveCard={moveCard}
                    removeCard={removeCard}
                  />
                ))
              ) : (
                <span className="text-muted-foreground text-xs sm:text-sm text-center whitespace-nowrap">
                  Tap + to add cards
                </span>
              )}
            </div>
          </div>

          {/* Right Row */}
          <div className={rowClasses.right}>
            <div className="h-full w-[70%] flex justify-center items-center">
              {rightCards && rightCards.length > 0 ? (
                rightCards.map((card, index) => (
                  <DraggableMonopolyCard
                    key={`right-${index}`}
                    index={index}
                    card={card}
                    direction="right"
                    dirClass={`card-right-${index + 1}`}
                    moves={{}}
                    moveCard={moveCard}
                    removeCard={removeCard}
                  />
                ))
              ) : (
                <span className="text-muted-foreground text-xs sm:text-sm text-center whitespace-nowrap">
                  Tap + to add cards
                </span>
              )}
            </div>
          </div>

          <CornerCard dirn="tl" imagePath="/start.webp" name="GO" />
          {/* Creator-only: constrain jail to top-right 15% so it never overlaps the top row */}
          <div className="creator-jail-cell absolute top-0 right-0 w-[15%] h-[15%] overflow-hidden z-20">
            <JailCornerCard jailStyle={themeConfig.jail} />
            <JailBarsOverlay jailStyle={themeConfig.jail} fillContainer />
          </div>
          <CornerCard dirn="br" imagePath="/vacation.webp" name="Vacation" />
          <CornerCard dirn="bl" imagePath="/gotojail.webp" name="Go to jail" />

          {buttonPositions.map((pos) => {
            const rowKey = pos.key.split("-")[0];
            const rowFull =
              (rowKey === "top" && topCards.length >= BOARD_CREATOR_LIMITS.MAX_PER_ROW) ||
              (rowKey === "bottom" && bottomCards.length >= BOARD_CREATOR_LIMITS.MAX_PER_ROW) ||
              (rowKey === "left" && leftCards.length >= BOARD_CREATOR_LIMITS.MAX_PER_ROW) ||
              (rowKey === "right" && rightCards.length >= BOARD_CREATOR_LIMITS.MAX_PER_ROW);
            return (
            <Drawer key={pos.key}>
              <DrawerTrigger asChild>
                {!pos.key.includes("corner") && (
                  <Button
                    onClick={(e) => e.currentTarget.blur()}
                    disabled={rowFull}
                    className={`absolute p-2 m-4 h-8 w-8 rounded-full ${pos.styles}`}
                    title={rowFull ? `Row full (max ${BOARD_CREATOR_LIMITS.MAX_PER_ROW} cards)` : undefined}
                  >
                    <PlusIcon />
                  </Button>
                )}
              </DrawerTrigger>
              <DrawerContent className="max-h-[80vh]">
                <DrawerHeader>
                  <DrawerTitle>
                    Insert card at {pos.key.replace("-", " ")}
                  </DrawerTitle>
                  <DrawerDescription>
                    Select the card you want to insert at{" "}
                    {pos.key.replace("-", " ")}
                  </DrawerDescription>
                </DrawerHeader>
                <div className="card-insertion w-full justify-center items-center flex flex-col gap-y-2 px-4">
                  <Tabs defaultValue="City">
                    <TabsList>
                      <TabsTrigger value="City">City</TabsTrigger>
                      <TabsTrigger value="Utility">Utility</TabsTrigger>
                      <TabsTrigger value="Special">Special</TabsTrigger>
                    </TabsList>
                    <TabsContent value="City" className="p-5">
                      <CityInsertion
                        dirn={pos.key.split("-")[0]}
                        data={
                          insertionData[pos.key] || {
                            country: "",
                            city: "",
                            price: 0,
                          }
                        }
                        setData={(data) => {
                          setInsertionData((prev) => ({
                            ...prev,
                            [pos.key]: data,
                          }));
                        }}
                        onInsert={InsertHandler}
                      />
                    </TabsContent>
                    <TabsContent value="Utility">
                      <PropertyInsertion dirn={pos.key.split("-")[0]} />
                    </TabsContent>
                    <TabsContent value="Special">
                      <SpecialInsertion dirn={pos.key.split("-")[0]} />
                    </TabsContent>
                  </Tabs>
                </div>
                <DrawerFooter></DrawerFooter>
              </DrawerContent>
            </Drawer>
          );
          })}

          <div
            className="inner-container bg-background flex flex-col justify-start items-center gap-4"
            style={{ height: "70%", width: "70%" }}
          >
            {/* You can add creator-specific UI here */}
          </div>
            </>
          )}
        </div>
      </section>
  );
}
