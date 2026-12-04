import CreatePieces from "../pieces/createPieces.js";

function Test(board){

    board[0][7] = CreatePieces("King", "Black");
    // board[0][0] = CreatePieces("Rook", "Black");
    // board[0][7] = CreatePieces("Rook", "Black");
    // board[1][3] = CreatePieces("Pawn", "Black"); 
    board[2][6] = CreatePieces("King", "White");
    board[6][6] = CreatePieces("Pawn", "White");
    // board[7][3] = CreatePieces("Bishop", "White");
    // board[7][0] = CreatePieces("Rook", "White");
    // board[7][7] = CreatePieces("Rook", "White");
    

    return board;
};

export default Test;