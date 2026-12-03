import './App.css'
import { useState, useContext, useEffect } from 'react';
import { AuthContext } from './context/AuthContext.jsx';
import Board from '../../shared/board/board.js';
import StartBoard from '../../shared/board/startBoard.js';
import ChessBoard from './components/ChessBoard';
import { GetPiece } from '../../shared/game/pieces/getPiece.js';
import SendMove from './components/sendMove.js';
import TestLoadGame from './database/testLoadGame.js';
import { supabase } from './database/supabase.js';
import GameSelect from './components/GameSelect.jsx';

function App() {
  const session = useContext(AuthContext);
  const startBoard = Board();
  const [board, setBoard] = useState(() => StartBoard(startBoard));
  const [turn, setTurn] = useState("White");
  const [selectedStart, setSelectedStart] = useState(null);
  const [gameid, setGameID] = useState(null);
  const [loadedGameID, setLoadedGameID] = useState(null);

  // async function LoadStates(gameid) {
  //   const loading = await TestLoadGame(gameid);
  //   console.log("Results:", loading?.version, loading?.turn, loading?.last_move);

  //   if (loading) {
  //     setLoadedGameID(loading.id);
  //     setBoard(loading.board_state);
  //     setTurn(loading.turn);
  //   }
  // }

  useEffect(() => {
    let cancelled = false;
    if (session && gameid) {
      TestLoadGame(gameid).then((loading) => {
        if (loading && !cancelled) {
          setLoadedGameID(loading.id);
          setBoard(loading.board_state);
          setTurn(loading.turn);
        }
      });
      return () => {
        cancelled = true;
      }
    }
  }, [session, gameid]);

  useEffect(() => {
    let cancelled = false;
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
            TestLoadGame(gameid).then((loading) => {
              if (loading && !cancelled) {
                setLoadedGameID(loading.id);
                setBoard(loading.board_state);
                setTurn(loading.turn);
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

  async function HandleBackToGames() {
    setGameID(null);
    setLoadedGameID(null);
    setSelectedStart(null);
  }

  async function HandleSquareClick(row, col) {
    const testBoard = structuredClone(board);
    const piece = GetPiece(testBoard, row, col);
    // console.log(piece);
    // console.log(selectedSquare);

    if (selectedStart == null) {
      if (piece != null && piece.color == turn) {
        console.log("First select");
        setSelectedStart({ row, col });
      }
    } else {
      console.log("Second select");
      let destination = ({ row, col });
      // console.log(startRow, startCol);
      if (piece != null && piece.color == turn) {
        console.log("Change piece");
        setSelectedStart({ row, col });
      }
      // console.log(endRow, endCol);
      else {
        const info = await SendMove(selectedStart, destination, gameid)
        if (info) {
          // console.log("Valid move");
          setTurn(info.turn);
          setBoard(info.board_state);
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
      {!session ?
        (<p>Please log in</p>) :
        null}

      {session && !gameid ?
        (<GameSelect selectGameID={setGameID} />) :
        null}

      {session && gameid && (gameid == loadedGameID) ?
        <p>Turn: {turn}</p> :
        null}

      {session && gameid && (gameid == loadedGameID) ?
        (<ChessBoard board={board} onSquareClick={HandleSquareClick} />) :
        null}

      {session && gameid ?
        <button onClick={HandleBackToGames}>Back to game select</button> : <p>Loading...</p>}
    </div>
  )
}


export default App;