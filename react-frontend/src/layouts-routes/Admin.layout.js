import React from 'react'
import { Navigate, Route } from "react-router-dom";
import routes from '../routes/index-route';

const AdminLayout = () => {
    const getRoutes = (routes) => {
        return routes.map((route) =>
            route.layout === 'admin' &&
            route.views.map((view) =>
                <Route
                    key={view.path}
                    path={`/${view.path}`}
                    element={view.component}
                />
            )
        )
    }
    return (
        <div>
            <Route>
                {getRoutes(routes)}
                <Route path='/' element={<Navigate to='/admin/dashboard' />} />
            </Route>
        </div>
    )
}

export default AdminLayout
