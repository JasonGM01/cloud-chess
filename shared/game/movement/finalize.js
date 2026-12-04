import { GetKing } from "../pieces/getPiece.js";
import Promote from "../pieces/promote.js";
// import { ValidateCheck, ValidateCheckmate, ValidateStalemate } from "../validators/kingValidation.js";
import { ValidatePawnPromo } from "../validators/pawnValidation.js";

function Simulation(endRow, piece) {
    if (piece == null) return false;

    piece.hasMoved = true;

    // console.log("Pawn promote");
    if (ValidatePawnPromo(endRow, piece)) Promote(piece);

    // console.log("Sim pass");
    return true;
}

export default Simulation;