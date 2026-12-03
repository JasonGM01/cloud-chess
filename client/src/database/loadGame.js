import GetGames from "./getGames";

async function LoadGame(gameid) {
    const loadBoard = await GetGames(gameid);

    console.log(loadBoard);

    return loadBoard;
}

export default LoadGame;