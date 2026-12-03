import GetGame from "./getGame";

async function LoadGame(gameid) {
    const loadBoard = await GetGame(gameid);

    // console.log(loadBoard);

    return loadBoard;
}

export default LoadGame;