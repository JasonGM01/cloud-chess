import { supabase } from "./supabase";

async function GetGame(gameid){
    const { data, error } = await supabase.auth.getSession();

    if(error || !data.session) {
        console.error("No active session");
        return;
    }

    const response = await fetch(`/api/games/${gameid}`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${data.session.access_token}`
        }
    });

    const result = await response.json();

    // console.log("Status:", response.status);
    // console.log("Game:", result);
    if(response.ok) {
        return result;
    } else {
        return null;
    }
}

export default GetGame;