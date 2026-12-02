import TestGetGame from "./testGetGame";

async function LoadGame(gameid) {
    const loadBoard = await TestGetGame(gameid);

    console.log(loadBoard);

    return loadBoard;
}

export default LoadGame;