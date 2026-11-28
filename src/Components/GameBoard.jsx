import Row from "./Row";

function GameBoard({ pastGuesses, currentGuess }) {
  return (
    <div className="game-board">
      {Array.from({ length: 6 }).map((_, index) => {
        let guess = "";
        let colors = [];

        if (pastGuesses[index]) {
          guess = pastGuesses[index].word;
          colors = pastGuesses[index].colors;
        } else if (index === pastGuesses.length) {
          guess = currentGuess;
        }

        return <Row key={index} guess={guess} colors={colors} />;
      })}
    </div>
  );
}

export default GameBoard;
