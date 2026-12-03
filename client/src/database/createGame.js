import { supabase } from "./supabase";

async function CreateGame(isPublic) {
    const { data, error } = await supabase.auth.getSession();
    
    if (error || !data.session) {
        console.log("No active session");
        return null;
    }
    
    const response = await fetch("/api/games", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.session.access_token}`
        },
        body: JSON.stringify({
            is_public: isPublic
        })
    });

    const result = await response.json();

    if (response.ok) {
        return result;
    } else {
        return null;
    }
}

export default CreateGame;