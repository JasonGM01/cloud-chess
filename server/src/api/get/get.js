import { CreateUserClient, supabase } from "../../database/supabase.js";
import { RequireAuth } from "../../middleware/requireAuth.js"
import { Router } from "express";

const router = Router();

router.get("/", () => {
    console.log("This is a homepage");
});

router.get("/health", (req, res) => {
    res.json({status: "Connected"});
});

router.get("/games", RequireAuth, async (req, res) => {
    const playerid = req.user.id;

    const userClient = CreateUserClient(req.accessToken);
    
    const {data, error} = await userClient
    .from("games")
    .select("*")
    .or(`black_player_id.eq.${playerid},white_player_id.eq.${playerid}`);

    if(error) {
        console.error("Supabase error: ", error.message);
        return res.status(500).json({error: "Unable to retrieve game(s)"});
    }

    if (!data){
        return res.status(404).json({error: "Game(s) not found"});
    }

    return res.status(200).json(data);
});

router.get("/games/waiting", RequireAuth, async (req, res) => {
    const userClient = CreateUserClient(req.accessToken);
    
    const {data, error} = await userClient.rpc("get_waiting_games");

    if(error) {
        console.error("Supabase error: ", error.message);
        return res.status(500).json({error: "Unable to retrieve game(s)"});
    }

    console.log("Requesting player:", req.user.id);
    console.log("Lobby result:", data)
    return res.status(200).json(data);
});

router.get("/games/:id", RequireAuth, async (req, res) => {
    const gameid = req.params.id;

    const userClient = CreateUserClient(req.accessToken);

    const { data, error } = await userClient.from("games").select("*").eq("id", gameid).maybeSingle();

    if(error) {
        console.error("Game retrieval failed:", error.message);
        return res.status(500).json({error: "Unable to retrieve game"});
    }

    if(!data) {
        return res.status(404).json({error: "Game not found"});
    }

    return res.status(200).json(data);
});

router.get("/auth-test", RequireAuth, (req, res) => {
    res.json({
        authenticated: true,
        userId: req.user.id
    });
});

export default router;