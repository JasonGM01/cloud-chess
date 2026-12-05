function Square({piece, row, col, onSquareClick, hasMarker, turn, isSelected}){
    const symbols = {
    White: {
        King: "♔",
        Queen: "♕",
        Rook: "♖",
        Bishop: "♗",
        Knight: "♘",
        Pawn: "♙"
    },
    Black: {
        King: "♚",
        Queen: "♛",
        Rook: "♜",
        Bishop: "♝",
        Knight: "♞",
        Pawn: "♟"
    }
};
    const isLight = (row + col) % 2 == 0
    const squareColor = isLight ? "light" : "dark";
    return (
        <div  className={`square ${squareColor} ${(isSelected ? "selected-square" : "")}`} onClick={() => onSquareClick(row, col)}>
            {piece ? symbols[piece.color][piece.type] : null}
            {hasMarker && (
                <span className={
                    piece ? 
                    (piece.color != turn ? "capture-marker" : "castle-marker") : 
                    "move-marker"} 
                    />)}
        </div>
    );
}

export default Square;