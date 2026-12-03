import { Routes, Route } from "react-router";
import { useContext } from "react";
import App from "../App";
import RegisterNewUser from "../pages/RegisterPage";
import LogInExisting from "../pages/LoginPage";
import { AuthContext } from "../context/AuthContext";

function Routing() {
    const session = useContext(AuthContext)
    return (
        <Routes>
            <Route path="/" element={<App key={session?.user.id ?? "guest"}/>} />
            <Route path="Register" element={<RegisterNewUser />} />
            <Route path="Login" element={<LogInExisting />} />
        </Routes>
    )
}

export default Routing;