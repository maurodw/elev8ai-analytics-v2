import Dashboard from './pages/Dashboard';
import DashboardWithVapi from './pages/DashboardWithVapi';
import Home from './pages/Home';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Dashboard": Dashboard,
    "DashboardWithVapi": DashboardWithVapi,
    "Home": Home,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};