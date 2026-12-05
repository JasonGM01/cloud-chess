import Square from "./Square";

function ChessBoard({board, onSquareClick, markers, turn, selectedStart, playerColor}){
    return (
        <div className="chessboard">
            {board.map((row, rowIndex) => {
                return(
                    <div key={rowIndex} className="board-row">
                        {row.map((square, colIndex) => {
                            const actualRow = playerColor == "White" ? 7 - rowIndex : rowIndex;
                            const actualCol = playerColor == "White" ? 7 - colIndex : colIndex;
                            const hasMarker = markers.some(marker => 
                                marker[0] == actualRow && 
                                marker[1] == actualCol);

                            const isSelected = (
                                selectedStart != null &&
                                selectedStart.row == actualRow &&
                                selectedStart.col == actualCol);
                            
                            return (
                                <Square 
                                key={actualCol} 
                                piece={board[actualRow][actualCol]}
                                row={actualRow}
                                col={actualCol} 
                                onSquareClick={onSquareClick}
                                hasMarker={hasMarker}
                                turn={turn}
                                isSelected={isSelected}
                                />
                            );
                        })}
                    </div>
                );
            })}

        </div>
    );
}

export default ChessBoard;