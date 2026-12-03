import { useState, useEffect } from "react";
import GetGames from "../database/getGames";

function GameSelect({selectGameID}) {
    const [games, setGames] = useState([]);

    useEffect(() => {
        async function HandleGetGames() {
            const result = await GetGames();
            if (result) {
                setGames(result);
            }
        }
        HandleGetGames();
    }, []);

    return (
        <div className="blocks">
            {games.map((game) => {
                return (
                    <div key={game.id}>
                        <p>Game: {game.id}</p>
                        <p>Status: {game.status}</p>
                        <p>Turn: {game.turn}</p>
                        <button onClick={() => selectGameID(game.id)}>Resume Game</button>
                    </div>
                );
            })}
        </div>
    );
}

export default GameSelect;