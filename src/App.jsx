import { Routes, Route } from 'react-router-dom'
import Home from './Pages/Home/Home'
import Properties from './Pages/Properties/Properties'
import User from './Pages/Users/User'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/properties" element={<Properties />} />
      <Route path="/user" element={<User />} />
    </Routes>
  )
}

export default App