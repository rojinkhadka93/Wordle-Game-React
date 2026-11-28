import Tile from "./Tile";

function Row({ guess, colors }) {
  return (
    <div className="row">
      {Array.from({ length: 5 }).map((_, index) => (
        <Tile
          key={index}
          letter={guess[index] || ""}
          color={colors[index] || ""}
        />
      ))}
    </div>
  );
}

export default Row;
