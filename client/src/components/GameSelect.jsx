import { useState, useEffect } from "react";
import GetGames from "../database/getGames";
import JoinGame from "../database/joinGame";
import GetWaitingGames from "../database/getWaitingGames";
import CreateGame from "../database/createGame";
// import GetGame from "../database/getGame";

function GameSelect({ selectGameID }) {
    const [games, setGames] = useState([]);
    const [waitingGames, setWaitingGames] = useState([]);
    const [inviteCode, setInviteCode] = useState("");
    const [isPublic, setIsPublic] = useState(false);

    useEffect(() => {
        async function HandleGetGames() {
            const recents = await GetGames();
            const waitings = await GetWaitingGames();
            
            if (recents) {
                setGames(recents);
            }

            if (waitings) {
                setWaitingGames(waitings);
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

    async function HandleCreate() {
        const result = await CreateGame(isPublic);
        if (!result?.id) {
            console.log("Unable to create game")
            return;
        }

        selectGameID(result.id)
    }

    return (
        <div>
            <p>Create Game</p>
            <div className="blocks">
                <input 
                className="attribute"
                type="checkbox"
                checked={isPublic}
                onChange={(e) => {
                    setIsPublic(e.target.checked)
                }}
                /> Public <br />

                <button onClick={HandleCreate}>Create Game</button>
            </div> <br />

            <p>Invite Code</p>
            <div className="blocks">
                <input
                    className="attribute"
                    type="text"
                    value={inviteCode}
                    placeholder="ABC123456789"
                    onChange={(e) => {
                        setInviteCode(e.target.value)
                    }}
                /> <br />

                <button onClick={HandleJoin}>Join</button>
            </div> <br />

            <div className="blocks">
                <p>Waiting Games</p>
                    {waitingGames.map((game) => {
                        return (
                            <div key={game.id}>
                                <p>Game: {game.id}</p>
                                <button onClick={() => setInviteCode(game.invite_code)}>Select Game</button>
                            </div> 
                        )
                    })}
            </div> <br />

            <div className="blocks">
                <p>Your Games</p>
                {games.map((game) => {
                    return (
                        <div key={game.id}>
                            <p>Game: {game.id}</p>
                            <p>Status: {game.status}</p>
                            <p>Turn: {game.turn}</p>
                            <button onClick={() => selectGameID(game.id)}>Resume Game</button>
                        </div> 
                    );
                })}<br/>
            </div>
        </div>
    );
}

export default GameSelect;