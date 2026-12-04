import GetDestination from "../pieces/getDestination.js";
import { GetPiece } from "../pieces/getPiece.js";

export function ValidatePawnATK(board, startRow, startCol, endRow, endCol) {
    const piece = GetPiece(board, startRow, startCol);
    const target = GetDestination(board, endRow, endCol);
    const rowDistance = endRow - startRow;
    const colDistance = Math.abs(endCol - startCol);

    // console.log(piece);
    // console.log(rowDistance, colDistance);
    // console.log(target);
    if (piece == null) return false;
    if (target == null) return false;
    if (piece.color == "White" &&
        rowDistance == 1 &&
        colDistance == 1 &&
        piece.color != target.color) {
        return true;
    } else if(
        piece.color == "Black" &&
        rowDistance == -1 &&
        colDistance == 1 &&
        piece.color != target.color) {
            return true; 
    } else return false;
}

// export function ValidatePawnExtend(board, startRow, startCol, endRow) {
//     const piece = GetPiece(board, startRow, startCol);
//     const rowDistance = Math.abs(startRow - endRow);
//     if (piece.hasMoved == false && (rowDistance == 1 || rowDistance == 2)) return true;
//     else if (piece.hasMoved && (rowDistance == 1)) return true;
//     else return false;
// }

export function ValidatePawnPromo(endRow, piece) {
    if (piece.type != "Pawn") return false;
    if ((piece.color == "White" && endRow == 7) || (piece.color == "Black" && endRow == 0)) return true;
    return false;
}

export function ValidateEnPassant(board, startRow, startCol, endRow, endCol, lastMove){
    const piece = GetPiece(board, startRow, startCol);
    // console.log(piece);

    if (piece == null || piece.type != "Pawn") return false;
    
    // console.log(lastMove);
    // console.log(piece);
    if (lastMove == null || lastMove.type != "Pawn") return false; 
    
    const opponent = GetPiece(board, lastMove.endRow, lastMove.endCol);
    // console.log(opponent);
    if (opponent == null || opponent.type != "Pawn") return false;

    const lastMoveDistance = Math.abs(lastMove.startRow - lastMove.endRow);
    const rowDistance = endRow - startRow;
    const colDistance = endCol - startCol;    
    const atkRowDistance = Math.abs(rowDistance);
    const atkColDistance = Math.abs(colDistance);
    const forward = (piece.color == "White") ? 1 : -1;

    // console.log("Color check");
    if (lastMove.color == piece.color) return false;

    // console.log("Extend move check");
    if (lastMoveDistance != 2) return false;

    // console.log("same column check");
    if (lastMove.startCol != lastMove.endCol) return false;

    // console.log("Attack check");
    // console.log(atkRowDistance, atkColDistance);
    if (atkRowDistance != 1 || atkColDistance != 1) return false;

    // console.log("opponent location check");
    // console.log(forward, rowDistance)
    if (rowDistance != forward) return false;

    // console.log("destination check");
    if (GetDestination(board, endRow, endCol) != null) return false;

    // console.log("Row check");
    if (startRow != lastMove.endRow) return false;

    // console.log("Column check");
    if (endCol != lastMove.endCol) return false;

    // console.log("Color check 2");
    if (opponent.color == piece.color) return false;

    return true;
}