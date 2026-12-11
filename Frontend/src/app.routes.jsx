import { Suspense, lazy } from "react"
import {BrowserRouter, Route, Routes} from "react-router"
import Login from "./features/auth/pages/Login"
import Register from "./features/auth/pages/Register"
import Feed from "./features/post/pages/Feed"
import CreatePost from "./features/post/components/CreatePost"
import ProtectedRoute from "./features/auth/components/ProtectedRoute"
import PublicOnlyRoute from "./features/auth/components/PublicOnlyRoute"
import Profile from "./features/profile/pages/Profile"
import EditProfile from "./features/profile/pages/EditProfile"
import Search from "./features/search/pages/Search"
import AppShell from "./features/shell/components/AppShell"

const StyleguidePage = import.meta.env.DEV
    ? lazy(() => import("./design-system/styleguide/StyleguidePage"))
    : null

function AppRoutes(){
    return (
        <BrowserRouter>
        <Routes>
            <Route element={<ProtectedRoute><AppShell/></ProtectedRoute>}>
                <Route path="/" element={<Feed/>}/>
            </Route>
            <Route path="/login" element={<PublicOnlyRoute><Login/></PublicOnlyRoute>}/>
            <Route path="/register" element={<PublicOnlyRoute><Register/></PublicOnlyRoute>}/>
            <Route path="create-post" element={<ProtectedRoute><CreatePost/></ProtectedRoute>}/>
            <Route path="/profile/:username" element={<ProtectedRoute><Profile/></ProtectedRoute>}/>
            <Route path="/settings/profile" element={<ProtectedRoute><EditProfile/></ProtectedRoute>}/>
            <Route path="/search" element={<ProtectedRoute><Search/></ProtectedRoute>}/>
            {import.meta.env.DEV && StyleguidePage && (
                <Route
                    path="/styleguide"
                    element={
                        <Suspense fallback={null}>
                            <StyleguidePage/>
                        </Suspense>
                    }
                />
            )}
        </Routes>

        </BrowserRouter>
    )
}

export default AppRoutes