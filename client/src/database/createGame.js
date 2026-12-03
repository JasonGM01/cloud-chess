import { supabase } from "./supabase";

async function CreateGame() {
    const { data, error } = await supabase.auth.getSession();
    
    if (error || !data.session) {
        console.log("No active session");
        return;
    }
    
    const response = await fetch("/api/games", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${data.session.access_token}`
        }
    });

    const result = await response.json();

    if (response.ok) {
        return result;
    } else {
        return null;
    }
}

export default CreateGame;