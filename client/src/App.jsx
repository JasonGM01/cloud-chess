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

function App() {
  const session = useContext(AuthContext);
  const startBoard = Board();
  const latestVersion = useRef(-1);
  const selectionGeneration = useRef(0);
  const [board, setBoard] = useState(() => StartBoard(startBoard));
  const [turn, setTurn] = useState("White");
  const [selectedStart, setSelectedStart] = useState(null);
  const [gameid, setGameID] = useState(null);
  const [loadedGameID, setLoadedGameID] = useState(null);
  const [inviteCode, setInviteCode] = useState(null);

  //game loading
  useEffect(() => {
    let cancelled = false;
    const selectGen = selectionGeneration.current;
    if (session && gameid) {
      LoadGame(gameid).then((loading) => {
        if (selectGen != selectionGeneration.current) {return;}
        if (loading && !cancelled) {
          if (loading.version > latestVersion.current) {
            latestVersion.current = loading.version;
            setLoadedGameID(loading.id);
            setBoard(loading.board_state);
            setTurn(loading.turn);
            setInviteCode(loading.invite_code);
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
              if (selectGen != selectionGeneration.current) {return;}
              if (loading && !cancelled) {
                if (loading.version > latestVersion.current) {
                  latestVersion.current = loading.version;
                  setLoadedGameID(loading.id);
                  setBoard(loading.board_state);
                  setTurn(loading.turn);
                  setInviteCode(loading.invite_code);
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
  }

  function HandleGameSelect(id) {
    selectionGeneration.current += 1;
    latestVersion.current = -1;
    setLoadedGameID(null);
    setSelectedStart(null);
    setInviteCode("");
    setGameID(id)
  }

  async function HandleSquareClick(row, col) {
    const testBoard = structuredClone(board);
    const piece = GetPiece(testBoard, row, col);

    if (selectedStart == null) {
      if (piece != null && piece.color == turn) {
        console.log("First select");
        setSelectedStart({ row, col });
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
      }
      else {
        const selectGen = selectionGeneration.current;
        const info = await SendMove(selectedStart, destination, gameid)
        if (selectGen != selectionGeneration.current) {return;}

        if (info) {
          // console.log(info);
          if (info.version > latestVersion.current) {
            latestVersion.current = info.version;
            setTurn(info.turn);
            setBoard(info.board_state);
          }
          setSelectedStart(null);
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
      {session && gameid && (gameid == loadedGameID) ?
        (<p>Invite Code: {inviteCode}</p>) :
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
        (<ChessBoard board={board} onSquareClick={HandleSquareClick} />) :
        null}

      {session && gameid ?
        <button onClick={HandleBackToGames}>Back to game select</button> :
        null}
    </div>
  )
}


export default App;