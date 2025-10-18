import { Outlet } from "react-router-dom";
import NavigateBar from "../components/NavigateBar";

const AppLayout = () => {
    return (
        <div className="min-h-screen bg-[#312e2b] flex">
            <NavigateBar />
            <Outlet />
        </div >
    )
}

export default AppLayout;