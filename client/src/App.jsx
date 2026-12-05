import './App.css'
import { useState, useContext, useEffect, useRef } from 'react';
import { AuthContext } from './context/AuthContext.jsx';
import Board from '../../shared/board/board.js';
import StartBoard from '../../shared/board/startBoard.js';
import ChessBoard from './components/ChessBoard';
import { GetPiece } from '../../shared/game/pieces/getPiece.js';
import SendMove from './components/sendMove.js';
import LoadGame from './database/loadGame.js';
import { supabase } from './database/supabase.js';
import GameSelect from './components/GameSelect.jsx';
import GetLegalMove from '../../shared/game/validators/getLegalMove.js';

function App() {
  const session = useContext(AuthContext);
  const startBoard = Board();
  const latestVersion = useRef(-1);
  const selectionGeneration = useRef(0);
  const [gameStatus, setGameStatus] = useState(null);
  const [winnerID, setWinnerID] = useState(null);
  const [endReason, setEndReason] = useState(null);
  const [inCheck, setInCheck] = useState(false);
  const [board, setBoard] = useState(() => StartBoard(startBoard));
  const [turn, setTurn] = useState("White");
  const [selectedStart, setSelectedStart] = useState(null);
  const [gameid, setGameID] = useState(null);
  const [loadedGameID, setLoadedGameID] = useState(null);
  const [inviteCode, setInviteCode] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [lastMove, setLastMove] = useState(null);
  const [playerColor, setPlayerColor] = useState(null);
  const winnerColor = turn == "White" ? "Black" : "White";

  //game loading
  useEffect(() => {
    let cancelled = false;
    const selectGen = selectionGeneration.current;
    if (session && gameid) {
      LoadGame(gameid).then((loading) => {
        if (selectGen != selectionGeneration.current) { return; }
        if (loading && !cancelled) {
          if (loading.version > latestVersion.current) {
            latestVersion.current = loading.version;
            setPlayerColor(session.user.id == loading.white_player_id ?
              "White" :
              (session.user.id == loading.black_player_id ?
                "Black" : null
              ));
            setLoadedGameID(loading.id);
            setBoard(loading.board_state);
            setTurn(loading.turn);
            setInviteCode(loading.invite_code);
            setEndReason(loading.end_reason);
            setWinnerID(loading.winner_id);
            setGameStatus(loading.status);
            setInCheck(loading.in_check);
            setLastMove(loading.last_move);
            setMarkers([]);
            setSelectedStart(null);
          }
        }
      });
      return () => {
        cancelled = true;
      }
    }
  }, [session, gameid]);

  //realtime updates
  useEffect(() => {
    let cancelled = false;
    const selectGen = selectionGeneration.current;
    if (session && gameid) {
      const channel = supabase.channel(`room:game:${gameid}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "games",
            filter: `id=eq.${gameid}`
          },
          (payload) => {
            LoadGame(gameid).then((loading) => {
              if (selectGen != selectionGeneration.current) { return; }
              if (loading && !cancelled) {
                if (loading.version > latestVersion.current) {
                  latestVersion.current = loading.version;
                  setPlayerColor(session.user.id == loading.white_player_id ?
                    "White" :
                    (session.user.id == loading.black_player_id ?
                      "Black" : null
                    ));
                  setLoadedGameID(loading.id);
                  setBoard(loading.board_state);
                  setTurn(loading.turn);
                  setInviteCode(loading.invite_code);
                  setEndReason(loading.end_reason);
                  setWinnerID(loading.winner_id);
                  setGameStatus(loading.status);
                  setInCheck(loading.in_check);
                  setLastMove(loading.last_move);
                  setMarkers([]);
                  setSelectedStart(null);
                }
              }
            })
            console.log("Move recieved");
            console.log(payload);
          })
        .subscribe();

      return () => {
        cancelled = true;
        supabase.removeChannel(channel)
      }
    }
  }, [session, gameid]);

  function HandleBackToGames() {
    latestVersion.current = -1;
    selectionGeneration.current += 1;
    setGameID(null);
    setLoadedGameID(null);
    setSelectedStart(null);
    setInviteCode("");
    setEndReason(null);
    setWinnerID(null);
    setGameStatus(null);
    setInCheck(false);
    setLastMove(null);
    setMarkers([]);
    setPlayerColor(null);
  }

  function HandleGameSelect(id) {
    selectionGeneration.current += 1;
    latestVersion.current = -1;
    setLoadedGameID(null);
    setSelectedStart(null);
    setInviteCode("");
    setGameID(id);
    setEndReason(null);
    setWinnerID(null);
    setGameStatus(null);
    setInCheck(false);
    setLastMove(null);
    setMarkers([]);
    setPlayerColor(null);
  }

  async function HandleSquareClick(row, col) {
    if (gameStatus != 'active') return;
    const testBoard = structuredClone(board);
    const piece = GetPiece(testBoard, row, col);

    if (selectedStart == null) {
      if (piece != null && piece.color == turn) {
        console.log("First select");
        setSelectedStart({ row, col });
        setMarkers(GetLegalMove(testBoard, row, col, turn, lastMove));
      }
    } else {
      console.log("Second select");
      const startPiece = GetPiece(testBoard, selectedStart.row, selectedStart.col);
      const castleAttempt = (
        startPiece != null &&
        piece != null &&
        startPiece.color == piece.color &&
        (
          (startPiece.type == "King" && piece.type == "Rook") ||
          (startPiece.type == "Rook" && piece.type == "King")
        )
      );
      let destination = ({ row, col });
      if (piece != null && piece.color == turn && !castleAttempt) {
        console.log("Change piece");
        setSelectedStart({ row, col });
        setMarkers(GetLegalMove(testBoard, row, col, turn, lastMove));
      }
      else {
        const selectGen = selectionGeneration.current;
        const info = await SendMove(selectedStart, destination, gameid)
        if (selectGen != selectionGeneration.current) { return; }

        if (info) {
          // console.log(info);
          if (info.version > latestVersion.current) {
            latestVersion.current = info.version;
            setTurn(info.turn);
            setBoard(info.board_state);
            setEndReason(info.end_reason);
            setWinnerID(info.winner_id);
            setGameStatus(info.status);
            setInCheck(info.in_check);
            setLastMove(info.last_move);
          }
          setSelectedStart(null);
          setMarkers([]);
        } else {
          console.log("Invalid move - select again");
        }
      }
    }
  }

  console.log(board);
  console.log("Auth: ", session !== null);

  return (
    <div className="buttons">
      {session &&
        gameid &&
        (gameid == loadedGameID) &&
        (endReason == 'checkmate') &&
        (gameStatus == 'complete') ?
        (<p>Checkmate! {winnerColor} Won!</p>) :
        null}

      {session &&
        gameid &&
        (gameid == loadedGameID) &&
        (endReason == 'stalemate') &&
        (gameStatus == 'complete') ?
        (<p>Stalemate! Draw...</p>) :
        null}

      {session &&
        gameid &&
        (gameid == loadedGameID) &&
        (inCheck == true) &&
        (gameStatus == 'active') ?
        (<p>Check</p>) :
        null}

      {session &&
        gameid &&
        (gameid == loadedGameID) &&
        (gameStatus == 'waiting') ?
        (<p>Matching...</p>) :
        null}

      {session &&
        gameid &&
        (gameid == loadedGameID) ?
        (<p>Invite Code: {inviteCode}</p>) :
        null}

      {session && gameid && (gameid == loadedGameID) ?
        <p>Player Color: {playerColor}</p> :
        null}

      {!session ?
        (<p>Please log in</p>) :
        null}

      {session && !gameid ?
        (<GameSelect selectGameID={HandleGameSelect} />) :
        null}

      {session && gameid && (gameid == loadedGameID) ?
        <p>Turn: {turn}</p> :
        null}

      {session && gameid && (gameid == loadedGameID) ?
        (<ChessBoard
          board={board}
          onSquareClick={HandleSquareClick}
          markers={markers}
          turn={turn}
          selectedStart={selectedStart}
          playerColor={playerColor}
        />) :
        null}

      {session && gameid ?
        <button onClick={HandleBackToGames}>Back to game select</button> :
        null}
    </div>
  )
}

export default App;