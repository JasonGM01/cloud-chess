import { ValidateCheck, ValidateStalemate } from "./kingValidation.js";
import HasLegalMove from "./hasLegalMove.js";
import { GetKing } from "../pieces/getPiece.js";

function EvaluateGameState(board, turn, lastMove){
    const kingData = GetKing(board, turn)
    const king = kingData[0];
    const kingRow = kingData[1];
    const kingCol = kingData[2];

    const check = ValidateCheck(board, kingRow, kingCol);
    const legalMove = HasLegalMove(board, king, turn, lastMove);

    const stalemate = (!check && !legalMove)
    const checkMate = (check && !legalMove)

    const data = {
        check: check,
        stalemate: stalemate,
        legal_move: legalMove,
        checkmate: checkMate
    };

    return data;
}

export default EvaluateGameState;