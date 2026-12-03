import { useState, useEffect } from "react";
import GetGames from "../database/getGames";
import JoinGame from "../database/joinGame";
// import GetGame from "../database/getGame";

function GameSelect({ selectGameID }) {
    const [games, setGames] = useState([]);
    const [inviteCode, setInviteCode] = useState("");

    useEffect(() => {
        async function HandleGetGames() {
            const result = await GetGames();
            if (result) {
                setGames(result);
            }
        }
        HandleGetGames();
    }, []);

    async function HandleJoin() {
        const invite = inviteCode.trim().toUpperCase();

        if (!invite) {
            console.log("No invite code")
            return;
        }

        const result = await JoinGame(invite)

        if (!result) {
            console.log("Invalid game")
            return;
        }

        if (result.id) {
            selectGameID(result.id)
        }
    }

    return (
        <div>
            <div className="blocks">
                <input
                    className="attribute"
                    type="text"
                    value={inviteCode}
                    placeholder="ABC123456789"
                    onChange={(e) => {
                        setInviteCode(e.target.value)
                    }}
                />

                <button onClick={HandleJoin}>Join</button>
            </div>

            {/* <div className="blocks">
                    {games.map((game) => {

                    })}
            </div> */}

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
        </div>
    );
}

export default GameSelect;