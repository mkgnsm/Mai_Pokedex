import { createHashRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import Layout from './components/Layout'
import Compare from './pages/Compare'
import Detail from './pages/Detail'
import FieldGuide from './pages/FieldGuide'
import NotFound from './pages/NotFound'
import Quiz from './pages/Quiz'
import Team from './pages/Team'

const router = createHashRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <FieldGuide /> },
      { path: '/pokemon/:id', element: <Detail /> },
      { path: '/team', element: <Team /> },
      { path: '/compare', element: <Compare /> },
      { path: '/quiz', element: <Quiz /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export default function AppRouter() {
  return <RouterProvider router={router} useTransitions={false} />
}