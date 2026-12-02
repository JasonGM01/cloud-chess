import { useState, useEffect } from "react";
import GetGames from "../database/getGames";
import LoadGame from "../database/testLoadGame";

function GameSelect(selectGameID) {
    const [games, setGames] = useState(null);

    useEffect(() => {
        async function HandleGetGames() {
            const result = await GetGames();
            if (result) {
                selectGameID={result};
            }
        }
    }, []);

    return (
        <div className="blocks">
            {games.map((game) => {
                return (
                    <div key={game.id}>
                        <p>Game: {games.id}</p>
                        <p>Status: {games.status}</p>
                        <p>Turn: {games.turn}</p>
                        <button onClick={() => LoadGame(game.id)}>Resume Game</button>
                    </div>
                );
            })}
        </div>
    );
}

export default GameSelect;