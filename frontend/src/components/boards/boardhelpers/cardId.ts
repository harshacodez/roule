import type { UnoCardProps } from "../board-components/uno/unoCard";

export default function CardConverter(id: string) {
  const cardDetails: UnoCardProps = {
    color: "black",
    number: "",
    id: id,
  };
  const color = id.split("")[0];
  color === "r"
    ? (cardDetails.color = "red")
    : color === "b"
    ? (cardDetails.color = "blue")
    : color === "g"
    ? (cardDetails.color = "green")
    : color === "y"
    ? (cardDetails.color = "yellow")
    : (cardDetails.color = "black");
  cardDetails.number = id.slice(1, id.length - 1);
  return cardDetails;
}
