import { Outlet } from "react-router-dom";
import NavigateBar from "../components/NavigateBar";
import { AuthProvider } from "./AuthProvider";

const AppLayout = () => {
    return (
        <AuthProvider>
            <div className="min-h-screen bg-[#312e2b] flex">
                <NavigateBar />
                <Outlet />
            </div >
        </AuthProvider>
    )
}

export default AppLayout;