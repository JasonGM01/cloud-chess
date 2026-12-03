import { supabase } from "./supabase";

async function GetGames(gameid){
    const {data, error} = await supabase.auth.getSession();

    if (error || !data.session) {
        console.error("No active session")
        return null;
    }

    const response = await fetch(`/api/games/${gameid}`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${data.session.access_token}`
        }
    });

    const result = await response.json();
    if (response.ok){
        return result;
    } else {
        return null;
    }
}

export default GetGames;