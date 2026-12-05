import MovePiece from "../movement/movePiece.js";
import { GetPiece } from "../pieces/getPiece.js";

function GetLegalMove(board, startRow, startCol, turn, lastMove) {
    const markers = [];
    const piece = GetPiece(board, startRow, startCol);
    if (!piece) {
        return markers;
    }

    for (let i = 0; i <= 7; i++) {
        for (let j = 0; j <= 7; j++) {
            if (i == startRow && j == startCol) continue;
            const testBoard = structuredClone(board);
            if(MovePiece(testBoard, startRow, startCol, i, j, turn, true, lastMove)) {
                markers.push([i, j]);
            }
        }
    }

    return markers;
}

export default GetLegalMove